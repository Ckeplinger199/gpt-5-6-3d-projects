import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { useTBMStore } from '../store/useTBMStore';

export function SimulationLoop() {
  const accumulator = useRef(0);

  useFrame((_, delta) => {
    accumulator.current += Math.min(delta, 0.1) * 1000;
    if (accumulator.current >= 80) {
      useTBMStore.getState().advance(accumulator.current);
      accumulator.current = 0;
    }
  });

  return null;
}
