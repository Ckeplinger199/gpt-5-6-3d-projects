import type { InteractionDefinition, ObjectType } from './types'

export const INTERACTIONS: Record<ObjectType, InteractionDefinition[]> = {
  bed: [
    { id: 'sleep', label: 'Sleep', description: 'Recover substantial Energy and lower Stress.', duration: 100, default: true },
    { id: 'nap', label: 'Take a Nap', description: 'A shorter Energy boost.', duration: 45 },
    { id: 'makeBed', label: 'Make Bed', description: 'Restore the tidy bed state.', duration: 8 },
  ],
  fridge: [
    { id: 'snack', label: 'Grab Snack', description: 'Fast Hunger relief with a small Fun boost.', duration: 12, default: true },
    { id: 'cookSimple', label: 'Cook Simple Meal', description: 'Make a fuller meal and improve Cooking.', duration: 32 },
  ],
  stove: [
    { id: 'cookMeal', label: 'Cook Meal', description: 'Prepare a satisfying meal and build Cooking skill.', duration: 36, default: true },
    { id: 'cleanCounter', label: 'Clean Counter', description: 'Clear kitchen grime and please neat roommates.', duration: 14 },
  ],
  counter: [
    { id: 'cookMeal', label: 'Prep Meal', description: 'Prepare a satisfying meal and build Cooking skill.', duration: 34, default: true },
    { id: 'cleanCounter', label: 'Clean Counter', description: 'Restore the counter’s clean state.', duration: 14 },
  ],
  sofa: [
    { id: 'sit', label: 'Sit', description: 'Gain Comfort and take a breath.', duration: 18, default: true },
    { id: 'relax', label: 'Sink In & Relax', description: 'Lower Stress and recover Comfort.', duration: 32 },
    { id: 'watchTv', label: 'Watch TV', description: 'Boost Fun and Comfort.', duration: 38 },
  ],
  tv: [
    { id: 'watchTv', label: 'Watch Show', description: 'Turn on the screen and build Fun.', duration: 38, default: true },
    { id: 'playGame', label: 'Play Game', description: 'A focused burst of Fun.', duration: 42 },
    { id: 'toggleTv', label: 'Toggle TV', description: 'Turn the screen on or off.', duration: 4 },
  ],
  desk: [
    { id: 'workGig', label: 'Work Remote Gig', description: 'Earn money; Coding and Focus affect the payout.', duration: 64, default: true },
    { id: 'browseWeb', label: 'Browse the Web', description: 'Trade some Focus for Fun.', duration: 26 },
    { id: 'practiceCoding', label: 'Practice Coding', description: 'Improve Coding skill without a payout.', duration: 48 },
    { id: 'payBills', label: 'Pay Bills', description: 'Pay the current household bill.', duration: 12 },
  ],
  shower: [
    { id: 'shower', label: 'Take Shower', description: 'Restore Hygiene and lower Stress.', duration: 28, default: true },
  ],
  sink: [
    { id: 'washHands', label: 'Wash Hands', description: 'A quick Hygiene boost.', duration: 8, default: true },
    { id: 'brushTeeth', label: 'Brush Teeth', description: 'Improve Hygiene and Comfort.', duration: 12 },
  ],
  toilet: [
    { id: 'useToilet', label: 'Use Toilet', description: 'Restore physical Comfort.', duration: 12, default: true },
  ],
  bookshelf: [
    { id: 'readBook', label: 'Read Book', description: 'Build Focus, Creativity, and calm.', duration: 36, default: true },
    { id: 'studySkill', label: 'Study a Skill', description: 'Improve the character’s lowest skill.', duration: 52 },
  ],
  plant: [
    { id: 'waterPlant', label: 'Water Plant', description: 'Restore plant health and earn quiet satisfaction.', duration: 12, default: true },
    { id: 'talkPlant', label: 'Talk to Plant', description: 'A tiny Social and Fun boost. The plant remains discreet.', duration: 16 },
  ],
  speaker: [
    { id: 'playMusic', label: 'Play Music', description: 'Turn on music and improve the room vibe.', duration: 5, default: true },
    { id: 'dance', label: 'Dance', description: 'Gain Fun, Social, and a little Creativity.', duration: 34 },
    { id: 'stopMusic', label: 'Turn Off Music', description: 'Return the speaker to idle.', duration: 4 },
  ],
  lamp: [
    { id: 'toggleLamp', label: 'Toggle Lamp', description: 'Turn the lamp on or off.', duration: 3, default: true },
    { id: 'changeWarmth', label: 'Change Warmth', description: 'Cycle the lamp’s ambience.', duration: 7 },
  ],
  coffeeTable: [
    { id: 'sit', label: 'Linger Nearby', description: 'Pause in the living room.', duration: 14, default: true },
  ],
  rug: [
    { id: 'admireDecor', label: 'Admire Decor', description: 'Take in the room and gain a little Comfort.', duration: 10, default: true },
  ],
  chair: [
    { id: 'sit', label: 'Sit', description: 'Gain Comfort and take a breath.', duration: 18, default: true },
    { id: 'readBook', label: 'Read Quietly', description: 'Build Focus and lower Stress.', duration: 34 },
  ],
  sideTable: [
    { id: 'admireDecor', label: 'Admire Design', description: 'A tiny Comfort and Creativity boost.', duration: 9, default: true },
  ],
  displayStand: [
    { id: 'admireDecor', label: 'Admire Display', description: 'Take in the glow and gain Comfort.', duration: 10, default: true },
  ],
  erig: [
    { id: 'inspectRig', label: 'Inspect E-Rig', description: 'Check battery, cleanliness, LED, and condition.', duration: 10, default: true },
    { id: 'chargeRig', label: 'Charge E-Rig', description: 'Set the CloudDock Peak on its charging dock.', duration: 8 },
    { id: 'cleanRig', label: 'Clean Glass', description: 'Refresh the fictional device without real-world instructions.', duration: 18 },
    { id: 'customizeLed', label: 'Customize LED', description: 'Select a new light-ring color.', duration: 12 },
    { id: 'soloSession', label: 'Solo Session', description: 'A stylized, non-instructional adult relaxation interaction.', duration: 30 },
    { id: 'groupSession', label: 'Group Session', description: 'Invite available adult roommates; each reacts independently.', duration: 34 },
    { id: 'toggleDisplay', label: 'Toggle Display Mode', description: 'Pulse the LED for ambience without changing High.', duration: 5 },
    { id: 'moveRig', label: 'Put Away / Move', description: 'Cycle between accessible display locations.', duration: 9 },
  ],
}

export const getDefaultInteraction = (type: ObjectType) =>
  INTERACTIONS[type].find((interaction) => interaction.default) ?? INTERACTIONS[type][0]
