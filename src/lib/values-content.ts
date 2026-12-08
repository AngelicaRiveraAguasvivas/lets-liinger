

import type { ImageSourcePropType } from 'react-native';

// A piece of text. Plain strings are normal text; { text, url } is a
// tappable citation link that opens the source. Citations without a
// confirmed link are written as plain text.
export type Segment = string | { text: string; url: string };

export type Principle = {
  number: number;
  title: string;
  // The "should" statement, shown bold under the title.
  principle: string;
  // The problem, shown as the paragraph under the principle.
  body: string;
  evidence: Segment[];
  // A small thing the reader can try, like the tips in Humane by Design.
  tip: string;
  // Hand-drawn illustration. Leave out to show no picture (draw one later).
  icon?: ImageSourcePropType;
  // Same drawing with its outer black outline turned white, for dark mode.
  iconDark?: ImageSourcePropType;
  // Read out by screen readers in place of the illustration.
  iconLabel?: string;
};

export type Term = { term: string; definition: string };

export type Point = { title: string; text: Segment[] };

export type GoodApp = { name: string; tagline: string; text: Segment[] };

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
  faverio2023: 'https://www.pewresearch.org/internet/2023/10/18/how-americans-view-data-privacy/',
  apple: 'https://developer.apple.com/app-store/user-privacy-and-data-use/',
  fogg2003: 'https://doi.org/10.1016/B978-1-55860-643-2.X5000-8',
  wikimedia: 'https://wikimediafoundation.org/about/',
  bereal: 'https://bereal.com',
  duolingo2022: 'https://blog.duolingo.com/how-duolingo-streak-builds-habit/',
};

// ---- Top of the page -------------------------------------------------------

export const TITLE = 'Design principles';

// One-line summary under the title, like the genre examples.
export const SUMMARY = 'Everyday app features are built to capture your attention and your data. Here is how, and what apps should do instead.';

export const INTRO: Segment[] = [
  'Apps may seem free, but they make money from your attention and data, a system Shoshana ',
  { text: 'Zuboff (2019)', url: SOURCES.zuboff2019 },
  ' calls surveillance capitalism. Design is never neutral and every feature is a choice on the developers end. Here is how apps take advantage of users, and the principles they should follow instead.',
  ' This page is for college students who want more time for school, friends, and hobbies, and less time stuck in apps that were built to keep them there.',
];

// ---- Why this matters --------------------------------------------------------

export const WHY_TITLE = 'Why this matters';

export const WHY: Segment[][] = [
  [
    'Young adults average more than four hours a day on their phones (',
    { text: 'Holte et al., 2023', url: SOURCES.holte2023 },
    '), and every one of those minutes creates data about what you view, tap, and ignore.',
  ],
  [
    'In 2024, the ',
    { text: 'Federal Trade Commission', url: SOURCES.ftc2024 },
    ' reported that big social media and streaming companies run a large amount of commercial surveillance on their users, because the tech industry makes money from personal data through targeted ads.',
  ],
  [
    'And people have noticed this. In a survey of 5,101 U.S. adults, 77% had little or no trust that social media leaders would take responsibility for misusing their data (',
    { text: 'Faverio, 2023', url: SOURCES.faverio2023 },
    '). So it is worth asking: who are these features really built for?',
  ],
];

// ---- Key terms ---------------------------------------------------------------

export const TERMS_TITLE = 'Key terms';

export const TERMS: Term[] = [
  {
    term: 'Surveillance capitalism',
    definition: 'Making money from people’s personal data and behavior. Your everyday actions become data that companies use to predict and shape what you do.',
  },
  {
    term: 'Engagement',
    definition: 'How much time and attention you give an app.',
  },
  {
    term: 'Dark patterns',
    definition: 'Design tricks that push you into choices you didn’t mean to make.',
  },
  {
    term: 'Variable reward',
    definition: 'Not knowing what you’ll get next, like a slot machine. It keeps you pulling, scrolling, and refreshing.',
  },
  {
    term: 'Attention economy',
    definition: 'A system where apps compete for your time and attention, because your attention is what they sell.',
  },
  {
    term: 'Persuasive technology',
    definition: 'Technology designed to change what people think and do. It can be used to hook you, or to help you.',
  },
];

// ---- Who the features are built for -----------------------------------------

export const BUILT_FOR_TITLE = 'You are not the customer';

export const BUILT_FOR: Segment[][] = [
  [
    { text: 'Zuboff (2019)', url: SOURCES.zuboff2019 },
    ' argues surveillance capitalism is so new that, like the Taíno who did not recognize the danger of the Spanish conquerors, users struggle to recognize a threat they have never faced before.',
  ],
  [
    'Scholars mostly agree that app features have an agenda. ',
    { text: 'Williams (2018)', url: SOURCES.williams2018 },
    ', a former Google strategist, shows how measuring users’ behavior turned design toward “maximizing the amount of time you spend with their product” (p. 8). That creates an attention economy where “the user is the product” (p. 33). If you are not paying for the app, your time and your data are what is being sold.',
  ],
];

