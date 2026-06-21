export function formatNumber(value: number, digits = 1): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatSimClock(totalSeconds: number): string {
  const seconds = Math.floor(totalSeconds % 60);
  const minutes = Math.floor((totalSeconds / 60) % 60);
  const hours = Math.floor(totalSeconds / 3600);
  return [hours, minutes, seconds].map((item) => item.toString().padStart(2, '0')).join(':');
}

export function formatChainage(metres: number): string {
  const kilometres = Math.floor(metres / 1000);
  const remainder = metres - kilometres * 1000;
  return `CH ${kilometres}+${remainder.toFixed(2).padStart(6, '0')}`;
}
