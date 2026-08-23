import type { ColoredMarker, MarkerConnection } from '../model/types'

export function buildConnections(markers: readonly ColoredMarker[]): MarkerConnection[] {
  const groupsByTitle = new Map<string, ColoredMarker[]>()

  for (const marker of markers) {
    const group = groupsByTitle.get(marker.title)

    if (group === undefined) {
      groupsByTitle.set(marker.title, [marker])
    } else {
      group.push(marker)
    }
  }

  const connections: MarkerConnection[] = []

  for (const group of groupsByTitle.values()) {
    if (group.length < 2) continue

    const sortedGroup = [...group].sort((left, right) => left.id - right.id)
    const firstMarker = sortedGroup[0]

    if (firstMarker === undefined) continue

    connections.push({
      title: firstMarker.title,
      color: firstMarker.color,
      markerIds: sortedGroup.map((marker) => marker.id),
      points: sortedGroup.map((marker) => [marker.latitude, marker.longitude]),
    })
  }

  return connections
}
