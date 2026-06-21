import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'

export default function PostEffects() {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom luminanceThreshold={0.72} luminanceSmoothing={0.24} intensity={0.42} mipmapBlur />
      <Vignette eskil={false} offset={0.22} darkness={0.5} />
    </EffectComposer>
  )
}
