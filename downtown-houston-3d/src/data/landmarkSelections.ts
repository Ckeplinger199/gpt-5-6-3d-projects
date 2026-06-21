
import type { CitySelection } from '../types'

export const landmarkSelections: Record<string, CitySelection> = {
  chase: {
    id: 'jpmorgan-chase-tower',
    type: 'landmark',
    name: 'JPMorgan Chase Tower',
    eyebrow: 'Skyline landmark',
    description:
      'The scene’s tallest vertical anchor uses a pale stone-and-glass shaft, stepped upper floors, mechanical crown and antenna details to define the western skyline.',
    facts: [
      { label: 'Scene height', value: '305 units' },
      { label: 'Character', value: 'Slender / stepped' },
      { label: 'District', value: 'Skyline Core' },
    ],
    tags: ['Office tower', 'Skyline anchor', 'Rooftop antenna'],
  },
  heritage: {
    id: 'heritage-plaza',
    type: 'landmark',
    name: 'Heritage Plaza',
    eyebrow: 'Signature crown',
    description:
      'A blue-green glass tower capped with an oversized copper-toned stepped pyramid, modeled to reproduce one of Houston’s most recognizable roof silhouettes.',
    facts: [
      { label: 'Scene height', value: '238 units' },
      { label: 'Crown', value: 'Stepped pyramid' },
      { label: 'Facade', value: 'Teal reflective glass' },
    ],
    tags: ['Glass tower', 'Copper crown', 'Landmark'],
  },
  main609: {
    id: '609-main',
    type: 'landmark',
    name: '609 Main',
    eyebrow: 'Contemporary office tower',
    description:
      'A crisp green-glass shaft with a faceted crown, luminous lobby and strongly expressed vertical fins sits directly on the Main Street transit spine.',
    facts: [
      { label: 'Scene height', value: '248 units' },
      { label: 'Transit access', value: 'Main Street' },
      { label: 'Facade', value: 'Green glass + fins' },
    ],
    tags: ['Main Street', 'Office tower', 'Faceted crown'],
  },
  wells: {
    id: 'wells-fargo-plaza',
    type: 'landmark',
    name: 'Wells Fargo Plaza',
    eyebrow: 'Bronze-glass tower',
    description:
      'A tall bronze-reflective mass with rounded corners and a darker mechanical crown adds warm contrast to the cooler blue-green skyline.',
    facts: [
      { label: 'Scene height', value: '270 units' },
      { label: 'Form', value: 'Rounded monolith' },
      { label: 'Ground level', value: 'Lobby + tunnel entry' },
    ],
    tags: ['Bronze glass', 'Tunnel access', 'Office tower'],
  },
  tcEnergy: {
    id: 'tc-energy-center',
    type: 'landmark',
    name: 'TC Energy Center',
    eyebrow: 'Postmodern skyline form',
    description:
      'A warm granite-toned tower with setbacks, a sculpted upper silhouette and layered mechanical floors creates a distinctly Houston postmodern profile.',
    facts: [
      { label: 'Scene height', value: '222 units' },
      { label: 'Form', value: 'Stepped / sculpted' },
      { label: 'District', value: 'Skyline Core' },
    ],
    tags: ['Postmodern', 'Granite', 'Mechanical crown'],
  },
  marketTower: {
    id: 'market-square-tower',
    type: 'landmark',
    name: 'Market Square Tower',
    eyebrow: 'Residential landmark',
    description:
      'A slim residential glass tower with balconies and a projecting rooftop pool deck marks the transition from the historic district to Buffalo Bayou.',
    facts: [
      { label: 'Scene height', value: '160 units' },
      { label: 'Use', value: 'Residential' },
      { label: 'Feature', value: 'Cantilevered pool deck' },
    ],
    tags: ['Residential', 'Balconies', 'Market Square'],
  },
  grb: {
    id: 'george-r-brown',
    type: 'landmark',
    name: 'George R. Brown Convention Center',
    eyebrow: 'Convention campus',
    description:
      'A long, low civic megastructure with red structural accents, glass concourses, loading zones and a pedestrian-facing Avenida frontage anchors the east side.',
    facts: [
      { label: 'Scene length', value: '250 units' },
      { label: 'Frontage', value: 'Avenida plaza' },
      { label: 'District', value: 'Convention' },
    ],
    tags: ['Convention center', 'Avenida', 'Public art'],
  },
  discovery: {
    id: 'discovery-green',
    type: 'district',
    name: 'Discovery Green',
    eyebrow: 'Downtown park',
    description:
      'Lawns, mature trees, promenades, a small lake, fountain, pavilion, public art and food-truck activity provide a green counterpoint to the convention campus.',
    facts: [
      { label: 'Scene program', value: 'Park + events' },
      { label: 'Water', value: 'Lake + fountain' },
      { label: 'Edge', value: 'Convention campus' },
    ],
    tags: ['Urban park', 'Lake', 'Events'],
  },
  toyota: {
    id: 'toyota-center',
    type: 'landmark',
    name: 'Toyota Center',
    eyebrow: 'Arena district',
    description:
      'A broad elliptical arena volume with a glazed entry atrium, event lighting, loading access and a connected parking structure anchors the southeast event district.',
    facts: [
      { label: 'Scene footprint', value: '110 × 90 units' },
      { label: 'Use', value: 'Arena / events' },
      { label: 'Access', value: 'Plaza + garage' },
    ],
    tags: ['Arena', 'Sports', 'Event lighting'],
  },
  daikin: {
    id: 'daikin-park',
    type: 'landmark',
    name: 'Daikin Park',
    eyebrow: 'Ballpark district',
    description:
      'A brick-and-steel ballpark miniature with an open field, roof trusses, scoreboard and rail-adjacent plaza creates a recognizable eastern skyline edge.',
    facts: [
      { label: 'Scene footprint', value: '150 × 112 units' },
      { label: 'Use', value: 'Baseball park' },
      { label: 'Character', value: 'Brick + steel truss' },
    ],
    tags: ['Ballpark', 'Brick', 'Retractable-roof language'],
  },
  wortham: {
    id: 'wortham-theater-center',
    type: 'landmark',
    name: 'Wortham Theater Center',
    eyebrow: 'Theater District',
    description:
      'A broad performance-hall composition with warm stone, monumental glazing and a luminous arrival plaza defines the district’s civic scale.',
    facts: [
      { label: 'Scene height', value: '47 units' },
      { label: 'Use', value: 'Performing arts' },
      { label: 'Mood', value: 'Warm evening glow' },
    ],
    tags: ['Theater', 'Plaza', 'Cultural district'],
  },
  cityHall: {
    id: 'houston-city-hall',
    type: 'landmark',
    name: 'Houston City Hall',
    eyebrow: 'Civic landmark',
    description:
      'A low limestone civic tower, formal forecourt and reflecting-water geometry create a quieter institutional edge west of the core.',
    facts: [
      { label: 'Scene height', value: '62 units' },
      { label: 'Use', value: 'Civic' },
      { label: 'Setting', value: 'Formal plaza' },
    ],
    tags: ['Civic', 'Stone', 'Plaza'],
  },
}
