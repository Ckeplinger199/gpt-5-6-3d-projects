import * as THREE from 'three';
import { PORT_NODES, SHIP_CONFIG, YARD_BLOCK_CONFIGS } from '../config/portLayout.js';

export class Hotspots {
  constructor(app, layer) {
    this.app = app;
    this.layer = layer;
    this.temp = new THREE.Vector3();
    this.occluders = [];
    this.lastOcclusionUpdate = 0;
    this.definitions = this.createDefinitions();
    this.elements = this.definitions.map((definition) => {
      const button = document.createElement('button');
      button.className = 'hotspot';
      button.type = 'button';
      button.innerHTML = `<span></span><small></small>`;
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        const asset = definition.asset();
        if (asset) this.app.selectAsset(asset);
      });
      layer.appendChild(button);
      return button;
    });
  }

  createDefinitions() {
    const fixed = (x, y, z) => () => new THREE.Vector3(x, y, z);
    return [
      {
        label: () => 'GATE OCR / RFID',
        data: () => this.app.gateScanner.active ? 'Scan active' : 'Portal ready',
        position: fixed(PORT_NODES.GATE_PORTAL.x, 8.8, PORT_NODES.GATE_PORTAL.z),
        asset: () => this.app.gateScanner,
      },
      {
        label: () => 'WEIGHBRIDGE',
        data: () => `${this.app.gateScanner.weight.toFixed(1)} t last capture`,
        position: fixed(PORT_NODES.WEIGHBRIDGE.x, 2.2, PORT_NODES.WEIGHBRIDGE.z),
        asset: () => this.app.props.assets.weighbridge,
      },
      ...this.app.yardCranes.map((crane) => ({
        label: () => crane.id,
        data: () => crane.task?.stage ?? (crane.available ? 'Available' : 'Maintenance'),
        position: () => new THREE.Vector3(0, 20.5, 0).applyMatrix4(crane.group.matrixWorld),
        asset: () => crane,
      })),
      ...this.app.quayCranes.map((crane) => ({
        label: () => crane.id,
        data: () => crane.task?.stage ?? (crane.available ? 'Available' : 'Maintenance'),
        position: () => new THREE.Vector3(0, 33.5, -8).applyMatrix4(crane.group.matrixWorld),
        asset: () => crane,
      })),
      {
        label: () => this.app.ship.currentTargetSlot?.key ?? 'SHIP BAY GRID',
        data: () => `${Math.round(this.app.ship.progress * 100)}% loading plan`,
        position: () => this.app.ship.currentTargetSlot?.position.clone() ?? new THREE.Vector3(SHIP_CONFIG.centerX, 11, SHIP_CONFIG.centerZ),
        asset: () => this.app.ship,
      },
      {
        label: () => 'YARD BLOCK A',
        data: () => `${this.app.yardBlocks.occupiedCount}/${this.app.yardBlocks.capacity} terminal slots`,
        position: fixed(YARD_BLOCK_CONFIGS[0].centerX, 12, YARD_BLOCK_CONFIGS[0].centerZ),
        asset: () => this.app.yardBlocks.getBlock('A'),
      },
      {
        label: () => 'DISPATCH TOWER',
        data: () => this.app.autoDispatch ? 'Automatic dispatch online' : 'Manual dispatch active',
        position: () => this.app.props.assets.dispatch.position.clone().setY(21),
        asset: () => this.app.props.assets.dispatch,
      },
      {
        label: () => 'CUSTOMS BAY',
        data: () => this.app.customsScannerActive ? 'Inspection active' : 'Available',
        position: () => this.app.props.assets.customs.position.clone().setY(8),
        asset: () => this.app.props.assets.customs,
      },
      {
        label: () => 'CHARGING DEPOT',
        data: () => '4 MW bays online',
        position: () => this.app.props.assets.charging.position.clone().setY(5),
        asset: () => this.app.props.assets.charging,
      },
      {
        label: () => this.activeTruck()?.id ?? 'ACTIVE TRUCK',
        data: () => this.activeTruck()?.fsm.state ?? 'No active route',
        position: () => this.activeTruck()?.group.position.clone().add(new THREE.Vector3(0, 6, 0)) ?? new THREE.Vector3(),
        asset: () => this.activeTruck(),
      },
      {
        label: () => this.selectedContainer()?.id ?? 'SELECTED CONTAINER',
        data: () => this.selectedContainer()?.status ?? 'No container selected',
        position: () => this.selectedContainer()?.getWorldPosition().add(new THREE.Vector3(0, 3.5, 0)) ?? new THREE.Vector3(),
        asset: () => this.selectedContainer(),
      },
    ];
  }

  activeTruck() {
    if (this.app.selectedAsset?.assetType === 'truck') return this.app.selectedAsset;
    return this.app.trucks.find((truck) => truck.assignment) ?? this.app.trucks[0];
  }

  selectedContainer() {
    if (this.app.selectedAsset?.assetType === 'container') return this.app.selectedAsset;
    return this.app.getCurrentContainer();
  }

  refreshOccluders() {
    this.occluders = [...this.app.hmiRoot.querySelectorAll('.topbar, .mobile-panel-nav, .hmi-panel')]
      .filter((element) => {
        const style = getComputedStyle(element);
        return style.display !== 'none' && style.visibility !== 'hidden';
      })
      .map((element) => element.getBoundingClientRect())
      .filter((rect) => rect.width > 1 && rect.height > 1);
  }

  update() {
    const camera = this.app.camera;
    const rect = this.layer.getBoundingClientRect();
    const visible = [];
    const now = performance.now();
    if (now - this.lastOcclusionUpdate > 220) {
      this.lastOcclusionUpdate = now;
      this.refreshOccluders();
    }
    const narrow = rect.width <= 640 || (rect.height <= 520 && rect.width <= 900);
    const panelOpen = narrow && this.app.hmi?.mobilePanel !== 'scene';

    this.definitions.forEach((definition, index) => {
      const element = this.elements[index];
      const asset = definition.asset();
      if (!asset) {
        element.style.display = 'none';
        return;
      }
      const world = definition.position();
      const distance = camera.position.distanceTo(world);
      const projected = world.clone().project(camera);
      const onScreen = projected.z > -1 && projected.z < 1 && projected.x > -1.08 && projected.x < 1.08 && projected.y > -1.08 && projected.y < 1.08;
      const screenX = rect.left + (projected.x * 0.5 + 0.5) * rect.width;
      const screenY = rect.top + (-projected.y * 0.5 + 0.5) * rect.height;
      const occluded = this.occluders.some((area) => screenX >= area.left - 48
        && screenX <= area.right + 48
        && screenY >= area.top - 16
        && screenY <= area.bottom + 16);
      if (!onScreen || distance > 225 || panelOpen || occluded) {
        element.style.display = 'none';
        return;
      }
      visible.push({ index, distance, projected });
    });

    visible.sort((a, b) => a.distance - b.distance);
    const allowed = new Set(visible.slice(0, narrow ? 5 : 9).map((item) => item.index));
    visible.forEach(({ index, distance, projected }) => {
      const element = this.elements[index];
      if (!allowed.has(index)) {
        element.style.display = 'none';
        return;
      }
      const definition = this.definitions[index];
      const asset = definition.asset();
      element.style.display = 'block';
      element.style.left = `${(projected.x * 0.5 + 0.5) * rect.width}px`;
      element.style.top = `${(-projected.y * 0.5 + 0.5) * rect.height}px`;
      element.style.opacity = String(Math.max(0.35, Math.min(1, 1.2 - distance / 220)));
      element.querySelector('span').textContent = definition.label();
      element.querySelector('small').textContent = definition.data();
      element.classList.toggle('selected', this.app.selectedAsset === asset);
    });
  }
}
