
import type { CitySelection, DistrictId } from '../types'

export interface DistrictDefinition {
  id: DistrictId
  name: string
  center: [number, number]
  size: [number, number]
  color: string
  selection: CitySelection
}

const districtSelection = (
  id: string,
  name: string,
  eyebrow: string,
  description: string,
  tags: string[],
  facts: CitySelection['facts'],
): CitySelection => ({
  id,
  type: 'district',
  name,
  eyebrow,
  description,
  facts,
  tags,
})

export const districts: DistrictDefinition[] = [
  {
    id: 'skyline-core',
    name: 'Skyline Core',
    center: [-95, 20],
    size: [285, 270],
    color: '#53b9d9',
    selection: districtSelection(
      'district-skyline',
      'Skyline Core',
      'Central business district',
      'A compressed forest of reflective office towers, podium lobbies, plazas, tunnel entrances and elevated skybridges forms the visual heart of the model.',
      ['Office towers', 'Skybridges', 'Tunnel network'],
      [
        { label: 'Mood', value: 'Polished / vertical' },
        { label: 'Peak activity', value: 'Weekday commute' },
        { label: 'Scene density', value: 'Very high' },
      ],
    ),
  },
  {
    id: 'theater',
    name: 'Theater District',
    center: [-255, -150],
    size: [185, 195],
    color: '#d8896b',
    selection: districtSelection(
      'district-theater',
      'Theater District',
      'Performing arts quarter',
      'Low, sculptural performance halls and evening plazas sit against the taller western skyline, with warm architectural lighting and pedestrian-heavy blocks.',
      ['Performance halls', 'Plazas', 'Evening activity'],
      [
        { label: 'Mood', value: 'Cultural / illuminated' },
        { label: 'Street character', value: 'Plazas and drop-offs' },
        { label: 'Camera tip', value: 'Street mode at dusk' },
      ],
    ),
  },
  {
    id: 'market-square',
    name: 'Historic Market Square',
    center: [-155, -235],
    size: [215, 130],
    color: '#7cc47b',
    selection: districtSelection(
      'district-market',
      'Historic Market Square',
      'Northern mixed-use quarter',
      'A smaller-grain mix of historic masonry, restaurants, residential towers and a compact urban park transitions toward Buffalo Bayou.',
      ['Historic fabric', 'Dining', 'Residential'],
      [
        { label: 'Mood', value: 'Lively / intimate' },
        { label: 'Building mix', value: 'Brick + residential glass' },
        { label: 'North edge', value: 'Buffalo Bayou' },
      ],
    ),
  },
  {
    id: 'convention',
    name: 'Convention District',
    center: [252, 25],
    size: [175, 275],
    color: '#e7b45d',
    selection: districtSelection(
      'district-convention',
      'Convention District',
      'Avenida Houston campus',
      'A broad pedestrian campus links the long convention center frontage, hotels, plazas, public art, garages and Discovery Green.',
      ['Convention center', 'Hotels', 'Avenida plaza'],
      [
        { label: 'Mood', value: 'Civic / event-driven' },
        { label: 'Open space', value: 'Large plazas' },
        { label: 'Transit', value: 'Rail and shuttle links' },
      ],
    ),
  },
  {
    id: 'discovery-green',
    name: 'Discovery Green',
    center: [150, 42],
    size: [116, 150],
    color: '#51b777',
    selection: districtSelection(
      'district-discovery-green',
      'Discovery Green',
      'Downtown park',
      'A lawn-and-water urban oasis with shaded walks, a small lake, fountain, pavilion, food trucks and event activity beside the convention center.',
      ['Lawns', 'Lake', 'Public events'],
      [
        { label: 'Scene role', value: 'Green anchor' },
        { label: 'Pedestrian level', value: 'High' },
        { label: 'Best view', value: 'Low drone orbit' },
      ],
    ),
  },
  {
    id: 'sports',
    name: 'Sports & Arena District',
    center: [220, 192],
    size: [245, 190],
    color: '#d95f62',
    selection: districtSelection(
      'district-sports',
      'Sports & Arena District',
      'Stadium and event blocks',
      'Arena, ballpark, structured parking, service streets and crowd plazas create a more open, event-scaled southeastern edge.',
      ['Arena', 'Ballpark', 'Event traffic'],
      [
        { label: 'Mood', value: 'Event-night energy' },
        { label: 'Traffic profile', value: 'Surge-based' },
        { label: 'Street scale', value: 'Wide / service-oriented' },
      ],
    ),
  },
  {
    id: 'main-street',
    name: 'Main Street Corridor',
    center: [-30, 10],
    size: [58, 620],
    color: '#ef5968',
    selection: districtSelection(
      'district-main-street',
      'Main Street Corridor',
      'Light rail spine',
      'The north–south transit spine combines embedded rail, stations, storefronts, shade trees, crosswalks and a more pedestrian-scaled public realm.',
      ['METRORail', 'Storefronts', 'Promenade'],
      [
        { label: 'Primary movement', value: 'Light rail + walking' },
        { label: 'Camera tip', value: 'Transit follow' },
        { label: 'Street treatment', value: 'Transit priority' },
      ],
    ),
  },
  {
    id: 'bayou',
    name: 'Buffalo Bayou Edge',
    center: [0, -360],
    size: [790, 100],
    color: '#4ca9a8',
    selection: districtSelection(
      'district-bayou',
      'Buffalo Bayou Edge',
      'Northern waterfront',
      'A winding water ribbon, green banks, trails, bridge crossings and a small moving work boat form the softer northern boundary of downtown.',
      ['Waterfront', 'Trails', 'Bridges'],
      [
        { label: 'Mood', value: 'Green / atmospheric' },
        { label: 'Movement', value: 'Trails and small craft' },
        { label: 'Best light', value: 'Golden hour' },
      ],
    ),
  },
  {
    id: 'south-downtown',
    name: 'South Downtown',
    center: [-60, 220],
    size: [350, 185],
    color: '#8d85c8',
    selection: districtSelection(
      'district-south',
      'South Downtown',
      'Mixed-use transition',
      'Mid-rise offices, garages, hotels, construction sites and service uses transition from the tower core toward the arena district.',
      ['Mid-rise', 'Garages', 'Construction'],
      [
        { label: 'Mood', value: 'Transitional / active' },
        { label: 'Building scale', value: 'Mid-rise' },
        { label: 'Scene detail', value: 'Service and construction' },
      ],
    ),
  },
]