// ---- The principles ----------------------------------------------------------

export const PRINCIPLES_TITLE = 'The principles';

export const PRINCIPLES_INTRO = 'Research already shows that apps capture our attention and that they collect our data. But it rarely shows how everyday features connect the two. Here are six features you use every day, what each one does to you, and the principle apps should follow instead.';

export const PRINCIPLES: Principle[] = [
  {
    number: 1,
    title: 'Infinite scroll',
    principle: 'Apps should give feeds an end.',
    body: 'Feeds load forever, so there is never a natural place to stop.',
    evidence: [
      'These tricks did not start with phones. Gambling machines are designed to increase “time on device” (',
      { text: 'Schüll, 2005', url: SOURCES.schull2005 },
      '). ',
      { text: 'Williams (2018)', url: SOURCES.williams2018 },
      ' compares infinite scroll and pull-to-refresh to a slot machine’s variable reward, which is how features like these get you hooked.',
    ],
    icon: require('@/assets/images/icons/values-scroll.png'),
    iconDark: require('@/assets/images/icons/values-scroll-dark.png'),
    iconLabel: 'Illustration of a feed running off the bottom of the screen, with a down arrow',
    tip: 'Decide how long you want to scroll before you open the app, and set an app time limit so the app tells you when to stop.',
  },
  {
    number: 2,
    title: 'Notifications',
    principle: 'Apps should only notify you when it matters.',
    body: 'Red badges and constant alerts pull you back into the app.',
    evidence: [
      { text: 'Williams (2018)', url: SOURCES.williams2018 },
      ' explains how notifications are designed to grab our attention. A group of attorneys general sued Meta, claiming features like infinite scroll and constant alerts on Instagram and Facebook were designed to hook young users, exposing them to a harmful environment (Michigan Department of Attorney General, 2023).',
    ],
    icon: require('@/assets/images/icons/values-bell.png'),
    iconDark: require('@/assets/images/icons/values-bell-dark.png'),
    iconLabel: 'Illustration of a notification bell',
    tip: 'Go through your notification settings and keep alerts on only for real people, like messages from friends, not for likes or suggestions.',
  },
  {
    number: 3,
    title: 'Dark patterns',
    principle: 'Every choice should be clear and easy to say no to.',
    body: 'Dark patterns are design tricks, like hidden buttons or guilt-trip choices, that push you into doing what the app wants.',
    evidence: [
      { text: 'Gray et al. (2018)', url: SOURCES.gray2018 },
      ' define dark patterns as tricks that push users against their own interests, using designers’ knowledge of human psychology. A study of 240 popular mobile apps found 95% had at least one dark pattern, yet most users did not notice them (',
      { text: 'Di Geronimo et al., 2020', url: SOURCES.diGeronimo2020 },
      ').',
    ],
    icon: require('@/assets/images/icons/values-darkpatterns.png'),
    iconDark: require('@/assets/images/icons/values-darkpatterns-dark.png'),
    iconLabel: 'Illustration of a big Subscribe button with a tiny close button in the corner',
    tip: 'Slow down on pop-ups. Before you tap the big bright button, look for the smaller option, like “No thanks” or the close button.',
  },
  {
    number: 4,
    title: 'Color',
    principle: 'Color should help you, not hook you.',
    body: 'Bright colors and red badges are chosen to catch your eye and keep you tapping.',
    evidence: [
      { text: 'Gray et al. (2018)', url: SOURCES.gray2018 },
      ' include visual manipulation through layout and color as a kind of dark pattern. When people switched their phones to grayscale, their screen time went down by 22 minutes a day (',
      { text: 'Holte et al., 2023', url: SOURCES.holte2023 },
      ').',
    ],
    tip: 'Turn on grayscale for a day and notice if your apps feel less tempting to open.',
  },
  {
    number: 5,
    title: 'Data tracking',
    principle: 'Apps should only collect what they need.',
    body: 'Your data is the business model: free apps make money by tracking what you do.',
    evidence: [
      { text: 'Zuboff (2019)', url: SOURCES.zuboff2019 },
      ' calls this surveillance capitalism. The ',
      { text: 'FTC (2024)', url: SOURCES.ftc2024 },
      ' found big social media companies engaged in “vast surveillance.” In 2019, the FTC fined Facebook $5 billion for misleading users about their privacy controls, like using phone numbers collected for security to target ads (FTC, 2019).',
    ],
    icon: require('@/assets/images/icons/values-tracking.png'),
    iconDark: require('@/assets/images/icons/values-tracking-dark.png'),
    iconLabel: 'Illustration of a coin with a dollar sign',
    tip: 'When an app asks to track you, tap “Ask App Not to Track,” and check which apps can see your location, contacts, and photos.',
  },
  {
    number: 6,
    title: 'Engagement metrics',
    principle: 'Design should measure well-being, not time spent.',
    body: 'Apps measure success by how long you stay, not by how you feel.',
    evidence: [
      { text: 'Williams (2018)', url: SOURCES.williams2018 },
      ' argues that tech’s goal of capturing our attention works against our own goals. It does not have to be this way: ',
      { text: 'Fogg (2003)', url: SOURCES.fogg2003 },
      ' shows persuasive technology can be used ethically, to help people build better everyday habits.',
    ],
    icon: require('@/assets/images/icons/values-engagement.png'),
    iconDark: require('@/assets/images/icons/values-engagement-dark.png'),
    iconLabel: 'Illustration of a thumbs-up like button',
    tip: 'After you close an app, ask yourself if you feel better or worse than when you opened it. If it is usually worse, that app is built for its goals, not yours.',
  },
];

