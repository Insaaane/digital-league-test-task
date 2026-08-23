export interface Marker {
  id: number
  title: string
  latitude: number
  longitude: number
  description: string
}

export interface ColoredMarker extends Marker {
  color: string
}

export interface MarkerConnection {
  title: string
  color: string
  markerIds: number[]
  points: Array<[number, number]>
}
