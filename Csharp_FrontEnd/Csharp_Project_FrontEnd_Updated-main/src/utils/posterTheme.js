// Backend-ku ma haysto sawiro/cover-art oo dhab ah anime-yada (mana rabno inaan
// isticmaalno sawiro dhab ah oo copyright leh). Halkan waxaan si otomaatig ah u
// dhisaynaa "poster" asal ah — gradient casri ah + calaamad (glyph) — oo ku
// salaysan magaca Anime-ga, si mid kasta uu u helo muuqaal gaar ah oo joogto ah.

const GRADIENTS = [
  ['#E63950', '#6366F1'], // crimson -> indigo
  ['#14B8A6', '#6366F1'], // teal -> indigo
  ['#F59E0B', '#E63950'], // amber -> crimson
  ['#6366F1', '#14B8A6'], // indigo -> teal
  ['#E63950', '#F59E0B'], // crimson -> amber
  ['#14B8A6', '#F59E0B'], // teal -> amber
  ['#8B5CF6', '#E63950'], // violet -> crimson
  ['#0EA5E9', '#6366F1'], // sky -> indigo
];

// Sawaxan (glyphs) oo asal ah — kaliya farshaxan geometri ah, midna kama socdo
// shaqo/muuqaal anime dhab ah.
const GLYPHS = [
  'M12 3v18M5 8l7-5 7 5M5 16l7 5 7-5', // filmstrip-like marks
  'M12 2l2.9 6.6L22 9.3l-5 4.9 1.2 7.1L12 17.8 5.8 21.3 7 14.2 2 9.3l7.1-.7L12 2Z', // star
  'M8 5v14l11-7-11-7Z', // play triangle
  'M4 12c2-4 6-6 8-6s6 2 8 6c-2 4-6 6-8 6s-6-2-8-6Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z', // eye / lens
  'M3 12h4l3-8 4 16 3-8h4', // pulse/energy line
  'M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8', // sparkle burst
];

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getPosterTheme(title = '') {
  const hash = hashString(title || 'anime');
  const [from, to] = GRADIENTS[hash % GRADIENTS.length];
  const glyph = GLYPHS[hash % GLYPHS.length];
  return {
    gradient: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
    glyph,
  };
}
