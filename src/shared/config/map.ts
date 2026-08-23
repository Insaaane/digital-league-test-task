export const MAP_CONFIG = {
  tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  fallbackCenter: [55.751244, 37.618423] as [number, number],
  fallbackZoom: 8,
  focusZoom: 12,
  fitPadding: [32, 32] as [number, number],
} as const
