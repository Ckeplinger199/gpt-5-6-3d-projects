
import { Html, Line } from '@react-three/drei'
import { districts } from '../../data/city'

export function TransitOverlay() {
  const stations = [-240, -120, 0, 120, 240]
  return (
    <group>
      <Line points={[[-30, 2.7, -310], [-30, 2.7, 310]]} color="#ef4455" lineWidth={5} transparent opacity={0.88} />
      <Line points={[[-330, 2.68, -180], [330, 2.68, -180]]} color="#65b86e" lineWidth={3.4} transparent opacity={0.82} />
      <Line points={[[-330, 2.66, -120], [330, 2.66, -120]]} color="#a76ad8" lineWidth={3.4} transparent opacity={0.82} />
      {stations.map((z, index) => (
        <group key={`transit-overlay-station-${z}`} position={[-30, 2.85, z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.2, 3.7, 30]} />
            <meshBasicMaterial color="#fff4ea" transparent opacity={0.95} depthWrite={false} />
          </mesh>
          <Html position={[8, 7, 0]} center distanceFactor={230} style={{ pointerEvents: 'none' }}>
            <div className="route-label">{['UH–Downtown', 'Preston', 'Main Street Square', 'Bell', 'Downtown Transit Center'][index]}</div>
          </Html>
        </group>
      ))}
      <Html position={[-30, 16, 282]} center distanceFactor={250} style={{ pointerEvents: 'none' }}>
        <div className="route-pill route-pill--red">RED LINE</div>
      </Html>
    </group>
  )
}

export function DistrictOverlay() {
  return (
    <group>
      {districts.map((district) => {
        const [cx, cz] = district.center
        const [width, depth] = district.size
        const x0 = cx - width / 2
        const x1 = cx + width / 2
        const z0 = cz - depth / 2
        const z1 = cz + depth / 2
        return (
          <group key={`district-overlay-${district.id}`}>
            <Line
              points={[
                [x0, 3.05, z0],
                [x1, 3.05, z0],
                [x1, 3.05, z1],
                [x0, 3.05, z1],
                [x0, 3.05, z0],
              ]}
              color={district.color}
              lineWidth={2.2}
              dashed
              dashSize={3}
              gapSize={2}
              transparent
              opacity={0.8}
            />
            <Html position={[cx, 16, cz]} center distanceFactor={300} style={{ pointerEvents: 'none' }}>
              <div className="district-label" style={{ borderColor: district.color }}>
                {district.name}
              </div>
            </Html>
          </group>
        )
      })}
    </group>
  )
}
