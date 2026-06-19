let counter = 0;

export function createId(prefix = 'node') {
  counter += 1;
  return `${prefix}-${counter.toString(36).padStart(3, '0')}`;
}

export function resetIds() {
  counter = 0;
}
