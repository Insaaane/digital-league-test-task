import type { Marker } from '../model/types'

const INVALID_DATA_MESSAGE = 'Исходные данные маркеров имеют неверный формат'
const DUPLICATE_ID_MESSAGE = 'В исходных данных обнаружены повторяющиеся id'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isValidCoordinates(latitude: number, longitude: number): boolean {
  return latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180
}

export function validateMarkers(raw: unknown): Marker[] {
  if (!isRecord(raw) || !Array.isArray(raw.markers)) {
    throw new Error(INVALID_DATA_MESSAGE)
  }

  const ids = new Set<number>()

  return raw.markers.map((entry) => {
    if (
      !isRecord(entry) ||
      !isFiniteNumber(entry.id) ||
      !isFiniteNumber(entry.latitude) ||
      !isFiniteNumber(entry.longitude) ||
      typeof entry.title !== 'string' ||
      entry.title.trim().length === 0 ||
      typeof entry.description !== 'string' ||
      !isValidCoordinates(entry.latitude, entry.longitude)
    ) {
      throw new Error(INVALID_DATA_MESSAGE)
    }

    if (ids.has(entry.id)) {
      throw new Error(DUPLICATE_ID_MESSAGE)
    }

    ids.add(entry.id)

    return {
      id: entry.id,
      title: entry.title.trim(),
      latitude: entry.latitude,
      longitude: entry.longitude,
      description: entry.description,
    }
  })
}
