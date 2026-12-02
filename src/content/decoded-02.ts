import body from './decoded-02-body.json';

export const decoded02Labels = {
  question: 'The question for this week',
  discussion: "This week's discussion",
  issue: 'Issue 02',
  edition: 'Weekly edition',
};

export const decoded02 = {
  slug: 'infrastructure-intelligence-reliable-services',
  title: 'Infrastructure intelligence',
  standfirst: 'What a society can do with more reliable services',
  subtitle: 'A decision framework for service reliability, access and investment',
  description: 'How connecting asset condition to service outcomes and funding decisions turns infrastructure spending into evidence a board can test.',
  excerpt: 'Dakar cut a peak trip from 95 to 45 minutes. What that number can and cannot tell you, and how to test an investment before you fund it.',
  date: '30 November 2026',
  published: '2026-11-30',
  image: '/images/insights/infrastructure-intelligence-hero.jpg',
  thumbnail: '/images/insights/infrastructure-intelligence-thumb.jpg',
  socialImage: '/images/insights/infrastructure-intelligence-og.jpg',
  imageAlt: 'A paved city road at dusk after rain, with water pooling beside a roadside drainage channel and a bus shelter in the distance.',
  path: '/asset-management/insights/infrastructure-intelligence-reliable-services',
  contact: '/asset-management/contact',
  signupSource: 'insights-infrastructure-intelligence',
  // Editorial addition awaiting client approval; remove the whole block here.
  showDecision: true,
} as const;

export type ChartName = 'DecisionProcess' | 'BarPair' | 'SmallMultiples' | 'LeakageBars' | 'NpvLine' | 'OptionsBars' | 'DidMini' | 'DisruptionFlow';
export type ArticleBlock =
  | { type: 'paragraph' | 'heading' | 'label'; text: string; level?: number }
  | { type: 'table'; caption: string; headers: string[]; rows: string[][]; services?: boolean }
  | { type: 'chart'; name: ChartName; caption: string }
  | { type: 'decision' | 'contact' | 'researchLink' };

export const weeklyBlocks = body.weekly as ArticleBlock[];
export const researchBlocks = body.research as ArticleBlock[];
export const decoded02Sources = body.sources;

export const optionScenario = [
  { name: 'Targeted maintenance', upfront: 105000, hours: 9, benefits: 52000, operating: 14000, npv: 250087 },
  { name: 'Drainage and access', upfront: 620000, hours: 18, benefits: 75000, operating: 22000, npv: -24082 },
  { name: 'Larger reconstruction', upfront: 920000, hours: 23, benefits: 85000, operating: 36000, npv: -251554 },
] as const;

export const chartData = {
  dakar: [{ label: '2017 baseline', value: 95 }, { label: 'June 2025', value: 45 }],
  readings: [
    { label: 'Female user satisfaction', unit: '%', actual: 66, target: 80, max: 100 },
    { label: 'Average weekday rides', unit: 'thousand', actual: 60, target: 100, max: 100 },
    { label: 'Peak in-vehicle trip', unit: 'minutes', actual: 45, target: 45, max: 60 },
  ],
  leakage: [{ label: 'Thames Water', value: 22.4 }, { label: 'Wessex Water', value: 22.1 }, { label: 'United Utilities', value: 21.1 }, { label: 'National average', value: 18.6 }],
  npv: [{ hours: 12, value: -134960 }, { hours: 18, value: -24082 }, { hours: 24, value: 86796 }],
  process: [
    { label: 'Observe', detail: 'Asset, event, service area' },
    { label: 'Diagnose', detail: 'Cause, confidence, people affected' },
    { label: 'Decide', detail: 'Option, owner, funding trigger' },
    { label: 'Verify', detail: 'Delivery, outcome, finance sign-off' },
  ],
} as const;

export const decisionExplanations = [
  ['Under these inputs, targeted maintenance has the highest NPV.', 'Excluding its USD 52,000 of other benefits leaves about negative USD 8,000 in NPV. That sensitivity is a reason to verify effects and recurrence before assuming a low-cost option can be replicated.'],
  ['Exclude the USD 75,000 of other annual benefits and the NPV drops to about negative USD 397,000.', 'the break-even reduction is 19.30 hours per affected user annually.'],
  ['A reconstruction may be required where road isolation blocks emergency response or where an engineering assessment finds unacceptable risk. In that case, compare options that meet the required service or safety threshold first. Then use the cost-benefit and distributional evidence to rank the feasible options.'],
] as const;
