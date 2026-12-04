import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ShadowSurface } from '@/components/ui/shadow-surface';
import { Spacing } from '@/constants/theme';
import { useAppPrefs } from '@/hooks/app-prefs-context';
import { useTheme } from '@/hooks/use-theme';
import {
  ACTIONS,
  ACTIONS_TITLE,
  CLOSING,
  INTRO,
  PRINCIPLES,
  TITLE,
  type Principle,
  type Segment,
} from '@/lib/values-content';

// Values → Design Principles. A static, finite page: no analytics, no data
// loading, and the scroll has a real end.

function openSource(url: string) {
  // Opens the source in an in-app browser sheet, so the reader can close it
  // and come right back here.
  WebBrowser.openBrowserAsync(url).catch(() => {});
}

// Renders text with inline, tappable citation links.
function RichText({ segments, style, linkStyle }: { segments: Segment[]; style: any; linkStyle: any }) {
  return (
    <ThemedText style={style}>
      {segments.map((s, i) =>
        typeof s === 'string' ? (
          s
        ) : (
          <ThemedText
            key={i}
            style={[style, linkStyle]}
            onPress={() => openSource(s.url)}
            accessibilityRole="link"
            accessibilityLabel={`${s.text}, opens source`}
          >
            {s.text}
          </ThemedText>
        )
      )}
    </ThemedText>
  );
}

function PrincipleCard({ p }: { p: Principle }) {
  const colors = useTheme();
  const { grayscale } = useAppPrefs();
  return (
    <ShadowSurface
      backgroundColor={colors.backgroundElement}
      radius={18}
      offset={5}
      borderWidth={3}
      wrapperStyle={styles.cardWrap}
      style={styles.card}
    >
      <View style={styles.cardTop}>
        <ThemedText style={[styles.number, { color: colors.accentPink }]} accessibilityLabel={`Principle ${p.number}`}>
          {p.number}
        </ThemedText>
        {/* White badge so the black outlines in the drawings show in dark mode too. */}
        <View style={[styles.iconBadge, { borderColor: colors.border }]}>
          <Image
            source={p.icon}
            // Same rule as the header icons: grayscale turns drawings into a plain silhouette.
            style={[styles.icon, grayscale && { tintColor: '#000' }]}
            resizeMode="contain"
            accessible
            accessibilityRole="image"
            accessibilityLabel={p.iconLabel}
          />
        </View>
      </View>
      <ThemedText style={styles.principleTitle} accessibilityRole="header">
        {p.title}
      </ThemedText>
      <ThemedText style={styles.body}>{p.body}</ThemedText>
      <View style={[styles.evidenceBox, { borderTopColor: colors.border }]}>
        <RichText
          segments={['Evidence: ', ...p.evidence]}
          style={[styles.evidence, { color: colors.textSecondary }]}
          linkStyle={[styles.link, { color: colors.text }]}
        />
      </View>
    </ShadowSurface>
  );
}

export default function ValuesScreen() {
  const colors = useTheme();
  const router = useRouter();

  const dyn = useMemo(
    () =>
      StyleSheet.create({
        safeArea: { flex: 1, backgroundColor: colors.background },
        back: { color: colors.text, fontFamily: 'ui-rounded', fontWeight: '900', fontSize: 28, letterSpacing: -1 },
        rule: { height: 3, backgroundColor: colors.border, marginVertical: Spacing.four },
      }),
    [colors]
  );

  return (
    <SafeAreaView style={dyn.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ThemedText
          style={dyn.back}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/settings'))}
          accessibilityRole="button"
          accessibilityLabel="Back to settings"
        >
          ‹ values
        </ThemedText>

        <ShadowSurface
          backgroundColor={colors.accentPink}
          radius={18}
          offset={5}
          borderWidth={3}
          wrapperStyle={styles.titleWrap}
          style={styles.titleCard}
        >
          <ThemedText style={styles.title} accessibilityRole="header">
            {TITLE}
          </ThemedText>
        </ShadowSurface>

        <RichText
          segments={INTRO}
          style={styles.intro}
          linkStyle={[styles.link, { color: colors.text }]}
        />

        <View style={dyn.rule} />

        {PRINCIPLES.map((p) => (
          <PrincipleCard key={p.number} p={p} />
        ))}

        <View style={dyn.rule} />

        <ShadowSurface
          backgroundColor={colors.accentCyan}
          radius={18}
          offset={5}
          borderWidth={3}
          wrapperStyle={styles.cardWrap}
          style={styles.card}
        >
          <ThemedText style={[styles.principleTitle, styles.onAccent]} accessibilityRole="header">
            {ACTIONS_TITLE}
          </ThemedText>
          {ACTIONS.map((a) => (
            <ThemedText key={a} style={[styles.action, styles.onAccent]}>
              ✦ {a}
            </ThemedText>
          ))}
        </ShadowSurface>

        <ThemedText style={styles.closing}>{CLOSING}</ThemedText>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: Spacing.four, paddingBottom: 130 },
  titleWrap: { marginTop: Spacing.three, marginBottom: Spacing.four },
  titleCard: { paddingVertical: Spacing.four, paddingHorizontal: Spacing.three, alignItems: 'center' },
  // Text on the pink / cyan accents stays black in both light and dark mode.
  title: { fontFamily: 'ui-rounded', fontWeight: '900', fontSize: 34, lineHeight: 38, letterSpacing: -1, textAlign: 'center', color: '#000' },
  onAccent: { color: '#000' },
  intro: { fontSize: 16, fontWeight: '600', lineHeight: 24, textAlign: 'center' },
  cardWrap: { marginBottom: Spacing.four },
  card: { padding: Spacing.four },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.two },
  number: { fontFamily: 'ui-rounded', fontWeight: '900', fontSize: 56, lineHeight: 60 },
  iconBadge: { backgroundColor: '#FFFFFF', borderWidth: 2, borderRadius: 18, padding: 2 },
  icon: { width: 92, height: 92 },
  principleTitle: { fontFamily: 'ui-rounded', fontWeight: '900', fontSize: 22, lineHeight: 26, letterSpacing: -0.5, marginBottom: Spacing.two },
  body: { fontSize: 16, fontWeight: '600', lineHeight: 23 },
  evidenceBox: { marginTop: Spacing.three, paddingTop: Spacing.two, borderTopWidth: 1.5, borderStyle: 'dashed' },
  evidence: { fontSize: 13, fontWeight: '500', lineHeight: 19 },
  link: { textDecorationLine: 'underline', fontWeight: '800' },
  action: { fontSize: 16, fontWeight: '700', lineHeight: 24 },
  closing: { fontFamily: 'ui-rounded', fontSize: 20, fontWeight: '900', lineHeight: 28, textAlign: 'center', marginTop: Spacing.two },
});
