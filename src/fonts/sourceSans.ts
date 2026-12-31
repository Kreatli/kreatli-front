import localFont from 'next/font/local';

// The files are kept in the project on purpose. Downloading them from Google during the build made builds fail at
// random, because Google sometimes answers in a format next/font can't read.
//
// Each alphabet is its own file, and the browser only downloads the ones a page needs. next/font reads these options
// before the code runs, so they can't be shared or built in a loop.

const sourceSansLatin = localFont({
  src: [
    { path: './source-sans-3/latin.woff2', weight: '400 700', style: 'normal' },
    { path: './source-sans-3/latin-italic.woff2', weight: '400 700', style: 'italic' },
  ],
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+00??, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
    },
  ],
  display: 'swap',
  adjustFontFallback: false,
});

const sourceSansLatinExt = localFont({
  src: [
    { path: './source-sans-3/latin-ext.woff2', weight: '400 700', style: 'normal' },
    { path: './source-sans-3/latin-ext-italic.woff2', weight: '400 700', style: 'italic' },
  ],
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF',
    },
  ],
  display: 'swap',
  adjustFontFallback: false,
  preload: false,
});

const sourceSansVietnamese = localFont({
  src: [
    { path: './source-sans-3/vietnamese.woff2', weight: '400 700', style: 'normal' },
    { path: './source-sans-3/vietnamese-italic.woff2', weight: '400 700', style: 'italic' },
  ],
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB',
    },
  ],
  display: 'swap',
  adjustFontFallback: false,
  preload: false,
});

const sourceSansGreek = localFont({
  src: [
    { path: './source-sans-3/greek.woff2', weight: '400 700', style: 'normal' },
    { path: './source-sans-3/greek-italic.woff2', weight: '400 700', style: 'italic' },
  ],
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0370-0377, U+037A-037F, U+0384-038A, U+038C, U+038E-03A1, U+03A3-03FF',
    },
  ],
  display: 'swap',
  adjustFontFallback: false,
  preload: false,
});

const sourceSansGreekExt = localFont({
  src: [
    { path: './source-sans-3/greek-ext.woff2', weight: '400 700', style: 'normal' },
    { path: './source-sans-3/greek-ext-italic.woff2', weight: '400 700', style: 'italic' },
  ],
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+1F??',
    },
  ],
  display: 'swap',
  adjustFontFallback: false,
  preload: false,
});

const sourceSansCyrillic = localFont({
  src: [
    { path: './source-sans-3/cyrillic.woff2', weight: '400 700', style: 'normal' },
    { path: './source-sans-3/cyrillic-italic.woff2', weight: '400 700', style: 'italic' },
  ],
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116',
    },
  ],
  display: 'swap',
  adjustFontFallback: false,
  preload: false,
});

const sourceSansCyrillicExt = localFont({
  src: [
    { path: './source-sans-3/cyrillic-ext.woff2', weight: '400 700', style: 'normal' },
    { path: './source-sans-3/cyrillic-ext-italic.woff2', weight: '400 700', style: 'italic' },
  ],
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0460-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F',
    },
  ],
  display: 'swap',
  adjustFontFallback: false,
  preload: false,
});

/** 'Source Sans 3 Fallback' is Arial resized to match, so text doesn't move when the font arrives. See globals.scss. */
export const SOURCE_SANS_FONT_FAMILY = [
  sourceSansLatin.style.fontFamily,
  sourceSansLatinExt.style.fontFamily,
  sourceSansVietnamese.style.fontFamily,
  sourceSansGreek.style.fontFamily,
  sourceSansGreekExt.style.fontFamily,
  sourceSansCyrillic.style.fontFamily,
  sourceSansCyrillicExt.style.fontFamily,
  "'Source Sans 3 Fallback'",
].join(', ');
