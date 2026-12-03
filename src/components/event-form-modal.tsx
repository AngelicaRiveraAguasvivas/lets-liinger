import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Modal, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AvatarSourceModal } from '@/components/avatar-source-modal';
import { DateTimeField } from '@/components/date-time-field';
import { PlaceSearchField } from '@/components/place-search-field';
import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui/chip';
import { ShadowSurface } from '@/components/ui/shadow-surface';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useAppPrefs, useT } from '@/hooks/app-prefs-context';
import { useClubs } from '@/hooks/use-clubs';
import { usePlaceSearch } from '@/hooks/use-place-search';
import { useUserCoords } from '@/hooks/use-user-coords';
import { useTheme } from '@/hooks/use-theme';
import { AvatarSource, pickAndCropImage, uploadEventCover } from '@/lib/avatar';
import { EVENT_CATEGORIES, categoryColor, categoryTKey } from '@/lib/categories';
import type { TKey } from '@/lib/i18n';
import { clubLabel } from '@/lib/clubs';
import { PlaceResult } from '@/lib/places';
import { buildOccurrences, EndMode, Recurrence } from '@/lib/recurrence';
import { checkClean } from '@/lib/profanity';
import { supabase } from '../supabaseClient';

const COVER_ASPECT = 16 / 9;

export interface EventFormInitialValues {
  title: string;
  description: string;
  host: string;
  location: string | null;
  eventTime: string | null;
  latitude: number | null;
  longitude: number | null;
  coverUrl?: string | null;
  category?: string | null;
  visibility?: string | null;
  capacity?: number | null;
  price?: number | null;
}

export interface EventFormSubmitValues {
  title: string;
  description: string;
  host: string;
  place: PlaceResult;
  eventTimeIso: string;
  coverUrl: string | null;
  category: string | null;
  visibility: string;
  capacity: number | null;
  /** Cost to attend in dollars: 0 = free. */
  price: number;
  /**
   * Every start time to post, in order. Length 1 for a one-off event; for a
   * repeating event the caller inserts one row per entry (sharing a series_id).
   */
  occurrences: string[];
}

// "$12.50", "12", "12,50" -> 12.5. Returns null if it isn't a positive price.
export function parsePrice(raw: string): number | null {
  const n = Number(raw.trim().replace(/^\$/, '').replace(',', '.'));
  if (!Number.isFinite(n) || n <= 0 || n >= 100000) return null;
  return Math.round(n * 100) / 100;
}

const RECURRENCE_OPTIONS: Recurrence[] = ['none', 'daily', 'weekdays', 'weekly', 'biweekly', 'monthly'];

interface EventFormModalProps {
  visible: boolean;
  mode: 'create' | 'edit';
  initialValues?: EventFormInitialValues;
  onClose: () => void;
  onSubmit: (values: EventFormSubmitValues) => Promise<{ error?: string } | void>;
  onSuccess: () => void;
}

function parseInitialPlace(v?: EventFormInitialValues): PlaceResult | null {
  if (!v || v.latitude == null || v.longitude == null) return null;
  return { name: v.location ?? '', lat: v.latitude, lng: v.longitude };
}

function parseInitialDate(v?: EventFormInitialValues): Date | null {
  const [datePart] = (v?.eventTime ?? '').split('T');
  if (!datePart) return null;
  const [y, m, d] = datePart.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function parseInitialTime(v?: EventFormInitialValues): Date | null {
  const [, timePart] = (v?.eventTime ?? '').split('T');
  if (!timePart || timePart === '00:00:00') return null;
  const [hh, mm] = timePart.split(':').map(Number);
  return new Date(1970, 0, 1, hh, mm);
}

function toEventTimeIso(date: Date, time: Date | null): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = time ? String(time.getHours()).padStart(2, '0') : '00';
  const mm = time ? String(time.getMinutes()).padStart(2, '0') : '00';
  return `${y}-${m}-${d}T${hh}:${mm}:00`;
}