// ---- Where scholars disagree -------------------------------------------------

export const DEBATE_TITLE = 'Is all persuasive design bad?';

export const DEBATE: Segment[][] = [
  [
    'Not everyone judges these features the same way. ',
    { text: 'Gray et al. (2018)', url: SOURCES.gray2018 },
    ' frame dark patterns as deceptive, because designers use their knowledge of human psychology to build features that are not in users’ best interest. ',
    { text: 'Fogg (2003)', url: SOURCES.fogg2003 },
    ' adds that persuasive technology can also be used in an ethical way, by helping people build better everyday habits.',
  ],
  [
    'So the problem is not that apps persuade you. The problem is when a company’s goals do not line up with yours.',
  ],
];

// ---- Pushing back (the "to what extent") ------------------------------------

export const PUSHBACK_TITLE = 'Pushing back works, but has limits';

export const PUSHBACK_INTRO = 'Privacy features, lawsuits, and your own choices can weaken this influence. But companies often find ways around them.';

export const PUSHBACK: Point[] = [
  {
    title: 'Privacy features',
    text: [
      { text: 'Apple', url: SOURCES.apple },
      ' now requires apps to ask permission before tracking you. But ',
      { text: 'Kollnig et al. (2022)', url: SOURCES.kollnig2022 },
      ' found the number of tracking libraries in apps stayed about the same. Developers worked their way around the new rules. So privacy features help, but they are not a full fix.',
    ],
  },
  {
    title: 'Laws and lawsuits',
    text: [
      'Regulators have fined Facebook $5 billion (FTC, 2019), and attorneys general have taken Meta to court (Michigan Department of Attorney General, 2023). Still, even FTC Commissioner Ferguson (2024) admitted there is an online privacy crisis, while disagreeing that targeted advertising harms adults.',
    ],
  },
  {
    title: 'Your choices',
    text: [
      'Small settings make a real difference. Grayscale alone cut screen time by 22 minutes a day in one study (',
      { text: 'Holte et al., 2023', url: SOURCES.holte2023 },
      '). You can also choose apps that respect your time, like the ones below.',
    ],
  },
];

// ---- Apps doing it right (proof that design is a choice) -------------------

export const GOOD_APPS_TITLE = 'Apps doing it right';

export const GOOD_APPS_INTRO = 'Not every app is built to hook you. These apps show that companies can choose to design differently.';

export const GOOD_APPS: GoodApp[] = [
  {
    name: 'Wikipedia',
    tagline: 'Built for knowledge, not for your data.',
    text: [
      'Wikipedia is run by the nonprofit Wikimedia Foundation, which says it “does not rely on advertising, subscription fees, or selling users’ personal data for funding” (',
      { text: 'Wikimedia Foundation, n.d.', url: SOURCES.wikimedia },
      '). Wikipedia does not use manipulative methods. There is no feed pulling you to stay: you read what you came for and leave.',
    ],
  },
  {
    name: 'BeReal',
    tagline: 'A feed with an end.',
    text: [
      'Every day, BeReal gives everyone a random two-minute window to post (',
      { text: 'BeReal, n.d.', url: SOURCES.bereal },
      '). With one post a day, there is no endless feed to get lost in. It now shows ads, so it is not perfect, but its core idea gives you a natural place to stop.',
    ],
  },
  {
    name: 'Duolingo',
    tagline: 'Persuasion used for good, mostly.',
    text: [
      'Duolingo uses streaks, the same kind of trick other apps use, but to help you build a learning habit. The company says its streak is designed using habit-building research (',
      { text: 'Duolingo, 2022', url: SOURCES.duolingo2022 },
      '). That fits ',
      { text: 'Fogg (2003)', url: SOURCES.fogg2003 },
      ': this is an example of Fogg’s ideas. Persuasive design can help people. But streaks also keep you coming back to the app, so always ask whose goal a feature serves: yours or the company’s.',
    ],
  },
];

