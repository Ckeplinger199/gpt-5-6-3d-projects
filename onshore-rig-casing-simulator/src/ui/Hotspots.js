import * as THREE from 'three';
import { worldToScreen } from '../utils/math.js';

const worldPosition = new THREE.Vector3();

export class Hotspots {
  constructor({ layer, camera, renderer, site }) {
    this.layer = layer;
    this.camera = camera;
    this.renderer = renderer;
    this.site = site;
    this.hotspots = [];
    this.#createHotspots();
  }

  #createHotspots() {
    const specs = [
      {
        name: 'Rig Floor',
        object: () => this.site.rigFloor.group,
        offset: [8, 11, 7],
        status: (s) => `${s.crewSafetyStatus} · ${s.stateKey.replaceAll('_', ' ')}`,
      },
      {
        name: 'Well Center',
        object: () => this.site.rigFloor.rotary,
        offset: [0, 2.8, 0],
        status: (s) => `${s.slipStatus} slips · ${s.depthLabel}`,
      },
      {
        name: 'Traveling Block',
        object: () => this.site.hoist.travelingBlock,
        offset: [0, 1.7, 0],
        status: (s) => `${s.blockHeightLabel} · ${s.hookloadLabel}`,
      },
      {
        name: 'Top Drive / Elevators',
        object: () => this.site.hoist.topDrive,
        offset: [0, -1.8, 0],
        status: (s) => `${s.elevatorStatus} · ${s.currentJointId}`,
      },
      {
        name: 'Power Tongs',
        object: () => this.site.powerTongs.head,
        offset: [0, 1.5, 0],
        status: (s) => `${s.tongStatus} · ${s.torqueLabel}`,
      },
      {
        name: 'Casing Slips',
        object: () => this.site.slips.group,
        offset: [1.8, 1.0, 0],
        status: (s) => `${s.slipStatus} · string ${s.casingDepth.toFixed(0)} ft`,
      },
      {
        name: 'Hydraulic Catwalk',
        object: () => this.site.catwalk.carriage,
        offset: [0, 1.6, 0],
        status: (s) => `${s.catwalkStatus} · ${s.jointsRemaining} queued`,
      },
      {
        name: 'Casing Racks',
        object: () => this.site.pipeRack.group,
        offset: [37, 4, -12],
        status: (s) => `${s.jointsRemaining} joints available`,
      },
      {
        name: 'Driller Cabin',
        object: () => this.site.props.doghouse,
        offset: [-7.3, 13.5, -3],
        status: (s) => `Driller monitoring · ${s.mode.toUpperCase()}`,
      },
      {
        name: 'Mud Pumps',
        object: () => this.site.mudSystem.pumps[0],
        offset: [0, 3.2, 0],
        status: (s) => `${s.mudPumpStatus} · ${s.standpipeLabel}`,
      },
      {
        name: 'BOP / Wellhead',
        object: () => this.site.props.bop,
        offset: [0, 4.6, 0],
        status: (s) => `${s.wellControlStatus} · visual drill system`,
      },
      {
        name: 'Stabbing Board',
        object: () => this.site.mast.stabbingBoard,
        offset: [0, 29.5, 0],
        status: () => `${this.site.workers.derrickhand.status}`,
      },
      {
        name: 'Active Casing Joint',
        object: (s) => this.site.pipeRack.joints.find((joint) => joint.id === s.currentJointId && joint.group.visible)?.group || null,
        offset: [0, 1.2, 0],
        status: (s) => `${s.currentJointId} · ${s.currentJointStatus}`,
      },
      {
        name: 'Roughneck Crew',
        object: () => this.site.workers.floorhandA.group,
        offset: [0, 4.2, 0],
        status: (s) => `${s.crewSafetyStatus} · coordinated state actions`,
      },
      {
        name: 'Safety Zone',
        object: () => this.site.safetyZones.wellZone,
        offset: [5.2, 0.5, 0],
        status: (s) => `Load zone · ${s.crewSafetyStatus}`,
      },
    ];

    for (const spec of specs) {
      const element = document.createElement('button');
      element.className = 'hotspot';
      element.type = 'button';
      element.setAttribute('aria-label', spec.name);
      element.setAttribute('aria-pressed', 'false');
      element.innerHTML = `
        <span class="hotspot-dot"><i></i></span>
        <span class="hotspot-card"><b>${spec.name}</b><small></small></span>
      `;
      element.addEventListener('click', (event) => {
        event.stopPropagation();
        const pinned = !element.classList.contains('pinned');
        for (const hotspot of this.hotspots) {
          hotspot.element.classList.remove('pinned');
          hotspot.element.setAttribute('aria-pressed', 'false');
        }
        element.classList.toggle('pinned', pinned);
        element.setAttribute('aria-pressed', String(pinned));
      });
      element.addEventListener('pointerdown', (event) => event.stopPropagation());
      this.layer.append(element);
      this.hotspots.push({ ...spec, element, offsetVector: new THREE.Vector3(...spec.offset) });
    }
  }

  update(snapshot) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    for (const hotspot of this.hotspots) {
      const object = hotspot.object(snapshot);
      if (!object || !object.visible) {
        hotspot.element.hidden = true;
        hotspot.element.classList.remove('pinned');
        hotspot.element.setAttribute('aria-pressed', 'false');
        continue;
      }

      object.getWorldPosition(worldPosition);
      worldPosition.add(hotspot.offsetVector);
      const screen = worldToScreen(worldPosition, this.camera, rect.width, rect.height);
      const inBounds = screen.visible
        && screen.x > 4
        && screen.x < rect.width - 4
        && screen.y > 4
        && screen.y < rect.height - 4;
      hotspot.element.hidden = !inBounds;
      if (!inBounds) continue;

      const status = hotspot.status(snapshot);
      hotspot.element.style.transform = `translate3d(${screen.x}px, ${screen.y}px, 0)`;
      hotspot.element.querySelector('small').textContent = status;
      hotspot.element.setAttribute('aria-label', `${hotspot.name}: ${status}`);
      hotspot.element.classList.toggle('alert', /FAULT|ALERT|CHECK|E-STOP/.test(status));
      hotspot.element.classList.toggle('align-right', screen.x > rect.width - 240);
      hotspot.element.classList.toggle('align-below', screen.y < 82);
      hotspot.element.classList.toggle('align-above', screen.y > rect.height - 82);
    }
  }
}
