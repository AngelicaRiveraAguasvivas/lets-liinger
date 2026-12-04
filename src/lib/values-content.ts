// Content for the Values page (src/app/values.tsx).
//
// This is Angelica Rivera's WRIT 2 Public Intellectual Project, "Design
// Principles" (UC Santa Cruz, Fall 2026), based on her research on how
// surveillance capitalism shapes mobile app features.
//
// Keep the claims, numbers and sources exactly as written. If you change
// wording, check it against the research first.

import type { ImageSourcePropType } from 'react-native';

// A piece of text. Plain strings are normal text; { text, url } is a
// tappable citation link that opens the source.
export type Segment = string | { text: string; url: string };

export type Principle = {
  number: number;
  title: string;
  body: string;
  evidence: Segment[];
  icon: ImageSourcePropType;
  // Read out by screen readers in place of the illustration.
  iconLabel: string;
};

export const SOURCES = {
  schull2005: 'https://doi.org/10.1177/0002716204270435',
  williams2018: 'https://doi.org/10.1017/9781108453004',
  holte2023: 'https://doi.org/10.1007/s12144-021-02020-y',
  gray2018: 'https://doi.org/10.1145/3173574.3174108',
  diGeronimo2020: 'https://doi.org/10.1145/3313831.3376600',
  zuboff2019:
    'https://www.hachettebookgroup.com/titles/shoshana-zuboff/the-age-of-surveillance-capitalism/9781610395694/',
  ftc2024: 'https://www.ftc.gov/system/files/ftc_gov/pdf/Social-Media-6b-Report-9-11-2024.pdf',
  kollnig2022: 'https://doi.org/10.1145/3531146.3533116',
};

export const TITLE = 'DESIGN PRINCIPLES';

export const INTRO: Segment[] = [
  'Apps may seem free, but they make money from your attention and data, a system Shoshana ',
  { text: 'Zuboff (2019)', url: SOURCES.zuboff2019 },
  ' calls surveillance capitalism. Design is never neutral: every feature is a choice. Here is how apps take advantage of users, and the principles they should follow instead.',
];

export const PRINCIPLES: Principle[] = [
  {
    number: 1,
    title: 'INFINITE SCROLL',
    body: 'Feeds load forever, so there is never a natural place to stop. Apps should give feeds an end.',
    evidence: [
      'Gambling machines are designed to maximize “time on device” (',
      { text: 'Schüll, 2005', url: SOURCES.schull2005 },
      '). ',
      { text: 'Williams (2018)', url: SOURCES.williams2018 },
      ' argues tech design shares this goal of maximizing the time we spend on it.',
    ],
    icon: require('@/assets/images/icons/values-scroll.png'),
    iconLabel: 'Illustration of a feed running off the bottom of the screen, with a down arrow',
  },
  {
    number: 2,
    title: 'NOTIFICATIONS',
    body: 'Red badges and constant alerts pull you back into the app. Apps should only notify you when it matters.',
    evidence: [
      { text: 'Williams (2018)', url: SOURCES.williams2018 },
      ' explains how notifications are designed to grab our attention. Switching a phone to grayscale reduced phone use in one study (',
      { text: 'Holte et al., 2023', url: SOURCES.holte2023 },
      ').',
    ],
    icon: require('@/assets/images/icons/bell.png'),
    iconLabel: 'Illustration of a notification bell',
  },
  {
    number: 3,
    title: 'DARK PATTERNS',
    body: 'Dark patterns are design tricks, like hidden buttons or guilt-trip choices, that push you into doing what the app wants. Every choice should be clear and easy to say no to.',
    evidence: [
      { text: 'Gray et al. (2018)', url: SOURCES.gray2018 },
      ' define and sort these tricks into types, and 95% of popular apps studied used at least one (',
      { text: 'Di Geronimo et al., 2020', url: SOURCES.diGeronimo2020 },
      ').',
    ],
    icon: require('@/assets/images/icons/values-darkpatterns.png'),
    iconLabel: 'Illustration of a big Subscribe button with a tiny close button in the corner',
  },
  {
    number: 4,
    title: 'DATA TRACKING',
    body: 'Your data is the business model: free apps make money by tracking what you do. Apps should only collect what they need.',
    evidence: [
      { text: 'Zuboff (2019)', url: SOURCES.zuboff2019 },
      ' calls this surveillance capitalism. The ',
      { text: 'FTC (2024)', url: SOURCES.ftc2024 },
      ' found big social media companies engaged in “vast surveillance,” and ',
      { text: 'Kollnig et al. (2022)', url: SOURCES.kollnig2022 },
      ' found apps kept tracking users after Apple’s privacy changes.',
    ],
    icon: require('@/assets/images/icons/values-tracking.png'),
    iconLabel: 'Illustration of a coin with a dollar sign',
  },
  {
    number: 5,
    title: 'ENGAGEMENT METRICS',
    body: 'Apps measure success by how long you stay, not by how you feel. Design should measure well-being, not time spent.',
    evidence: [
      { text: 'Williams (2018)', url: SOURCES.williams2018 },
      ' argues that tech’s goal of capturing our attention works against our own goals.',
    ],
    icon: require('@/assets/images/icons/values-engagement.png'),
    iconLabel: 'Illustration of a thumbs-up like button',
  },
];

export const ACTIONS_TITLE = 'WHAT YOU CAN DO';

export const ACTIONS: string[] = [
  'Set app time limits',
  'Try grayscale mode',
  'Turn off non-essential notifications',
  'Review your app permissions',
];

export const CLOSING =
  'These features are choices, not accidents. Users can push back, and companies can choose to design differently.';
