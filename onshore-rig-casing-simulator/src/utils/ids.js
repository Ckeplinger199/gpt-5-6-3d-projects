export const jointId = (index) => `CSG-${String(index + 1).padStart(3, '0')}`;

export const timestamp = () => new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
}).format(new Date());
