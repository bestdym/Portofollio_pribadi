/** Gambar piksel ditulis sebagai baris huruf. Titik berarti kosong. */
export const PIXEL_COLORS: Record<string, string> = {
  K: '#14181F',
  W: '#FFFFFF',
  G: '#C9D1DC',
  B: '#2B59FF',
  D: '#1A3BC2',
  Y: '#FFC42E',
  O: '#E89A00',
};

export const ICONS = {
  bit: [
    '......YY......',
    '......DD......',
    '.BBBBBBBBBBBB.',
    'BBBBBBBBBBBBBB',
    'BBKKKKKKKKKKBB',
    'BBKKWWKKWWKKBB',
    'BBKKWWKKWWKKBB',
    'BBKKKKKKKKKKBB',
    'BBBBBBBBBBBBBB',
    '.DDDDDDDDDDDD.',
  ],
  trophy: [
    '..YYYYYYY..',
    'YYYWYYYYOYY',
    'Y.YWYYYYO.Y',
    'YYYWYYYYOYY',
    '..YYYYYOO..',
    '...YYYOO...',
    '.....Y.....',
    '....YYO....',
    '...KKKKK...',
  ],
  mail: [
    'KKKKKKKKKKKKK',
    'KKWWWWWWWWWKK',
    'KWKWWWWWWWKWK',
    'KWWKWWWWWKWWK',
    'KWWWKWYWKWWWK',
    'KWWWWKKKWWWWK',
    'KWWWWWWWWWWWK',
    'KWWWWWWWWWWWK',
    'KKKKKKKKKKKKK',
  ],
} satisfies Record<string, string[]>;

export type IconName = keyof typeof ICONS;
