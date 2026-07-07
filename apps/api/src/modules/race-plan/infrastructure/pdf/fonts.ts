import { Font } from "@react-pdf/renderer";

const FONTS_DIR = `${import.meta.dir}/fonts`;

// Bun caveat: the IBM Plex Mono TTFs served by the Google Fonts CSS API crash
// fontkit ("Out of bounds access"); the copies vendored here come from the
// google/fonts GitHub repo and render fine.
Font.register({
  family: "Archivo",
  fonts: [
    { src: `${FONTS_DIR}/Archivo-ExtraBold.ttf`, fontWeight: 800 },
    { src: `${FONTS_DIR}/Archivo-Black.ttf`, fontWeight: 900 },
  ],
});

Font.register({
  family: "IBM Plex Sans",
  fonts: [
    { src: `${FONTS_DIR}/IBMPlexSans-Regular.ttf`, fontWeight: 400 },
    { src: `${FONTS_DIR}/IBMPlexSans-SemiBold.ttf`, fontWeight: 600 },
    { src: `${FONTS_DIR}/IBMPlexSans-Bold.ttf`, fontWeight: 700 },
  ],
});

Font.register({
  family: "IBM Plex Mono",
  fonts: [
    { src: `${FONTS_DIR}/IBMPlexMono-Regular.ttf`, fontWeight: 400 },
    { src: `${FONTS_DIR}/IBMPlexMono-SemiBold.ttf`, fontWeight: 600 },
  ],
});

// Times and paces must never hyphenate mid-value.
Font.registerHyphenationCallback((word) => [word]);