// ---- Call to action ------------------------------------------------------------

export const ACTIONS_TITLE = 'What you can do';

export const ACTIONS: string[] = [
  'Set app time limits',
  'Try grayscale mode',
  'Turn off non-essential notifications',
  'Review your app permissions, and tap “Ask App Not to Track”',
  'Choose apps that align with your goals and have good intentions for their users. In turn, they will respect your time',
];

export const CLOSING =
  'These features are choices, not accidents. Users can push back, and companies can choose to design differently. Now that you know what to look for, you get to decide which apps get your time.';

// ---- Sources (further reading, like Humane by Design) -------------------------

export const SOURCES_TITLE = 'Sources';

export const REFERENCES: { text: string; url?: string }[] = [
  { text: 'Apple Inc. (n.d.). User privacy and data use. App Store, Apple Developer.', url: SOURCES.apple },
  { text: 'BeReal. (n.d.). BeReal.', url: SOURCES.bereal },
  { text: 'Di Geronimo, L., Braz, L., Fregnan, E., Palomba, F., & Bacchelli, A. (2020). UI dark patterns and where to find them: A study on mobile applications and user perception. CHI 2020.', url: SOURCES.diGeronimo2020 },
  { text: 'Duolingo. (2022). How Duolingo’s streak builds habit. Duolingo Blog.', url: SOURCES.duolingo2022 },
  { text: 'Faverio, M. (2023). Key findings about Americans and data privacy. Pew Research Center.', url: SOURCES.faverio2023 },
  { text: 'Federal Trade Commission. (2019). FTC imposes $5 billion penalty and sweeping new privacy restrictions on Facebook [Press release].', url: 'https://www.ftc.gov/news-events/news/press-releases/2019/07/ftc-imposes-5-billion-penalty-sweeping-new-privacy-restrictions-facebook' },
  { text: 'Federal Trade Commission. (2024). A look behind the screens: Examining the data practices of social media and video streaming services [Staff report].', url: SOURCES.ftc2024 },
  { text: 'Ferguson, A. N. (2024). Concurring and dissenting statement regarding the social media and video streaming services report. Federal Trade Commission.', url: 'https://www.ftc.gov/system/files/ftc_gov/pdf/ferguson-statement-social-media-6b.pdf' },
  { text: 'Fogg, B. J. (2003). Persuasive technology: Using computers to change what we think and do. Morgan Kaufmann.', url: SOURCES.fogg2003 },
  { text: 'Gray, C. M., Kou, Y., Battles, B., Hoggatt, J., & Toombs, A. L. (2018). The dark (patterns) side of UX design. CHI 2018.', url: SOURCES.gray2018 },
  { text: 'Holte, A. J., Giesen, D. T., & Ferraro, F. R. (2023). Color me calm: Grayscale phone setting reduces anxiety and problematic smartphone use. Current Psychology, 42(8).', url: SOURCES.holte2023 },
  { text: 'Kollnig, K., Shuba, A., Van Kleek, M., Binns, R., & Shadbolt, N. (2022). Goodbye tracking? Impact of iOS App Tracking Transparency and privacy labels. FAccT 2022.', url: SOURCES.kollnig2022 },
  { text: 'Michigan Department of Attorney General. (2023). Bipartisan coalition of attorneys general file lawsuits against Meta for harming youth mental health through its social media platforms.', url: 'https://www.michigan.gov/ag/news/press-releases/2023/10/24/bipartisan-coalition-of-attorneys-general-file-lawsuits-against-meta' },
  { text: 'Schüll, N. D. (2005). Digital gambling: The coincidence of desire and design. The Annals of the American Academy of Political and Social Science, 597(1).', url: SOURCES.schull2005 },
  { text: 'Wikimedia Foundation. (n.d.). About.', url: SOURCES.wikimedia },
  { text: 'Williams, J. (2018). Stand out of our light: Freedom and resistance in the attention economy. Cambridge University Press.', url: SOURCES.williams2018 },
  { text: 'Zuboff, S. (2019). The age of surveillance capitalism: The fight for a human future at the new frontier of power. PublicAffairs.', url: SOURCES.zuboff2019 },
];

// Counted from the rendered page, title through the closing line. Update if the text changes.
export const WORD_COUNT = 'Word count: 1,571 words (not counting the source list)';
