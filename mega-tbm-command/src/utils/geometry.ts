import * as THREE from 'three';

export function createAnnularSegmentGeometry(
  innerRadius: number,
  outerRadius: number,
  length: number,
  angularWidth: number,
  angularOffset = 0,
): THREE.ExtrudeGeometry {
  const start = angularOffset - angularWidth / 2;
  const end = angularOffset + angularWidth / 2;
  const shape = new THREE.Shape();

  shape.moveTo(innerRadius * Math.cos(start), innerRadius * Math.sin(start));
  shape.lineTo(outerRadius * Math.cos(start), outerRadius * Math.sin(start));
  shape.absarc(0, 0, outerRadius, start, end, false);
  shape.lineTo(innerRadius * Math.cos(end), innerRadius * Math.sin(end));
  shape.absarc(0, 0, innerRadius, end, start, true);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 1,
    curveSegments: 10,
    steps: 1,
  });
  geometry.translate(0, 0, -length / 2);
  geometry.rotateY(Math.PI / 2);
  geometry.computeVertexNormals();
  return geometry;
}

export function createHelixCurve(
  length: number,
  radius: number,
  turns: number,
  points = 240,
): THREE.CatmullRomCurve3 {
  const path: THREE.Vector3[] = [];
  for (let i = 0; i <= points; i += 1) {
    const t = i / points;
    const angle = t * turns * Math.PI * 2;
    path.push(
      new THREE.Vector3(
        -length / 2 + t * length,
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
      ),
    );
  }
  return new THREE.CatmullRomCurve3(path);
}

export function setCylinderAlongX(object: THREE.Object3D): void {
  object.rotation.z = Math.PI / 2;
}

export function seededRandom(seed: number): () => number {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}
