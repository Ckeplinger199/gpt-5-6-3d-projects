
import type { CitySelection } from '../../types'

const localSelection = (
  id: string,
  name: string,
  eyebrow: string,
  description: string,
  facts: CitySelection['facts'],
  tags: string[],
): CitySelection => ({ id, name, eyebrow, description, facts, tags, type: 'landmark' })

export const jonesSelection = localSelection(
  'jones-hall',
  'Jones Hall',
  'Theater District',
  'A compact modernist performance hall with rhythmic stone fins, a recessed glass lobby and a warm-lit arrival court.',
  [
    { label: 'Scene height', value: '38 units' },
    { label: 'Use', value: 'Performing arts' },
    { label: 'District', value: 'Theater' },
  ],
  ['Performance hall', 'Stone fins', 'Plaza'],
)

export const hobbySelection = localSelection(
  'hobby-center',
  'Hobby Center',
  'Theater District',
  'A glass-fronted performing arts complex with a tall lobby volume, layered fly-tower forms and a landscaped drop-off court.',
  [
    { label: 'Scene height', value: '58 units' },
    { label: 'Use', value: 'Theater' },
    { label: 'Facade', value: 'Glass + warm stone' },
  ],
  ['Theater', 'Glass lobby', 'Drop-off'],
)

export const marriottSelection = localSelection(
  'marriott-marquis',
  'Marriott Marquis Houston',
  'Convention District hotel',
  'A rounded glass hotel tower with a luminous podium, roof deck and a stylized cyan pool element overlooking Discovery Green.',
  [
    { label: 'Scene height', value: '142 units' },
    { label: 'Use', value: 'Hotel' },
    { label: 'Feature', value: 'Roof leisure deck' },
  ],
  ['Hotel', 'Pool deck', 'Convention campus'],
)

export const postSelection = localSelection(
  'post-houston',
  'POST Houston',
  'Bayou edge landmark',
  'A broad adaptive-reuse block with sawtooth roof forms, roof garden terraces and a strong industrial relationship to the bayou edge.',
  [
    { label: 'Scene height', value: '32 units' },
    { label: 'Use', value: 'Mixed-use / cultural' },
    { label: 'Character', value: 'Industrial reuse' },
  ],
  ['Adaptive reuse', 'Roof garden', 'Bayou edge'],
)
