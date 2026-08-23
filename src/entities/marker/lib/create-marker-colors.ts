import type { ColoredMarker, Marker } from '../model/types'

const GOLDEN_ANGLE = 137.508
const SATURATIONS = [72, 82, 66] as const
const LIGHTNESSES = [42, 50, 46] as const

function colorForIndex(index: number): string {
  const hue = Math.round((index * GOLDEN_ANGLE) % 360)
  const saturation = SATURATIONS[index % SATURATIONS.length]!
  const lightness = LIGHTNESSES[Math.floor(index / SATURATIONS.length) % LIGHTNESSES.length]!

  return `hsl(${hue} ${saturation}% ${lightness}%)`
}

export function createColoredMarkers(markers: readonly Marker[]): ColoredMarker[] {
  const colorsByTitle = new Map<string, string>()

  return markers.map((marker) => {
    let color = colorsByTitle.get(marker.title)

    if (color === undefined) {
      color = colorForIndex(colorsByTitle.size)
      colorsByTitle.set(marker.title, color)
    }

    return { ...marker, color }
  })
}
