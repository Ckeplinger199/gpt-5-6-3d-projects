import { Html } from '@react-three/drei'
import { useGameStore } from '../game/store'

export const Effects = () => {
  const floatingTexts = useGameStore((state) => state.floatingTexts)
  return (
    <>
      {floatingTexts.map((item) => (
        <Html key={item.id} position={item.position} center zIndexRange={[45, 0]} style={{ pointerEvents: 'none' }}>
          <div className="floating-text">{item.text}</div>
        </Html>
      ))}
    </>
  )
}
