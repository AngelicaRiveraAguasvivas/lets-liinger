import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Image, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAppPrefs } from '@/hooks/app-prefs-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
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

// Values → Design Principles. Laid out like Apple's "Design principles" page:
// lots of white space, a transparent illustration per principle, a short
// title, a bold "should" line, then the detail and a smaller Evidence line.
// Static and finite: no analytics, no data loading, and the scroll has an end.

const MAX_WIDTH = 980; // keeps lines readable on wide web screens
const COLUMN_GAP = 48;
const ICON_SIZE = 64;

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

function PrincipleBlock({ p, width }: { p: Principle; width: number }) {
  const colors = useTheme();
  const { grayscale } = useAppPrefs();
  const dark = useColorScheme() === 'dark';
  return (
    <View style={[styles.block, { width }]}>
      <Image
        source={dark ? p.iconDark : p.icon}
        // Same rule as the header icons: grayscale turns drawings into a plain silhouette.
        style={[styles.icon, grayscale && { tintColor: colors.text }]}
        resizeMode="contain"
        accessible
        accessibilityRole="image"
        accessibilityLabel={p.iconLabel}
      />
      <ThemedText style={styles.blockTitle} accessibilityRole="header">
        <ThemedText style={[styles.blockTitle, { color: colors.accentPink }]}>{p.number} </ThemedText>
        {p.title}
      </ThemedText>
      <ThemedText style={styles.principle}>{p.principle}</ThemedText>
      <ThemedText style={styles.body}>{p.body}</ThemedText>
      <RichText
        segments={['Evidence: ', ...p.evidence]}
        style={[styles.evidence, { color: colors.textSecondary }]}
        linkStyle={[styles.link, { color: colors.text }]}
      />
    </View>
  );
}

export default function ValuesScreen() {
  const colors = useTheme();
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();

  // Two columns on tablets and desktop web, one on phones.
  const contentWidth = Math.min(windowWidth, MAX_WIDTH) - Spacing.four * 2;
  const twoColumns = contentWidth >= 680;
  const blockWidth = twoColumns ? (contentWidth - COLUMN_GAP) / 2 : contentWidth;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.page, { width: contentWidth }]}>
          <ThemedText
            style={[styles.back, { color: colors.textSecondary }]}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/settings'))}
            accessibilityRole="button"
            accessibilityLabel="Back to settings"
          >
            ‹ Settings
          </ThemedText>

          <ThemedText style={styles.title} accessibilityRole="header">
            {TITLE}
          </ThemedText>
          <RichText segments={INTRO} style={styles.intro} linkStyle={[styles.link, { color: colors.text }]} />

          <View style={[styles.grid, { columnGap: COLUMN_GAP }]}>
            {PRINCIPLES.map((p) => (
              <PrincipleBlock key={p.number} p={p} width={blockWidth} />
            ))}
          </View>

          <View style={[styles.rule, { backgroundColor: colors.border }]} />

          <ThemedText style={styles.sectionTitle} accessibilityRole="header">
            {ACTIONS_TITLE}
          </ThemedText>
          {ACTIONS.map((a) => (
            <View key={a} style={styles.actionRow}>
              <View style={[styles.dot, { backgroundColor: colors.accentPink }]} />
              <ThemedText style={styles.action}>{a}</ThemedText>
            </View>
          ))}

          <ThemedText style={styles.closing}>{CLOSING}</ThemedText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { alignItems: 'center', paddingTop: Spacing.three, paddingBottom: 130 },
  page: {},
  back: { fontSize: 16, fontWeight: '700', marginBottom: Spacing.four },
  title: { fontSize: 40, lineHeight: 46, fontWeight: '900', letterSpacing: -1, marginBottom: Spacing.three },
  intro: { fontSize: 19, lineHeight: 28, fontWeight: '500', marginBottom: 48 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  block: { marginBottom: 48 },
  icon: { width: ICON_SIZE, height: ICON_SIZE, marginBottom: Spacing.three },
  blockTitle: { fontSize: 28, lineHeight: 34, fontWeight: '900', letterSpacing: -0.5, marginBottom: Spacing.two },
  principle: { fontSize: 18, lineHeight: 25, fontWeight: '800', marginBottom: Spacing.two },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '500', marginBottom: Spacing.two },
  evidence: { fontSize: 13, lineHeight: 19, fontWeight: '500' },
  link: { textDecorationLine: 'underline', fontWeight: '700' },
  rule: { height: 1, marginBottom: 40, opacity: 0.4 },
  sectionTitle: { fontSize: 28, lineHeight: 34, fontWeight: '900', letterSpacing: -0.5, marginBottom: Spacing.three },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginBottom: Spacing.two },
  dot: { width: 8, height: 8, borderRadius: 4 },
  action: { fontSize: 17, lineHeight: 24, fontWeight: '600', flexShrink: 1 },
  closing: { fontSize: 22, lineHeight: 30, fontWeight: '800', marginTop: 40 },
});
