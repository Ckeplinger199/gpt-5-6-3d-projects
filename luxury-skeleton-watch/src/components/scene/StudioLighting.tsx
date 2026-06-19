import { Environment, Lightformer } from '@react-three/drei'

export function StudioLighting() {
  return (
    <>
      <ambientLight intensity={0.22} />
      <hemisphereLight args={['#e1edff', '#17100a', 0.66]} />

      <spotLight
        position={[7, 8, 12]}
        angle={0.42}
        penumbra={0.75}
        intensity={240}
        distance={35}
        color="#fff7e8"
        castShadow
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
        shadow-bias={-0.00015}
      />
      <spotLight
        position={[-9, 2, 8]}
        angle={0.55}
        penumbra={0.9}
        intensity={170}
        distance={32}
        color="#c6ddff"
      />
      <spotLight
        position={[0, 5, -10]}
        angle={0.62}
        penumbra={0.92}
        intensity={92}
        distance={30}
        color="#8caad0"
      />
      <pointLight position={[1, -8, 5]} intensity={64} distance={22} color="#c89452" />
      <pointLight position={[7.5, 0, 1.8]} intensity={34} distance={18} color="#f2d7aa" />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={7}
          color="white"
          position={[0, 7, 7]}
          rotation-x={-0.65}
          scale={[8, 2.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={5}
          color="#d7e4ff"
          position={[-7, 1, 4]}
          rotation-y={1.2}
          scale={[5, 1.5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={4}
          color="#e1ad68"
          position={[5, -4, 3]}
          rotation-y={-0.8}
          scale={[3, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3.1}
          color="#91afd1"
          position={[0, 0, -7]}
          rotation-y={Math.PI}
          scale={[10, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#f4ddb7"
          position={[8, 0, 0]}
          rotation-y={-Math.PI / 2}
          scale={[7, 1.2, 1]}
        />
      </Environment>
    </>
  )
}
