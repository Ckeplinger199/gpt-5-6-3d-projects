let lotSequence = 104;
let waferSequence = 1;

export function generateLotId() {
  return `L26-${String(lotSequence++).padStart(3, '0')}`;
}

export function generateWaferId(lotId, slot = waferSequence++) {
  return `${lotId}-W${String(slot).padStart(2, '0')}`;
}

export function resetIds() {
  lotSequence = 104;
  waferSequence = 1;
}
