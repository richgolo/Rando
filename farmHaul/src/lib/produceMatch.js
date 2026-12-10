// Which photo fits a load. Farmers type the produce name freely ("Pineapples",
// "garden egg", "kontomire", "guinea corn"), so match on keywords, plurals,
// common misspellings and Ghanaian names. ORDER MATTERS: the first match wins,
// so names that contain another crop's name come first ("sweet potato" before
// "potato", "cocoyam" before "yam", "guinea corn" before "corn", "soya beans"
// before "beans", "watermelon" before "melon").
// Each key has a photo in src/assets/produce-<key>.jpg.
export const PRODUCE_RULES = [
  ['sweetpotato', /sweet\s*pota/],
  ['kontomire', /kontom[iy]re|cocoyam\s*leaves|taro\s*leaves/],
  ['cocoyam', /cocoyam|\btaro\b|mankani/],
  ['millet', /millet|sorghum|guinea\s*corn|\bmaiwa\b/],
  ['soybeans', /\bsoy/],
  ['watermelon', /water\s*melon/],
  ['gardenegg', /garden\s*eggs?|egg\s*plants?|aubergine|nyadowa|ntrowa/],
  ['groundnuts', /ground\s*nuts?|pea\s*nuts?|nkatie|nkate/],
  ['coconut', /coco\s*nuts?|\bkube\b/],
  ['cocoa', /cocoa|cacao/],
  ['pineapple', /pine\s*apple|\bananas?\b|abrobe/],
  ['plantain', /plantain|plaintain|\bapem\b|apentu/],
  ['banana', /banana|kwadu/],
  ['cassava', /cassava|bankye|\bgari\b/],
  ['yam', /\byams?\b|\bbayere\b/],
  ['maize', /maize|\bcorn\b|aburo/],
  ['tomatoes', /tomato/],
  ['onions', /onion|shallot/],
  ['pepper', /pepper|chil+[iey]|scotch\s*bonnet|kpakpo|shito/],
  ['okra', /okr[ao]|lady'?s?\s*fingers?|nkruma/],
  ['oranges', /orange|tangerine|citrus/],
  ['mango', /mango/],
  ['ginger', /ginger/],
  ['avocado', /avocado|avacado|\bpears?\b/],
  ['pawpaw', /paw\s*paw|papaya/],
  ['cabbage', /cabbage/],
  ['carrots', /carrot/],
  ['rice', /\brice\b|paddy/],
  ['beans', /\bbeans?\b|cow\s*peas?|black.?eyed/],
  ['cucumber', /cucumber/],
  ['lettuce', /lettuce|spinach|\bgreens\b|salad/],
]

// The photo key for a produce name, or 'mixed' if we have no photo for it.
export function produceKey(name = '') {
  const n = String(name).toLowerCase()
  return PRODUCE_RULES.find(([, re]) => re.test(n))?.[0] ?? 'mixed'
}
