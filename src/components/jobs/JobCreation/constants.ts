/* eslint-disable max-len */
import { Availability } from '../../../typings/availability';
import { Clipping } from '../../../typings/clipping';
import { Payment } from '../../../typings/payment';
import { Skill } from '../../../typings/skill';

export const DEFAULT_VALUES = {
  title: '',
  shortDescription: '',
  description: '',
  skills: [] as Skill[],
  platforms: [] as Clipping.Platform[],
  niches: [] as Clipping.Niche[],
  paymentType: '' as Payment.Type,
  paymentPreferences: [] as Payment.Preference[],
  paymentValue: 0,
  paymentValueTo: 0,
  clipsPerMonth: 0,
  turnaround: '' as Payment.Turnaround | '',
  hasTestClip: false,
  testClipPay: 0,
  maxPayPerClip: 0,
  minViews: 0,
  availability: '' as Availability.Type,
  availabilityDuration: '' as Availability.ProjectBase,
  location: 'remote',
  additionalInformation: '',
};

export type DefaultValues = typeof DEFAULT_VALUES;

// The templates read as a complete job even if nobody edits them; the budget is left for the creator to fill in.
export const CLIPPING_JOB_TEMPLATE: Partial<DefaultValues> = {
  title: 'Clipper for my YouTube channel',
  shortDescription: 'Find the best moments in my long videos and turn them into short vertical clips.',
  description: `I publish long videos and want to turn the best moments into short vertical clips for TikTok, YouTube Shorts and Instagram Reels.

What you'll do:
- Pick the strongest moments from each video
- Cut them into vertical (9:16) clips that hook people in the first few seconds
- Add clean, easy-to-read captions
- Send me the clips to review before they're posted

When you apply, please share links to two or three clips you've made.`,
  skills: ['clipping', 'short-form-video'],
  paymentType: 'per-clip' as Payment.Type,
  availability: 'part-time' as Availability.Type,
  location: 'remote',
};

export const AI_VIDEO_JOB_TEMPLATE: Partial<DefaultValues> = {
  title: 'AI video editor for short videos and ads',
  shortDescription: 'Turn my ideas, scripts and photos into short vertical videos made with AI tools.',
  description: `I need short vertical videos made with AI tools, for social media and ads. I'll send you the idea or script, and any photos or examples you need.

What you'll do:
- Make the AI scenes, and keep people and products looking the same in every shot
- Edit everything into a finished vertical (9:16) video with clean, easy-to-read captions
- Only use music, voices and images I'm allowed to use in ads
- Make one round of changes after I review each video
- Send me the finished video, the prompts and the project files

Your price per video should include any AI tool credits you use.

When you apply, please share one or two AI videos you've made, and tell me which tools you used and which parts you did yourself.`,
  skills: ['video-editing', 'short-form-video', 'video-production'],
  paymentType: 'per-clip' as Payment.Type,
  availability: 'part-time' as Availability.Type,
  location: 'remote',
};

export const JOB_TEMPLATES = [
  { label: 'Clipping job', values: CLIPPING_JOB_TEMPLATE },
  { label: 'AI video job', values: AI_VIDEO_JOB_TEMPLATE },
];

const TEXT_FIELDS = ['title', 'shortDescription', 'description'] as const;

/** Nothing of their own would be lost by filling in a template: the text is empty or still a template's. */
export const canUseTemplate = (values: Pick<DefaultValues, (typeof TEXT_FIELDS)[number]>) =>
  TEXT_FIELDS.every((field) => !values[field].trim()) ||
  JOB_TEMPLATES.some((template) => TEXT_FIELDS.every((field) => values[field] === template.values[field]));

export const SHORT_DESCRIPTION_PLACEHOLDER =
  "Briefly describe the job you're hiring for. This information is going to be shown on your job card.";

export const DESCRIPTION_PLACEHOLDER = `Clearly describe the job you're hiring for and the responsibilities/requirements that come with it.

Example: Type of content you create (e.g. vlogs, tutorials, reviews, etc.)
Goals for the project (e.g. increase views, gain more subscribers, improve engagement, etc.)
Specific requirements you have (e.g. use of certain colors or branding, inclusion of certain keywords, etc.)`;

export const ADDITIONAL_INFORMATION_PLACEHOLDER = `For example:
Deadline. State the deadline for the job, whether it's a specific date or a duration of time.
Deliverables. Clearly specify the deliverables and what you expect from the clipper you hire.
Requirements for submission. Let clippers know what information/materials they need to submit as part of their application.`;
