import * as THREE from 'three';

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

export function createDynamicTexture({
  width = 512,
  height = 256,
  background = '#07141e',
  border = '#39d5ff',
  foreground = '#eaf8ff',
  accent = '#7ee8ff',
  title = '',
  lines = [],
  transparent = false,
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const state = { background, border, foreground, accent, title, lines, transparent };
  const draw = () => {
    context.clearRect(0, 0, width, height);
    if (!state.transparent) {
      roundedRect(context, 8, 8, width - 16, height - 16, 26);
      context.fillStyle = state.background;
      context.fill();
      context.lineWidth = 8;
      context.strokeStyle = state.border;
      context.stroke();
    }

    context.textBaseline = 'middle';
    context.textAlign = 'left';
    context.font = '700 46px ui-monospace, SFMono-Regular, Menlo, monospace';
    context.fillStyle = state.accent;
    context.fillText(state.title, 34, 58);
    context.font = '600 30px ui-monospace, SFMono-Regular, Menlo, monospace';
    context.fillStyle = state.foreground;
    state.lines.slice(0, 4).forEach((line, index) => {
      context.fillText(String(line), 34, 116 + index * 38);
    });
    texture.needsUpdate = true;
  };

  draw();
  return {
    canvas,
    context,
    texture,
    update(next = {}) {
      Object.assign(state, next);
      draw();
    },
  };
}

export function createLabelSprite(options = {}) {
  const dynamic = createDynamicTexture(options);
  const material = new THREE.SpriteMaterial({
    map: dynamic.texture,
    transparent: true,
    depthWrite: false,
    depthTest: options.depthTest ?? true,
  });
  const sprite = new THREE.Sprite(material);
  const aspect = (options.width ?? 512) / (options.height ?? 256);
  const worldHeight = options.worldHeight ?? 0.7;
  sprite.scale.set(worldHeight * aspect, worldHeight, 1);
  sprite.userData.dynamicLabel = dynamic;
  return sprite;
}

export function updateLabelSprite(sprite, options = {}) {
  sprite?.userData?.dynamicLabel?.update(options);
}

export function createTextPanel({
  width = 1.8,
  height = 0.75,
  title = '',
  lines = [],
  border = '#39d5ff',
  background = '#07141e',
  emissive = 0.35,
} = {}) {
  const dynamic = createDynamicTexture({ title, lines, border, background });
  const material = new THREE.MeshStandardMaterial({
    map: dynamic.texture,
    emissive: new THREE.Color(border),
    emissiveIntensity: emissive,
    roughness: 0.45,
    metalness: 0.1,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  mesh.userData.dynamicLabel = dynamic;
  return mesh;
}

export function createStatusDot(color = 0x32e875, radius = 0.08) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(radius, 16, 12),
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 2,
      roughness: 0.2,
    }),
  );
}
