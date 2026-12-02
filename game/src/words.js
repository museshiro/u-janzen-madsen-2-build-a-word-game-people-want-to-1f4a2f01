// words.js — the game's own word list and ransom phrases.
// Every word and every clue was written for this game: common English words
// of 5–9 letters with 2–4 missing vowels each, and one-line clues written
// from scratch. Nothing here comes from a dictionary, a wordlist site, or
// another game. Ransom phrases are original sentences, not known sayings.

// WORDS: { w, clue } — w is uppercase; clue is the one-line hint shown
// under the skeleton while the player restores the word.
const WORDS = [
  { w: 'GARDEN', clue: 'A fenced patch where flowers and carrots grow.' },
  { w: 'PLANET', clue: 'Earth is one of these, circling a star.' },
  { w: 'BRIDGE', clue: 'It spans a river so feet and wheels can cross.' },
  { w: 'CANDLE', clue: 'Wax, a wick, and a small flame for dark rooms.' },
  { w: 'WINTER', clue: 'The coldest season, when snow may fall.' },
  { w: 'MARKET', clue: 'Stalls and sellers where shoppers haggle.' },
  { w: 'ISLAND', clue: 'Land with water on every side.' },
  { w: 'LETTER', clue: 'Paper words sealed inside an envelope.' },
  { w: 'CAMERA', clue: 'It keeps a moment safe as a photograph.' },
  { w: 'DOCTOR', clue: 'The person you visit when you feel unwell.' },
  { w: 'SCHOOL', clue: 'Children go here to learn reading and sums.' },
  { w: 'ROCKET', clue: 'It blasts off toward the sky and beyond.' },
  { w: 'PUZZLE', clue: 'Pieces that only fit together one way.' },
  { w: 'GUITAR', clue: 'Six strings you strum to make a song.' },
  { w: 'TURTLE', clue: 'A slow walker carrying its home on its back.' },
  { w: 'MONKEY', clue: 'A tree-swinging animal with a very long tail.' },
  { w: 'BASKET', clue: 'A woven container for bread or picnic food.' },
  { w: 'WINDOW', clue: 'Glass in a wall that lets the daylight in.' },
  { w: 'KITTEN', clue: 'A baby cat, small and full of mischief.' },
  { w: 'DRAGON', clue: 'A fire-breathing beast out of old tales.' },
  { w: 'SPIDER', clue: 'Eight legs and a web in the corner.' },
  { w: 'COFFEE', clue: 'A hot dark drink that wakes sleepy mornings.' },
  { w: 'ORANGE', clue: 'A round citrus fruit, the colour of sunset.' },
  { w: 'PURPLE', clue: 'The colour you get by mixing red and blue.' },
  { w: 'JACKET', clue: 'You wear it over a shirt on cold days.' },
  { w: 'BANANA', clue: 'A curved yellow fruit that monkeys love.' },
  { w: 'POCKET', clue: 'A small pouch sewn into your trousers.' },
  { w: 'RAINBOW', clue: 'Colours arched across the sky after rain.' },
  { w: 'TICKET', clue: 'A small paper that lets you board or enter.' },
  { w: 'WIZARD', clue: 'A cloak, a wand, and a pocket full of spells.' },
  { w: 'FARMER', clue: 'They plant the fields and milk the cows.' },
  { w: 'SNOWMAN', clue: 'Built from snowballs, with a carrot nose.' },
  { w: 'LANTERN', clue: 'A little lamp you carry through the dark.' },
  { w: 'PILLOW', clue: 'Soft and square, it holds your head at night.' },
  { w: 'MIRROR', clue: 'It shows your own face straight back to you.' },
  { w: 'CASTLE', clue: 'A stone stronghold with towers and a moat.' },
  { w: 'FOREST', clue: 'Many trees standing close together.' },
  { w: 'OCEAN', clue: 'The great salty water covering most of Earth.' },
  { w: 'DESERT', clue: 'A dry land of sand and very little rain.' },
  { w: 'BOTTLE', clue: 'Glass that holds water or juice.' },
  { w: 'RABBIT', clue: 'A hopping animal with very long ears.' },
  { w: 'CHEESE', clue: 'Made from milk, and often full of holes.' },
  { w: 'TRAVEL', clue: 'Going somewhere far, by road or by air.' },
  { w: 'SILVER', clue: 'A shiny grey metal, second only to gold.' },
  { w: 'COPPER', clue: 'A reddish metal used in wires and coins.' },
  { w: 'HONEY', clue: 'Sweet and golden, made by busy bees.' },
  { w: 'MEADOW', clue: 'A grassy field full of wild flowers.' },
  { w: 'SADDLE', clue: 'The seat you sit on when riding a horse.' },
  { w: 'ENGINE', clue: 'It powers a car and makes it go.' },
  { w: 'BUTTON', clue: 'A small disc that fastens your shirt.' },
];

// RANSOMS: whole phrases the thief holds for ransom on every 4th round.
// The player restores every vowel in the phrase at once, against a longer
// clock, for the big points. Each has its own clue.
const RANSOMS = [
  { phrase: 'CATCH THE VOWEL THIEF', clue: "The detective's order at the end of every case." },
  { phrase: 'THE VOWELS ARE MISSING', clue: 'What the evidence board says in big red letters.' },
  { phrase: 'NO VOWEL LEFT BEHIND', clue: "The detective's promise to every stolen letter." },
  { phrase: 'EVERY WORD NEEDS VOWELS', clue: 'The first rule pinned to the case board.' },
  { phrase: 'THE THIEF STRIKES TONIGHT', clue: 'A warning found taped to the lamppost.' },
  { phrase: 'SILENCE OF THE VOWELS', clue: 'What the empty alphabet sounds like.' },
];

// countMissingVowels — how many blanks a word or phrase turns into.
// Only A E I O U count: Y stays visible, because in this game Y is the
// inside man, not a stolen vowel.
function countMissingVowels(text) {
  let n = 0;
  for (const ch of text) {
    if (CONFIG.vowels.includes(ch)) n += 1;
  }
  return n;
}
