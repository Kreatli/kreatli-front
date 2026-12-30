import { normalizeUrl } from '../utils/url';

const EMAIL_PATTERN = /^(([^<>()[\].,;:\s@"]+(\.[^<>()[\].,;:\s@"]+)*)|(".+"))@(([^<>()[\].,;:\s@"]+\.)+[^<>()[\].,;:\s@"]{2,})$/i;
const URL_PATTERN = /^https?:\/\/[\w-]+(?:\.[\w-]+)+(?::\d+)?(?:[/?#]\S*)?$/i;
const YOUTUBE_CHANNEL_URL_PATTERN = /^https?:\/\/(?:www\.|m\.)?youtube\.com\/(?:(?:channel|c|user)\/|@)[^\s/?#]+(?:[/?#]\S*)?$/i;
const TWITTER_ACCOUNT_URL_PATTERN = /^https?:\/\/(?:www\.|mobile\.)?(?:twitter|x)\.com\/\w+\/?(?:\?\S*)?$/i;

const REQUIRED_MESSAGE = 'This field is required';

const getMaxLength = (value: number) => ({ value, message: `This field must not exceed ${value} characters` });

const getDescriptionRulesByMinLength = (minLength: number) => ({
  required: REQUIRED_MESSAGE,
  minLength: {
    message: `C'mon, make it at least ${minLength} characters 😉`,
    value: minLength,
  },
  maxLength: {
    message: 'Description must not exceed 5000 characters',
    value: 5000,
  },
});

const URL_RULES = {
  setValueAs: normalizeUrl,
  pattern: {
    message: 'Enter a full link, like https://example.com/me',
    value: URL_PATTERN,
  },
};

const YOUTUBE_CHANNEL_RULES = {
  setValueAs: normalizeUrl,
  pattern: {
    message: 'Enter a link to your YouTube channel, like https://youtube.com/@mychannel',
    value: YOUTUBE_CHANNEL_URL_PATTERN,
  },
};

export const VALIDATION_RULES = {
  REQUIRED: {
    required: REQUIRED_MESSAGE,
  },
  EMAIL: {
    required: REQUIRED_MESSAGE,
    maxLength: getMaxLength(200),
    pattern: {
      value: EMAIL_PATTERN,
      message: 'Email is not valid 😞',
    },
  },
  PASSWORD: {
    required: REQUIRED_MESSAGE,
    minLength: {
      message: 'Password must contain at least 8 characters',
      value: 8,
    },
    maxLength: getMaxLength(200),
    validate: (password: string, { password: passwordRepeat }: { password: string }) => {
      if (!/[A-Z]/.test(password)) {
        return 'Password must contain at least 1 capital letter';
      }

      if (!/[0-9]/.test(password)) {
        return 'Password must contain at least 1 digit character';
      }

      if (password !== passwordRepeat) {
        return 'Passwords should match';
      }

      return undefined;
    },
  },
  NUMBER: {
    required: REQUIRED_MESSAGE,
    min: { value: 1, message: 'Enter an amount of at least $1' },
    max: { value: 999999999, message: 'This amount is too high' },
  },
  RATE_PER_1000_VIEWS: {
    required: REQUIRED_MESSAGE,
    min: { value: 0.01, message: 'Enter an amount above $0' },
    max: { value: 1000, message: 'Enter the rate for 1,000 views, up to $1,000' },
  },
  CLIPS_PER_MONTH: {
    required: REQUIRED_MESSAGE,
    min: { value: 1, message: 'Enter at least 1 clip' },
    max: { value: 1000, message: 'Enter up to 1,000 clips' },
  },
  SHORT_TEXT: {
    required: REQUIRED_MESSAGE,
    maxLength: getMaxLength(200),
  },
  DESCRIPTION: {
    MIN_100: getDescriptionRulesByMinLength(100),
  },
  URL: {
    REQUIRED: { required: REQUIRED_MESSAGE, ...URL_RULES },
    OPTIONAL: URL_RULES,
  },
  YOUTUBE_CHANNEL: {
    REQUIRED: { required: REQUIRED_MESSAGE, ...YOUTUBE_CHANNEL_RULES },
    OPTIONAL: YOUTUBE_CHANNEL_RULES,
  },
  TWITTER_ACCOUNT_URL: {
    setValueAs: normalizeUrl,
    pattern: { value: TWITTER_ACCOUNT_URL_PATTERN, message: 'Enter a link to your X account, like https://x.com/me' },
  },
};
