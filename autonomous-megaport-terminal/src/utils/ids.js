import { seededRandom } from './math.js';

const shippingPrefixes = ['MSKU', 'MAEU', 'CMAU', 'HLCU', 'OOLU', 'TGHU', 'TCNU', 'SEGU'];
const origins = ['Busan', 'Rotterdam', 'Singapore', 'Long Beach', 'Shanghai', 'Jebel Ali', 'Santos', 'Hamburg'];
const destinations = ['Vessel A / Asia', 'Vessel A / EU', 'Rail North', 'Rail Central', 'Coastal Feeder'];
const colors = [0xd44b42, 0x256a9d, 0x2f775b, 0xd89b36, 0x764b8e, 0x65808d, 0xb85c38, 0x2d8b8b];

export class IdFactory {
  constructor(seed = 90210) {
    this.random = seededRandom(seed);
    this.sequence = 420000;
  }

  nextContainerData(overrides = {}) {
    const prefix = shippingPrefixes[Math.floor(this.random() * shippingPrefixes.length)];
    this.sequence += 1 + Math.floor(this.random() * 19);
    const id = `${prefix}-${String(this.sequence).padStart(6, '0')}`;
    const type = this.random() > 0.82 ? '40HC-REEFER' : this.random() > 0.86 ? '20GP' : '40HC';
    const weight = Math.round((8.2 + this.random() * 21.8) * 10) / 10;
    const priorityRoll = this.random();
    const priority = priorityRoll > 0.88 ? 'EXPEDITE' : priorityRoll > 0.62 ? 'HIGH' : 'STANDARD';
    return {
      id,
      type,
      color: colors[Math.floor(this.random() * colors.length)],
      weight,
      origin: origins[Math.floor(this.random() * origins.length)],
      destination: destinations[Math.floor(this.random() * destinations.length)],
      priority,
      status: 'ARRIVING',
      ...overrides,
    };
  }
}