// Shared create/edit event form. The two flows only differ in what happens on
// submit (insert vs. update), which the caller supplies via onSubmit.
export function EventFormModal({ visible, mode, initialValues, onClose, onSubmit, onSuccess }: EventFormModalProps) {
  const theme = useTheme();
  const { t } = useT();
  const { isGuest, reduceMotion } = useAppPrefs();
  const { clubs, create: createClub } = useClubs();
  const { coords: userCoords } = useUserCoords();
  const place = usePlaceSearch(null, userCoords);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [host, setHost] = useState('');
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<Date | null>(null);
  const [myClubs, setMyClubs] = useState<string[]>([]);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [visibility, setVisibility] = useState<'school' | 'public'>('school');
  const [capacity, setCapacity] = useState('');
  const [isPaid, setIsPaid] = useState(false);
  const [price, setPrice] = useState('');
  const [recurrence, setRecurrence] = useState<Recurrence>('none');
  const [recurrenceCount, setRecurrenceCount] = useState('4');
  const [endMode, setEndMode] = useState<EndMode>('count');
  const [untilDate, setUntilDate] = useState<Date | null>(null);
  const [coverMenuVisible, setCoverMenuVisible] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  async function handlePickCover(source: AvatarSource) {
    setCoverMenuVisible(false);
    const file = await pickAndCropImage(source, COVER_ASPECT);
    if (!file) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      // Guest mode: preview the photo locally, nothing gets uploaded.
      const local = (file as any).uri ?? (typeof URL !== 'undefined' && file instanceof Blob ? URL.createObjectURL(file) : null);
      if (local) setCoverUrl(local);
      return;
    }
    setUploadingCover(true);
    const url = await uploadEventCover(user.id, file);
    setUploadingCover(false);
    if (url) setCoverUrl(url);
  }

  // Re-seed every time the modal opens: blank for "create", the event's
  // current values for "edit".
  useEffect(() => {
    if (!visible) return;
    setTitle(initialValues?.title ?? '');
    setDescription(initialValues?.description ?? '');
    setHost(initialValues?.host ?? '');
    setDate(parseInitialDate(initialValues));
    setTime(parseInitialTime(initialValues));
    setCoverUrl(initialValues?.coverUrl ?? null);
    setCategory(initialValues?.category ?? null);
    setVisibility((initialValues?.visibility as 'school' | 'public') ?? 'school');
    setCapacity(initialValues?.capacity != null ? String(initialValues.capacity) : '');
    setIsPaid((initialValues?.price ?? 0) > 0);
    setPrice((initialValues?.price ?? 0) > 0 ? String(initialValues!.price) : '');
    setRecurrence('none');
    setRecurrenceCount('4');
    setEndMode('count');
    setUntilDate(null);
    setFormError('');
    place.reset(parseInitialPlace(initialValues));
    // Pull the clubs the user belongs to (from their profile) so they show up
    // as one-tap host suggestions.
    (async () => {
      if (isGuest) return;
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('profiles').select('extracurriculars').eq('id', user.id).single();
      const names = ((data as any)?.extracurriculars ?? []).map((c: any) => c.name).filter(Boolean);
      setMyClubs(names);
    })();
    // Only re-seed when the modal transitions open, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  async function handleSubmit() {
    setFormError('');
    if (!title.trim()) {
      setFormError(t('errTitle'));
      return;
    }
    if (!date) {
      setFormError(t('errDate'));
      return;
    }
    if (!place.selected) {
      setFormError(t('errPlace'));
      return;
    }
    const badWord = checkClean(`${title} ${description} ${host}`);
    if (badWord) {
      setFormError(badWord);
      return;
    }

    if (mode === 'create' && recurrence !== 'none' && endMode === 'until' && (!untilDate || untilDate < date)) {
      setFormError(t('errEndDate'));
      return;
    }

    const priceNum = isPaid ? parsePrice(price) : 0;
    if (priceNum == null) {
      setFormError(t('errPrice'));
      return;
    }

    const capNum = capacity.trim() ? parseInt(capacity, 10) : NaN;
    const firstIso = toEventTimeIso(date, time);

    setSaving(true);
    const result = await onSubmit({
      title: title.trim(),
      description: description.trim(),
      host: host.trim(),
      place: place.selected,
      eventTimeIso: firstIso,
      coverUrl,
      category,
      visibility,
      capacity: Number.isFinite(capNum) && capNum > 0 ? capNum : null,
      price: priceNum,
      occurrences: mode === 'create'
        ? buildOccurrences(firstIso, recurrence, {
            mode: endMode,
            count: parseInt(recurrenceCount, 10) || 1,
            until: untilDate,
          })
        : [firstIso],
    });
    setSaving(false);

    if (result?.error) {
      setFormError(result.error);
      return;
    }
    // Remember a freshly-typed club so it's suggested next time (for everyone).
    if (host.trim() && !isGuest) createClub(host.trim(), '');
    onSuccess();
    onClose();
  }

  // Your own clubs first, then any other clubs people have used before.
  const hostSuggestions = Array.from(new Set([...myClubs, ...clubs.map(clubLabel)]));

  // Live count so people can see how many posts a repeat will create.
  const previewCount = useMemo(() => {
    if (mode !== 'create' || recurrence === 'none' || !date) return 0;
    return buildOccurrences(toEventTimeIso(date, time), recurrence, {
      mode: endMode,
      count: parseInt(recurrenceCount, 10) || 1,
      until: untilDate,
    }).length;
  }, [mode, recurrence, date, time, endMode, recurrenceCount, untilDate]);

  return (
    <Modal visible={visible} animationType={reduceMotion ? 'none' : 'slide'} onRequestClose={onClose}>
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
        <View style={[styles.header, { borderColor: theme.border }]}>
          <TouchableOpacity
            onPress={onClose}
            style={styles.headerSide}
            accessibilityRole="button"
            accessibilityLabel={t('cancel')}
            hitSlop={10}
          >
            <ThemedText style={styles.cancel} numberOfLines={1}>{t('cancel')}</ThemedText>
          </TouchableOpacity>
          <ThemedText style={styles.title} numberOfLines={1} accessibilityRole="header">
            {mode === 'create' ? t('newEvent') : t('editEvent')}
          </ThemedText>
          <View style={styles.headerSide} />
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <ThemedText style={styles.label} themeColor="accentCyan">{t('coverPhoto')}</ThemedText>
          <TouchableOpacity
            style={[
              styles.coverBox,
              coverUrl ? styles.coverBoxFilled : styles.coverBoxEmpty,
              { borderColor: theme.border, backgroundColor: theme.backgroundElement },
            ]}
            onPress={() => setCoverMenuVisible(true)}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={t('addCover')}
          >
            {uploadingCover ? (
              <ActivityIndicator color={theme.text} />
            ) : coverUrl ? (
              <Image source={{ uri: coverUrl }} style={styles.coverImg} resizeMode="cover" accessibilityIgnoresInvertColors />
            ) : (
              <ThemedText style={styles.coverHint} themeColor="textSecondary">{t('addCover')}</ThemedText>
            )}
          </TouchableOpacity>
          {coverUrl ? (
            <TouchableOpacity onPress={() => setCoverUrl(null)} style={styles.removeCover} accessibilityRole="button">
              <ThemedText style={styles.removeCoverText} themeColor="textSecondary">{t('removeCover')}</ThemedText>
            </TouchableOpacity>
          ) : null}

          <TextField label={t('title')} value={title} onChangeText={setTitle} />

          <ThemedText style={styles.label} themeColor="accentCyan">{t('category')}</ThemedText>
          <View style={styles.clubSuggest} accessibilityRole="radiogroup">
            {EVENT_CATEGORIES.map((c) => {
              const selected = category === c.key;
              const label = t(categoryTKey(c.key) as TKey);
              return (
                <TouchableOpacity
                  key={c.key}
                  onPress={() => setCategory(selected ? null : c.key)}
                  accessibilityRole="radio"
                  accessibilityLabel={label}
                  accessibilityState={{ checked: selected }}
                  style={[
                    styles.catChip,
                    { borderColor: theme.border, backgroundColor: selected ? categoryColor(c.key) : theme.backgroundElement },
                  ]}
                >
                  <View style={[styles.catDot, { backgroundColor: categoryColor(c.key), borderColor: theme.border }]} />
                  <ThemedText style={[styles.catChipText, selected && { color: '#000' }]}>{label}</ThemedText>
                </TouchableOpacity>
              );
            })}
          </View>
          <TextField
            label={t('description')}
            multiline
            style={styles.multiline}
            value={description}
            onChangeText={setDescription}
          />

          <PlaceSearchField search={place} />

          <ThemedText style={styles.label} themeColor="accentCyan">{t('host')}</ThemedText>
          {hostSuggestions.length > 0 && (
            <View style={styles.clubSuggest}>
              {hostSuggestions.map((label) => (
                <Chip key={label} label={label} selected={host === label} onPress={() => setHost(host === label ? '' : label)} />
              ))}
            </View>
          )}
          <TextField
            accessibilityLabel={t('host')}
            value={host}
            onChangeText={setHost}
          />

          <ThemedText style={styles.label} themeColor="accentCyan">{t('whoCanSee')}</ThemedText>
          <View style={styles.visRow} accessibilityRole="radiogroup">
            <TouchableOpacity
              style={[styles.visChip, { borderColor: theme.border, backgroundColor: visibility === 'school' ? theme.accentGreen : theme.backgroundElement }]}
              onPress={() => setVisibility('school')}
              accessibilityRole="radio"
              accessibilityState={{ checked: visibility === 'school' }}
            >
              <ThemedText style={[styles.visText, visibility === 'school' && { color: '#000' }]}>{t('mySchoolOnly')}</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.visChip, { borderColor: theme.border, backgroundColor: visibility === 'public' ? theme.accentCyan : theme.backgroundElement }]}
              onPress={() => setVisibility('public')}
              accessibilityRole="radio"
              accessibilityState={{ checked: visibility === 'public' }}
            >
              <ThemedText style={[styles.visText, visibility === 'public' && { color: '#000' }]}>{t('everyone')}</ThemedText>
            </TouchableOpacity>
          </View>

          <ThemedText style={styles.label} themeColor="accentCyan">{t('costToAttend')}</ThemedText>
          <View style={styles.visRow} accessibilityRole="radiogroup">
            {([false, true] as const).map((paid) => (
              <TouchableOpacity
                key={String(paid)}
                style={[styles.visChip, { borderColor: theme.border, backgroundColor: isPaid === paid ? (paid ? theme.accentYellow : theme.accentGreen) : theme.backgroundElement }]}
                onPress={() => setIsPaid(paid)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isPaid === paid }}
              >
                <ThemedText style={[styles.visText, isPaid === paid && { color: '#000' }]}>{paid ? t('costsMoney') : t('free')}</ThemedText>
              </TouchableOpacity>
            ))}
          </View>
          {isPaid ? (
            <TextField
              label={t('priceLabel')}
              keyboardType="decimal-pad"
              value={price}
              onChangeText={setPrice}
              placeholder="5.00"
            />
          ) : null}

          <TextField
            label={t('maxSpots')}
            keyboardType="number-pad"
            value={capacity}
            onChangeText={setCapacity}
          />
          <ThemedText style={styles.hint} themeColor="textSecondary">{t('maxSpotsHint')}</ThemedText>

          <ThemedText style={styles.label} themeColor="accentCyan">{t('date')}</ThemedText>
          <DateTimeField mode="date" value={date} onChange={setDate} placeholder={t('pickDate')} colors={theme} />

          <ThemedText style={styles.label} themeColor="accentCyan">{t('time')}</ThemedText>
          <DateTimeField mode="time" value={time} onChange={setTime} placeholder={t('pickTime')} colors={theme} />

          {mode === 'create' && (
            <>
              <ThemedText style={styles.label} themeColor="accentCyan">{t('repeats')}</ThemedText>
              <View style={styles.clubSuggest} accessibilityRole="radiogroup">
                {RECURRENCE_OPTIONS.map((r) => (
                  <TouchableOpacity
                    key={r}
                    onPress={() => setRecurrence(r)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: recurrence === r }}
                    style={[styles.catChip, { borderColor: theme.border, backgroundColor: recurrence === r ? theme.accentGreen : theme.backgroundElement }]}
                  >
                    <ThemedText style={[styles.catChipText, recurrence === r && { color: '#000' }]}>{t(`rep_${r}` as TKey)}</ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
              {recurrence !== 'none' && (
                <>
                  <ThemedText style={styles.label} themeColor="accentCyan">{t('ends')}</ThemedText>
                  <View style={styles.visRow} accessibilityRole="radiogroup">
                    {(['count', 'until'] as EndMode[]).map((m) => (
                      <TouchableOpacity
                        key={m}
                        onPress={() => setEndMode(m)}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: endMode === m }}
                        style={[styles.visChip, { borderColor: theme.border, backgroundColor: endMode === m ? theme.accentGreen : theme.backgroundElement }]}
                      >
                        <ThemedText style={[styles.visText, endMode === m && { color: '#000' }]}>
                          {m === 'count' ? t('endsAfter') : t('endsOn')}
                        </ThemedText>
                      </TouchableOpacity>
                    ))}
                  </View>
                  {endMode === 'count' ? (
                    <TextField
                      label={t('howManyTimes')}
                      keyboardType="number-pad"
                      value={recurrenceCount}
                      onChangeText={setRecurrenceCount}
                    />
                  ) : (
                    <>
                      <ThemedText style={styles.label} themeColor="accentCyan">{t('endDate')}</ThemedText>
                      <DateTimeField mode="date" value={untilDate} onChange={setUntilDate} placeholder={t('pickDate')} colors={theme} />
                    </>
                  )}
                  {previewCount > 0 ? (
                    <ThemedText style={styles.hint} themeColor="textSecondary" accessibilityLiveRegion="polite">
                      {t('repeatSummary', { count: previewCount })}
                    </ThemedText>
                  ) : null}
                </>
              )}
            </>
          )}

          {formError ? <ThemedText style={styles.error} accessibilityLiveRegion="assertive">{formError}</ThemedText> : null}

          <ShadowSurface
            backgroundColor={theme.accentYellow}
            radius={14}
            offset={3}
            wrapperStyle={styles.submitShadow}
            style={styles.submitBtn}
            onPress={handleSubmit}
            disabled={saving}
          >
            <ThemedText style={styles.submitText}>
              {saving
                ? mode === 'create' ? t('posting') : t('saving')
                : mode === 'create' ? t('postEvent') : t('saveChanges')}
            </ThemedText>
          </ShadowSurface>
        </ScrollView>

        <AvatarSourceModal
          visible={coverMenuVisible}
          onClose={() => setCoverMenuVisible(false)}
          onPick={handlePickCover}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  // Centered column so the form doesn't stretch edge to edge on a laptop.
  content: { padding: Spacing.four, paddingBottom: 80, width: '100%', maxWidth: 640, alignSelf: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.four, paddingVertical: Spacing.three,
    borderBottomWidth: 1.5, width: '100%', maxWidth: 640, alignSelf: 'center',
  },
  // Equal-width sides keep the title centered; flex lets "Cancel" (or a
  // longer translation) fit on one line instead of wrapping.
  headerSide: { flex: 1, minWidth: 64 },
  cancel: { fontSize: 15, fontWeight: '800' },
  title: { fontSize: 18, fontWeight: '900', textAlign: 'center', flexShrink: 0 },
  hint: { fontSize: 12, fontWeight: '600', marginTop: Spacing.one },
  removeCover: { alignSelf: 'flex-end', paddingVertical: Spacing.one, marginBottom: Spacing.one },
  removeCoverText: { fontSize: 12, fontWeight: '800', textDecorationLine: 'underline' },
  multiline: { height: 80, textAlignVertical: 'top' },
  clubSuggest: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, marginBottom: Spacing.two },
  coverBox: {
    width: '100%', borderWidth: 2, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: Spacing.two,
  },
  // Empty: a short dashed drop zone. With a photo: a 16:9 preview capped in
  // height so it never takes over the whole screen on wide windows.
  coverBoxEmpty: { height: 110, borderStyle: 'dashed' },
  coverBoxFilled: { aspectRatio: 16 / 9, maxHeight: 240 },
  coverImg: { width: '100%', height: '100%' },
  coverHint: { fontSize: 14, fontWeight: '800' },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.one,
    borderWidth: 2, borderRadius: 999, paddingHorizontal: Spacing.two, paddingVertical: 5,
  },
  catDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1 },
  catChipText: { fontSize: 12, fontWeight: '800' },
  visRow: { flexDirection: 'row', gap: Spacing.two },
  visChip: { flex: 1, borderWidth: 2, borderRadius: 12, paddingVertical: Spacing.two, alignItems: 'center' },
  visText: { fontSize: 13, fontWeight: '800' },
  label: {
    fontSize: 12, fontWeight: '900', marginBottom: Spacing.two, marginTop: Spacing.three, letterSpacing: 0.5,
  },
  submitShadow: { marginTop: Spacing.four },
  submitBtn: { paddingVertical: Spacing.three, alignItems: 'center' },
  submitText: { fontWeight: '900', color: '#000', fontSize: 16 },
  error: { color: '#ff6b6b', marginTop: Spacing.three, textAlign: 'center' },
});
