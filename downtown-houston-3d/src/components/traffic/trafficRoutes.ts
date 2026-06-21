
import * as THREE from 'three'

const route = (points: Array<[number, number]>, laneY = 1.65) =>
  points.map(([x, z]) => new THREE.Vector3(x, laneY, z))

export const routes: THREE.Vector3[][] = [
  route([
    [-326, -296],
    [326, -296],
    [326, 296],
    [-326, 296],
  ]),
  route([
    [-266, -236],
    [206, -236],
    [206, 236],
    [-266, 236],
  ]),
  route([
    [-206, -176],
    [266, -176],
    [266, 176],
    [-206, 176],
  ]),
  route([
    [-146, -116],
    [146, -116],
    [146, 116],
    [-146, 116],
  ]),
  route([
    [-86, -296],
    [-86, 296],
    [-274, 296],
    [-274, -296],
  ]),
  route([
    [34, -296],
    [34, 296],
    [214, 296],
    [214, -296],
  ]),
  route([
    [94, -236],
    [326, -236],
    [326, 116],
    [94, 116],
  ]),
  route([
    [-326, -116],
    [-326, 176],
    [-146, 176],
    [-146, -116],
  ]),
]

export const busRoutes = [routes[0], routes[1], routes[5], routes[6]]
export const serviceRoutes = [routes[0], routes[2], routes[6], routes[7]]
export const carDimensions = [3.15, 1.35, 6.1] as const
export const busDimensions = [3.35, 3.25, 9.8] as const
export const serviceDimensions = [3.2, 2.25, 7.2] as const
export const carSpeed = [0.75, 1.3] as const
export const busSpeed = [0.48, 0.7] as const
export const serviceSpeed = [0.55, 0.9] as const
export const carColors = ['#d9d7cf', '#303a42', '#7c3030', '#2c5771', '#8d8b82', '#bf8e33', '#f2eee4'] as const
export const busColors = ['#d8d8d1', '#c53b42', '#d8d8d1'] as const
export const serviceColors = ['#e5e3d8', '#db8d2f', '#47779a', '#8e9a9d'] as const
export const defaultRoofScale = [0.78, 0.48, 0.55] as const
export const busRoofScale = [0.88, 0.24, 0.78] as const
export const serviceRoofScale = [0.78, 0.32, 0.62] as const

export const trafficSignalLocations: Array<[number, number]> = [
  [-270, -240],
  [-210, -180],
  [-150, -120],
  [-90, -60],
  [30, 0],
  [90, 60],
  [150, 120],
  [210, 180],
  [270, -180],
  [210, -120],
  [150, -60],
  [90, 0],
  [-210, 60],
  [-270, 120],
  [-90, 180],
  [30, 240],
]
