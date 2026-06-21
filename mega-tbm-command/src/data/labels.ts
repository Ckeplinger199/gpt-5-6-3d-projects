import type { FaultType, OverlayKey, SubsystemKey } from '../types/simulator';

export const FAULT_LABELS: Record<FaultType, string> = {
  'water-ingress': 'Water ingress',
  'conveyor-jam': 'Conveyor jam',
  'torque-spike': 'Cutterhead torque spike',
  'disc-cutter-wear': 'Disc cutter wear',
  'alignment-drift': 'Alignment drift',
  'ground-pressure-surge': 'Ground pressure surge',
  'pump-failure': 'Pump failure',
  'ventilation-alarm': 'Ventilation alarm',
};

export const OVERLAY_LABELS: Record<OverlayKey, string> = {
  groundPressure: 'Ground pressure field',
  waterIngress: 'Water ingress zones',
  cutterWear: 'Cutter wear heatmap',
  torqueLoad: 'Torque load',
  thrustVectors: 'Thrust jack vectors',
  materialFlow: 'Conveyor material flow',
  ringProgress: 'Ring build progress',
  alignment: 'Alignment / target path',
  ventilation: 'Ventilation airflow',
  evacuation: 'Evacuation route',
  labels: 'Component labels',
};

export const SUBSYSTEM_DETAILS: Record<
  SubsystemKey,
  { label: string; description: string; nominal: string[] }
> = {
  cutterhead: {
    label: 'Cutterhead',
    description: 'Rotating excavation wheel with disc cutters, drag bits, scrapers, and muck openings.',
    nominal: ['Diameter 11.8 m', 'Variable-speed electric drive', '40 replaceable cutter tools'],
  },
  'main-bearing': {
    label: 'Main bearing & drive',
    description: 'Transfers high cutterhead torque into the shield while carrying axial and radial load.',
    nominal: ['Triple-row roller bearing', 'Distributed drive motors', 'Continuous lubrication circuit'],
  },
  'face-chamber': {
    label: 'Excavation chamber',
    description: 'Maintains earth pressure at the tunnel face and meters conditioned spoil into extraction.',
    nominal: ['Pressure-balanced chamber', 'Foam/polymer conditioning', 'Multi-point pressure sensing'],
  },
  shield: {
    label: 'Shield skin',
    description: 'Structural cylindrical envelope that supports the excavation and houses the forward systems.',
    nominal: ['Articulated steel shield', 'Tail seal brushes', 'Cutaway inspection access'],
  },
  'thrust-jacks': {
    label: 'Hydraulic thrust jacks',
    description: 'Push the machine forward by reacting against the latest completed lining ring.',
    nominal: ['12 simulated cylinders', 'Independent force balancing', 'Steering via differential thrust'],
  },
  'segment-erector': {
    label: 'Segment erector',
    description: 'Picks, rotates, and places precast lining segments while excavation is paused.',
    nominal: ['360° rotating ring', 'Radial telescopic arm', 'Eight-piece ring sequence'],
  },
  'screw-conveyor': {
    label: 'Screw conveyor',
    description: 'Extracts pressure-controlled spoil from the face chamber into the rear transfer hopper.',
    nominal: ['Variable-speed auger', 'Pressure drop control', 'Jam detection by current/load'],
  },
  'belt-conveyor': {
    label: 'Muck belt conveyor',
    description: 'Carries conditioned spoil through the service gantries toward the tunnel logistics system.',
    nominal: ['Continuous belt', 'Transfer rollers and scrapers', 'Load-linked speed control'],
  },
  gantries: {
    label: 'Rear service gantries',
    description: 'Mobile platforms carrying pumps, switchgear, grout plant, ventilation, and logistics equipment.',
    nominal: ['Four service decks', 'Catwalks and handrails', 'Rail-mounted support bogies'],
  },
  ventilation: {
    label: 'Ventilation system',
    description: 'Supplies fresh air to occupied work zones and prioritizes refuge airflow in rescue mode.',
    nominal: ['Overhead flexible duct', 'Airflow monitoring', 'Emergency priority damper'],
  },
  'rescue-chamber': {
    label: 'Rescue chamber',
    description: 'Protected refuge module with independent air, communications, and emergency supplies.',
    nominal: ['Positive-pressure refuge', 'Emergency beacon', 'Marked evacuation path'],
  },
  'survey-system': {
    label: 'Survey and guidance',
    description: 'Laser target and alignment model guide the shield along the designed tunnel axis.',
    nominal: ['Blue alignment laser', 'Target prism station', 'Differential jack steering input'],
  },
};
