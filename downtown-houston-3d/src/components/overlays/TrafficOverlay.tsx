
import { Html, Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef, type ComponentRef, type MutableRefObject } from 'react'
import { trafficDensityForHour } from '../../utils/math'
import type { OverlayClockProps } from './types'

function AnimatedFlowLine({
  points,
  color,
  simulationTime,
  speed = 0.25,
}: {
  points: Array<[number, number, number]>
  color: string
  simulationTime: MutableRefObject<number>
  speed?: number
}) {
  const ref = useRef<ComponentRef<typeof Line>>(null)
  useFrame(() => {
    const material = ref.current?.material
    if (material && typeof material.dashOffset === 'number') {
      material.dashOffset = -simulationTime.current * speed
    }
  })
  return (
    <Line
      ref={ref}
      points={points}
      color={color}
      lineWidth={2.6}
      dashed
      dashSize={4}
      gapSize={3}
      dashScale={1}
      transparent
      opacity={0.82}
    />
  )
}

export function TrafficOverlay({ simulationTime, timeOfDay }: OverlayClockProps) {
  const density = trafficDensityForHour(timeOfDay)
  const color = density > 0.78 ? '#ff624f' : density > 0.5 ? '#ffb343' : '#65e19c'
  return (
    <group>
      <AnimatedFlowLine
        points={[
          [-326, 2.4, -296],
          [326, 2.4, -296],
          [326, 2.4, 296],
          [-326, 2.4, 296],
          [-326, 2.4, -296],
        ]}
        color={color}
        simulationTime={simulationTime}
      />
      <AnimatedFlowLine
        points={[
          [-266, 2.4, -236],
          [206, 2.4, -236],
          [206, 2.4, 236],
          [-266, 2.4, 236],
          [-266, 2.4, -236],
        ]}
        color={color}
        simulationTime={simulationTime}
        speed={0.32}
      />
      <AnimatedFlowLine
        points={[
          [-206, 2.4, -176],
          [266, 2.4, -176],
          [266, 2.4, 176],
          [-206, 2.4, 176],
          [-206, 2.4, -176],
        ]}
        color={color}
        simulationTime={simulationTime}
        speed={0.38}
      />
      <AnimatedFlowLine
        points={[
          [-146, 2.4, -116],
          [146, 2.4, -116],
          [146, 2.4, 116],
          [-146, 2.4, 116],
          [-146, 2.4, -116],
        ]}
        color={color}
        simulationTime={simulationTime}
        speed={0.46}
      />
      <Html position={[300, 22, 292]} center distanceFactor={260} style={{ pointerEvents: 'none' }}>
        <div className="overlay-callout">
          <strong>{Math.round(density * 100)}%</strong>
          <span>traffic load</span>
        </div>
      </Html>
    </group>
  )
}
