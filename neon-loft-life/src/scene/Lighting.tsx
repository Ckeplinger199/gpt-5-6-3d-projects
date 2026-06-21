import { useGameStore } from '../game/store'

export const Lighting = () => {
  const totalMinutes = useGameStore((state) => state.totalMinutes)
  const hour = (totalMinutes % 1440) / 60
  const daylight = Math.max(0.12, Math.sin(((hour - 6) / 12) * Math.PI))
  const night = 1 - daylight
  const sunColor = hour < 8 || hour > 17 ? '#ffb47d' : '#dce8ff'

  return (
    <>
      <ambientLight intensity={0.28 + daylight * 0.48} color={night > 0.55 ? '#7c78aa' : '#dce8ff'} />
      <hemisphereLight args={[daylight > 0.35 ? '#bcd8ff' : '#56528b', '#211d2e', 0.42 + daylight * 0.5]} />
      <directionalLight
        position={[7, 12, 5]}
        intensity={0.55 + daylight * 1.25}
        color={sunColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.00025}
      />
      <pointLight position={[-3.1, 3.8, -2.2]} color="#a26dff" intensity={0.55 + night * 0.8} distance={8} />
      <pointLight position={[4.8, 3.5, -0.8]} color="#64dfff" intensity={0.35 + night * 0.5} distance={7} />
      <pointLight position={[0, 4.6, 3.6]} color="#ffc98b" intensity={0.4 + night * 0.65} distance={8} />
    </>
  )
}
