import Phaser from 'phaser';
import { CodexAudio } from './Audio';
import type { CodexPinballControls, NudgeDirection } from './ControlBridge';

type MainMode = 'ATTRACT' | 'PLAYING' | 'BONUS' | 'GAME_OVER';
type RampSide = 'left' | 'right';
type FlipperSide = 'left' | 'right';

type MatterBody = MatterJS.BodyType;

interface BallData {
  id: number;
  sprite: Phaser.Physics.Matter.Image;
  bodyId: number;
  orbitStage: number;
  rampArmed: Record<RampSide, number>;
  lastSaucerAt: number;
  lastLockAt: number;
  lowSpeedMs: number;
  pendingRemoval: boolean;
}

interface DropTarget {
  letter: string;
  body: MatterBody;
  plate: Phaser.GameObjects.Rectangle;
  glow: Phaser.GameObjects.Rectangle;
  text: Phaser.GameObjects.Text;
  dropped: boolean;
  x: number;
  y: number;
}

interface EvalTarget {
  body: MatterBody;
  plate: Phaser.GameObjects.Rectangle;
  glow: Phaser.GameObjects.Rectangle;
  lit: boolean;
  x: number;
  y: number;
}

interface ScheduledAction {
  at: number;
  action: () => void;
}

interface FlipperRig {
  side: FlipperSide;
  pivot: Phaser.Math.Vector2;
  length: number;
  restAngle: number;
  activeAngle: number;
  angle: number;
  active: boolean;
  previousActive: boolean;
  sprite: Phaser.Physics.Matter.Image;
}

interface KeyMap {
  leftA: Phaser.Input.Keyboard.Key;
  leftArrow: Phaser.Input.Keyboard.Key;
  rightD: Phaser.Input.Keyboard.Key;
  rightArrow: Phaser.Input.Keyboard.Key;
  launch: Phaser.Input.Keyboard.Key;
  nudgeLeft: Phaser.Input.Keyboard.Key;
  nudgeRight: Phaser.Input.Keyboard.Key;
  nudgeUp: Phaser.Input.Keyboard.Key;
}

const TABLE = {
  left: 62,
  right: 852,
  playRight: 778,
  top: 205,
  bottom: 1372,
  shooterLeft: 790,
  shooterX: 821,
};

const COLORS = {
  ink: 0x02070c,
  panel: 0x07131d,
  panel2: 0x0b1e28,
  cyan: 0x42d9e8,
  cyanSoft: 0x1c7f91,
  amber: 0xffb547,
  orange: 0xff7a45,
  lime: 0x8cf26b,
  red: 0xff4e65,
  magenta: 0xed5cff,
  white: 0xecfbff,
  steel: 0x9fb6c2,
  dim: 0x2a4654,
};

const DROP_POSITIONS = [
  { x: 337, y: 792 },
  { x: 385, y: 784 },
  { x: 433, y: 780 },
  { x: 481, y: 784 },
  { x: 529, y: 792 },
];

const TERMINAL_POSITIONS = [
  { x: 302, y: 303 },
  { x: 442, y: 285 },
  { x: 582, y: 303 },
];

const EVAL_POSITIONS = [
  { x: 714, y: 585 },
  { x: 726, y: 670 },
  { x: 716, y: 755 },
];

const SWARM_POSITIONS = [
  { x: 362, y: 905 },
  { x: 440, y: 885 },
  { x: 518, y: 905 },
];

export class CodexPinballScene extends Phaser.Scene {
  private audio = new CodexAudio();
  private readonly reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  private keys!: KeyMap;
  private mode: MainMode = 'ATTRACT';
  private paused = false;
  private tilted = false;
  private tiltMeter = 0;
  private tiltWarnings = 0;
  private simTime = 0;
  private scheduled: ScheduledAction[] = [];

  private score = 0;
  private highScore = 0;
  private ballNumber = 1;
  private readonly totalBalls = 3;
  private bonusMultiplier = 1;
  private ballBonus = 0;
  private ballSaveMs = 0;
  private ballSaveUsed = false;

  private balls = new Map<number, BallData>();
  private bodyToBall = new Map<number, BallData>();
  private nextBallId = 1;

  private leftFlipper!: FlipperRig;
  private rightFlipper!: FlipperRig;
  private plungerCharging = false;
  private plungerPower = 0;
  private touchLeftDown = false;
  private touchRightDown = false;

  private terminalLanes = [false, false, false];
  private swarmLanes = [false, false, false];
  private dropTargets: DropTarget[] = [];
  private evalTargets: EvalTarget[] = [];
  private gateProgress = 0;
  private buildJackpotLit = false;
  private agentModeMs = 0;
  private shipItMs = 0;
  private lockedBalls = 0;
  private tokenMultiball = false;
  private multiballJackpots = 0;
  private contextSpins = 0;
  private spinnerVelocity = 0;
  private comboCount = 0;
  private comboDeadline = 0;

  private alertMessage = 'SYSTEM READY';
  private alertUntil = 0;
  private currentEvents: Array<{ at: number; event: string }> = [];

  private railGraphics!: Phaser.GameObjects.Graphics;
  private artGraphics!: Phaser.GameObjects.Graphics;
  private plungerGraphics!: Phaser.GameObjects.Graphics;
  private dmdGrid!: Phaser.GameObjects.Graphics;
  private scoreText!: Phaser.GameObjects.Text;
  private ballText!: Phaser.GameObjects.Text;
  private missionText!: Phaser.GameObjects.Text;
  private alertText!: Phaser.GameObjects.Text;
  private controlText!: Phaser.GameObjects.Text;
  private pauseOverlay!: Phaser.GameObjects.Container;
  private statusBadge!: Phaser.GameObjects.Text;
  private ballSaveText!: Phaser.GameObjects.Text;
  private tiltBar!: Phaser.GameObjects.Rectangle;
  private plungerHandle!: Phaser.GameObjects.Rectangle;
  private spinnerVisual!: Phaser.GameObjects.Container;
  private spinnerBlade!: Phaser.GameObjects.Rectangle;
  private terminalInserts: Phaser.GameObjects.Arc[] = [];
  private swarmInserts: Phaser.GameObjects.Arc[] = [];
  private rampInserts: Record<RampSide, Phaser.GameObjects.Arc> = {} as Record<RampSide, Phaser.GameObjects.Arc>;
  private bumperRings: Phaser.GameObjects.Arc[] = [];
  private buildInsert!: Phaser.GameObjects.Arc;
  private lockRing!: Phaser.GameObjects.Arc;
  private contextRing!: Phaser.GameObjects.Arc;
  private jackpotBanner!: Phaser.GameObjects.Text;
  private modeOverlay!: Phaser.GameObjects.Container;
  private modeOverlayTitle!: Phaser.GameObjects.Text;
  private modeOverlayScore!: Phaser.GameObjects.Text;
  private modeOverlayPrompt!: Phaser.GameObjects.Text;
  private lastBallBonusAward = 0;

  constructor() {
    super({ key: 'CodexPinballScene' });
  }

  create(): void {
    this.cameras.main.setBackgroundColor(COLORS.ink);
    this.createTextures();
    this.drawCabinetAndTable();
    this.createDmd();
    this.createPhysicsTable();
    this.createFlippers();
    this.createPlunger();
    this.createPauseOverlay();
    this.createModeOverlay();
    this.bindInputs();
    this.bindCollisions();
    this.loadHighScore();
    this.installTestHooks();
    this.showAlert('PRESS ENTER TO DEPLOY', 999999);
    this.updateHud();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      delete (window as Partial<Window>).render_game_to_text;
      delete (window as Partial<Window>).advanceTime;
      delete window.codexPinballControls;
    });
  }

  update(_time: number, delta: number): void {
    const step = Math.min(delta, 34);
    if (!this.paused) {
      this.advanceState(step);
    }
    this.updateVisuals(step);
    this.updateHud();
  }

  private createTextures(): void {
    if (!this.textures.exists('codex-ball')) {
      const ball = this.add.graphics();
      ball.fillStyle(0x06131c, 1);
      ball.fillCircle(16, 16, 15);
      ball.fillStyle(COLORS.steel, 1);
      ball.fillCircle(16, 16, 13);
      ball.fillStyle(0xdffaff, 1);
      ball.fillCircle(13, 12, 8);
      ball.fillStyle(COLORS.cyan, 0.8);
      ball.fillCircle(19, 20, 6);
      ball.fillStyle(0xffffff, 1);
      ball.fillCircle(11, 9, 3);
      ball.lineStyle(2, COLORS.white, 0.9);
      ball.strokeCircle(16, 16, 13);
      ball.generateTexture('codex-ball', 32, 32);
      ball.destroy();
    }

    if (!this.textures.exists('codex-flipper')) {
      const flipper = this.add.graphics();
      flipper.fillStyle(0x041018, 1);
      flipper.fillRoundedRect(2, 2, 154, 34, 17);
      flipper.lineStyle(4, COLORS.white, 0.95);
      flipper.strokeRoundedRect(3, 3, 152, 32, 16);
      flipper.fillStyle(COLORS.orange, 1);
      flipper.fillRoundedRect(8, 8, 142, 22, 11);
      flipper.fillStyle(COLORS.amber, 0.92);
      flipper.fillRoundedRect(18, 12, 112, 8, 4);
      flipper.fillStyle(0xffffff, 0.65);
      flipper.fillCircle(18, 19, 7);
      flipper.generateTexture('codex-flipper', 158, 38);
      flipper.destroy();
    }
  }

  private drawCabinetAndTable(): void {
    this.artGraphics = this.add.graphics().setDepth(0);
    const g = this.artGraphics;

    g.fillStyle(0x010408, 1);
    g.fillRect(0, 0, 900, 1400);

    g.fillStyle(0x0c1820, 1);
    g.fillRoundedRect(18, 12, 864, 1376, 28);
    g.lineStyle(5, COLORS.steel, 0.5);
    g.strokeRoundedRect(18, 12, 864, 1376, 28);
    g.lineStyle(2, COLORS.amber, 0.72);
    g.strokeRoundedRect(27, 21, 846, 1358, 22);

    g.fillStyle(COLORS.panel, 1);
    g.fillRoundedRect(38, 195, 824, 1183, 28);
    g.lineStyle(3, COLORS.cyanSoft, 0.72);
    g.strokeRoundedRect(38, 195, 824, 1183, 28);

    g.fillStyle(0x061019, 1);
    g.fillRoundedRect(49, 205, 802, 1162, 22);

    for (let y = 235; y < 1350; y += 64) {
      g.lineStyle(1, y % 128 === 43 ? COLORS.cyanSoft : COLORS.dim, 0.12);
      g.lineBetween(66, y, 847, y);
    }
    for (let x = 80; x < 850; x += 62) {
      g.lineStyle(1, COLORS.dim, 0.08);
      g.lineBetween(x, 215, x, 1350);
    }

    g.lineStyle(2, COLORS.cyan, 0.2);
    g.beginPath();
    g.moveTo(92, 1090);
    g.lineTo(196, 976);
    g.lineTo(210, 690);
    g.lineTo(330, 585);
    g.strokePath();
    g.lineStyle(2, COLORS.magenta, 0.18);
    g.beginPath();
    g.moveTo(739, 1090);
    g.lineTo(662, 980);
    g.lineTo(650, 692);
    g.lineTo(548, 580);
    g.strokePath();

    this.add.text(82, 216, 'CODEX OPERATOR CONSOLE // REV 7', {
      fontFamily: 'monospace',
      fontSize: '13px',
      color: '#8ca7b3',
      letterSpacing: 1.5,
    }).setDepth(2);

    this.add.text(268, 246, 'TERMINAL BOOT LANES', this.labelStyle('#42d9e8', 14)).setDepth(2);
    this.add.text(274, 404, 'TOKEN CACHE', this.labelStyle('#ffb547', 14)).setDepth(2);
    this.add.text(87, 563, 'ORBIT // CONTEXT CORE', this.labelStyle('#8cf26b', 12)).setAngle(-90).setDepth(2);
    this.add.text(189, 703, 'BUILD PIPELINE A', this.labelStyle('#42d9e8', 12)).setAngle(-68).setDepth(2);
    this.add.text(599, 704, 'BUILD PIPELINE B', this.labelStyle('#ed5cff', 12)).setAngle(66).setDepth(2);
    this.add.text(676, 527, 'EVAL\nGATE', {
      ...this.labelStyle('#ff7a45', 13),
      align: 'center',
    }).setDepth(2);
    this.add.text(349, 744, 'CODEX TARGET BANK', this.labelStyle('#ecfbff', 12)).setDepth(2);
    this.add.text(349, 842, 'AGENT SWARM', this.labelStyle('#8cf26b', 13)).setDepth(2);
    this.add.text(648, 810, 'MERGE LOCK', this.labelStyle('#ffb547', 13)).setDepth(2);
    this.add.text(136, 804, 'CTX\nCORE', {
      ...this.labelStyle('#42d9e8', 12),
      align: 'center',
    }).setDepth(2);
    this.add.text(355, 1008, 'SHIP IT', {
      fontFamily: 'monospace',
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#ffb547',
      stroke: '#2d1404',
      strokeThickness: 5,
      letterSpacing: 4,
    }).setDepth(2);

    this.add.text(797, 395, 'LAUNCH', this.labelStyle('#ffb547', 12)).setAngle(-90).setDepth(2);
    this.add.text(797, 1216, 'HOLD SPACE', this.labelStyle('#8ca7b3', 10)).setAngle(-90).setDepth(2);

    this.jackpotBanner = this.add.text(440, 540, 'BUILD JACKPOT', {
      fontFamily: 'monospace',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#ffb547',
      backgroundColor: '#321a05',
      padding: { left: 12, right: 12, top: 6, bottom: 6 },
      stroke: '#fff2c4',
      strokeThickness: 1,
    }).setOrigin(0.5).setDepth(14).setAlpha(0);
  }

  private labelStyle(color: string, size: number): Phaser.Types.GameObjects.Text.TextStyle {
    return {
      fontFamily: 'monospace',
      fontSize: `${size}px`,
      fontStyle: 'bold',
      color,
      letterSpacing: 1.2,
    };
  }

  private createDmd(): void {
    const frame = this.add.graphics().setDepth(5);
    frame.fillStyle(0x020303, 1);
    frame.fillRoundedRect(48, 30, 804, 146, 14);
    frame.lineStyle(3, COLORS.amber, 0.75);
    frame.strokeRoundedRect(48, 30, 804, 146, 14);
    frame.lineStyle(1, COLORS.white, 0.22);
    frame.strokeRoundedRect(55, 37, 790, 132, 10);

    this.dmdGrid = this.add.graphics().setDepth(6);
    for (let y = 46; y <= 160; y += 8) {
      for (let x = 64; x <= 836; x += 8) {
        this.dmdGrid.fillStyle(COLORS.amber, 0.065);
        this.dmdGrid.fillCircle(x, y, 1.25);
      }
    }

    this.scoreText = this.add.text(72, 48, '000,000,000', {
      fontFamily: 'monospace',
      fontSize: '36px',
      fontStyle: 'bold',
      color: '#ffc46b',
      stroke: '#4b2500',
      strokeThickness: 3,
      letterSpacing: 2,
    }).setDepth(8);

    this.ballText = this.add.text(828, 52, 'BALL 0/3  X1', {
      fontFamily: 'monospace',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#fff0c3',
      align: 'right',
    }).setOrigin(1, 0).setDepth(8);

    this.missionText = this.add.text(72, 98, 'CODEX PINBALL // OPERATOR OFFLINE', {
      fontFamily: 'monospace',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffb547',
      letterSpacing: 1,
    }).setDepth(8);

    this.alertText = this.add.text(72, 130, 'PRESS ENTER TO DEPLOY', {
      fontFamily: 'monospace',
      fontSize: '15px',
      color: '#ffdca0',
      letterSpacing: 0.5,
    }).setDepth(8);

    this.statusBadge = this.add.text(828, 130, 'AUDIO ON', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#8cf26b',
      align: 'right',
    }).setOrigin(1, 0).setDepth(8);

    this.controlText = this.add.text(450, 181, 'A/← + D/→ FLIPPERS   SPACE PLUNGER   J/L/I NUDGE   P PAUSE   F FULLSCREEN   M MUTE', {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: '#8ca7b3',
      align: 'center',
      letterSpacing: 0.45,
    }).setOrigin(0.5, 0).setDepth(8);
  }

  private createPhysicsTable(): void {
    this.railGraphics = this.add.graphics().setDepth(3);

    // Cabinet and upper arch.
    this.addWall(68, 334, 68, 1015, 12, COLORS.steel, 0.82);
    this.addWall(68, 334, 150, 235, 12, COLORS.steel, 0.82);
    this.addWall(150, 235, 690, 220, 12, COLORS.steel, 0.82);
    this.addWall(690, 220, 780, 307, 12, COLORS.steel, 0.82);
    this.addWall(852, 230, 852, 1348, 12, COLORS.steel, 0.82);
    this.addWall(TABLE.shooterLeft, 390, TABLE.shooterLeft, 1328, 9, COLORS.amber, 0.72);
    this.addWall(851, 226, 766, 300, 11, COLORS.amber, 0.82);
    this.addWall(780, 390, 780, 1024, 10, COLORS.steel, 0.75);
    this.addSensor(817, 350, 62, 60, 'shooter:exit');
    this.add.text(804, 344, '<<<', this.labelStyle('#8cf26b', 11)).setOrigin(0.5).setDepth(6);

    // Lower cabinet guides and outlanes.
    this.addWall(68, 1015, 88, 1258, 12, COLORS.steel, 0.82);
    this.addWall(88, 1258, 174, 1354, 12, COLORS.steel, 0.82);
    this.addWall(780, 1024, 754, 1258, 12, COLORS.steel, 0.82);
    this.addWall(754, 1258, 666, 1354, 12, COLORS.steel, 0.82);
    this.addWall(151, 1018, 182, 1166, 10, COLORS.cyan, 0.75);
    this.addWall(690, 1018, 658, 1166, 10, COLORS.magenta, 0.75);
    this.addWall(182, 1166, 223, 1198, 9, COLORS.cyan, 0.68);
    this.addWall(658, 1166, 617, 1198, 9, COLORS.magenta, 0.68);

    // Left orbit lane and return curve.
    this.addWall(154, 994, 154, 412, 9, COLORS.lime, 0.55);
    this.addWall(154, 412, 225, 316, 9, COLORS.lime, 0.55);
    this.addWall(225, 316, 257, 288, 9, COLORS.lime, 0.55);

    // Terminal lane dividers.
    [244, 371, 512, 653].forEach((x, index) => {
      const y1 = index === 0 || index === 3 ? 273 : 258;
      this.addWall(x, y1, x, 344, 6, COLORS.cyan, 0.5);
      this.addPost(x, 350, 8, COLORS.cyan);
    });

    // Ramp rails.
    this.addWall(256, 986, 204, 828, 8, COLORS.cyan, 0.72);
    this.addWall(204, 828, 231, 687, 8, COLORS.cyan, 0.72);
    this.addWall(231, 687, 315, 602, 8, COLORS.cyan, 0.72);
    this.addWall(319, 972, 266, 812, 8, COLORS.cyan, 0.72);
    this.addWall(266, 812, 291, 707, 8, COLORS.cyan, 0.72);
    this.addWall(291, 707, 357, 635, 8, COLORS.cyan, 0.72);

    this.addWall(544, 972, 622, 812, 8, COLORS.magenta, 0.72);
    this.addWall(622, 812, 595, 676, 8, COLORS.magenta, 0.72);
    this.addWall(595, 676, 518, 603, 8, COLORS.magenta, 0.72);
    this.addWall(610, 990, 686, 820, 8, COLORS.magenta, 0.72);
    this.addWall(686, 820, 651, 651, 8, COLORS.magenta, 0.72);
    this.addWall(651, 651, 558, 566, 8, COLORS.magenta, 0.72);

    // Upper deflectors and center guides.
    this.addWall(252, 576, 292, 621, 8, COLORS.steel, 0.55);
    this.addWall(642, 580, 605, 625, 8, COLORS.steel, 0.55);
    this.addWall(329, 842, 349, 868, 7, COLORS.steel, 0.5);
    this.addWall(552, 842, 530, 868, 7, COLORS.steel, 0.5);

    // Pop bumpers.
    this.createBumper(318, 475, 38, 0);
    this.createBumper(466, 426, 40, 1);
    this.createBumper(609, 493, 38, 2);

    // CODEX drop target bank.
    const letters = ['C', 'O', 'D', 'E', 'X'];
    DROP_POSITIONS.forEach((position, index) => {
      const body = this.matter.add.rectangle(position.x, position.y, 39, 15, {
        isStatic: true,
        restitution: 0.82,
        friction: 0.05,
        label: `drop:${index}`,
      }) as MatterBody;
      const glow = this.add.rectangle(position.x, position.y, 49, 25, COLORS.cyan, 0.15).setDepth(6);
      const plate = this.add.rectangle(position.x, position.y, 39, 15, 0x102d37, 1)
        .setStrokeStyle(2, COLORS.white, 0.9)
        .setDepth(7);
      const text = this.add.text(position.x, position.y - 1, letters[index], {
        fontFamily: 'monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ecfbff',
      }).setOrigin(0.5).setDepth(8);
      this.dropTargets.push({
        letter: letters[index],
        body,
        plate,
        glow,
        text,
        dropped: false,
        x: position.x,
        y: position.y,
      });
    });

    // EVAL targets.
    EVAL_POSITIONS.forEach((position, index) => {
      const body = this.matter.add.rectangle(position.x, position.y, 15, 50, {
        isStatic: true,
        restitution: 0.9,
        friction: 0.02,
        label: `eval:${index}`,
        angle: index === 1 ? 0 : index === 0 ? -0.08 : 0.08,
      }) as MatterBody;
      const glow = this.add.rectangle(position.x, position.y, 29, 64, COLORS.orange, 0.1).setDepth(5);
      const plate = this.add.rectangle(position.x, position.y, 15, 50, 0x3a160c, 1)
        .setStrokeStyle(2, COLORS.orange, 0.9)
        .setRotation(index === 1 ? 0 : index === 0 ? -0.08 : 0.08)
        .setDepth(7);
      this.add.text(position.x - 24, position.y, `${index + 1}`, this.labelStyle('#ffb08a', 11))
        .setOrigin(0.5)
        .setDepth(7);
      this.evalTargets.push({ body, plate, glow, lit: false, x: position.x, y: position.y });
    });

    // Terminal rollover sensors and inserts.
    TERMINAL_POSITIONS.forEach((position, index) => {
      this.addSensor(position.x, position.y, 64, 34, `terminal:${index}`);
      const insert = this.add.circle(position.x, position.y, 13, 0x13323c, 1)
        .setStrokeStyle(2, COLORS.cyan, 0.88)
        .setDepth(5);
      this.terminalInserts.push(insert);
      this.add.text(position.x, position.y + 25, `T${index + 1}`, this.labelStyle('#8ca7b3', 10))
        .setOrigin(0.5)
        .setDepth(5);
    });

    // Agent swarm rollover lanes.
    SWARM_POSITIONS.forEach((position, index) => {
      this.addSensor(position.x, position.y, 56, 38, `swarm:${index}`);
      const insert = this.add.circle(position.x, position.y, 10, 0x17331b, 1)
        .setStrokeStyle(2, COLORS.lime, 0.8)
        .setDepth(5);
      this.swarmInserts.push(insert);
      this.addWall(position.x - 25, position.y + 30, position.x - 10, position.y - 30, 5, COLORS.lime, 0.34);
      this.addWall(position.x + 25, position.y + 30, position.x + 10, position.y - 30, 5, COLORS.lime, 0.34);
    });

    // Ramp and orbit sensors.
    this.addSensor(289, 957, 82, 56, 'ramp:left:entry', -0.33);
    this.addSensor(335, 620, 82, 48, 'ramp:left:exit', -0.78);
    this.addSensor(579, 960, 82, 56, 'ramp:right:entry', 0.35);
    this.addSensor(542, 596, 82, 48, 'ramp:right:exit', 0.75);
    this.rampInserts.left = this.add.circle(292, 944, 12, 0x12303a, 1)
      .setStrokeStyle(2, COLORS.cyan, 0.8)
      .setDepth(5);
    this.rampInserts.right = this.add.circle(582, 945, 12, 0x33143a, 1)
      .setStrokeStyle(2, COLORS.magenta, 0.8)
      .setDepth(5);

    this.addSensor(111, 916, 64, 28, 'orbit:entry');
    this.addSensor(111, 356, 64, 28, 'orbit:top');
    this.addSensor(224, 304, 58, 28, 'orbit:exit', -0.72);

    // Context spinner.
    this.addSensor(111, 650, 68, 16, 'spinner');
    const spinnerBase = this.add.circle(111, 650, 30, 0x07131d, 0.92)
      .setStrokeStyle(2, COLORS.lime, 0.75)
      .setDepth(8);
    this.spinnerBlade = this.add.rectangle(111, 650, 54, 7, COLORS.amber, 1)
      .setStrokeStyle(1, COLORS.white, 0.8)
      .setDepth(10);
    const spinnerHub = this.add.circle(111, 650, 7, COLORS.white, 1).setDepth(11);
    this.spinnerVisual = this.add.container(0, 0, [spinnerBase, this.spinnerBlade, spinnerHub]).setDepth(8);

    // Context Core saucer.
    this.addSensor(193, 867, 48, 48, 'saucer:context');
    this.contextRing = this.add.circle(193, 867, 29, 0x081b25, 1)
      .setStrokeStyle(4, COLORS.cyan, 0.85)
      .setDepth(5);
    this.add.circle(193, 867, 12, 0x0e5360, 0.8).setDepth(5);
    this.addPost(163, 882, 9, COLORS.cyan);
    this.addPost(223, 882, 9, COLORS.cyan);
    this.addPost(193, 900, 9, COLORS.cyan);

    // Merge Lock saucer.
    this.addSensor(700, 875, 54, 52, 'lock:merge');
    this.lockRing = this.add.circle(700, 875, 32, 0x251804, 1)
      .setStrokeStyle(4, COLORS.amber, 0.9)
      .setDepth(5);
    this.add.circle(700, 875, 13, 0x6b3c05, 0.8).setDepth(5);
    this.addPost(668, 892, 9, COLORS.amber);
    this.addPost(732, 892, 9, COLORS.amber);
    this.addPost(700, 912, 9, COLORS.amber);

    // Slingshots.
    this.createSlingshot('left', [
      { x: 202, y: 1041 },
      { x: 267, y: 1147 },
      { x: 312, y: 1040 },
    ]);
    this.createSlingshot('right', [
      { x: 638, y: 1041 },
      { x: 573, y: 1147 },
      { x: 528, y: 1040 },
    ]);

    // Inlane and outlane rollovers.
    this.addSensor(205, 1088, 32, 62, 'inlane:left', -0.22);
    this.addSensor(635, 1088, 32, 62, 'inlane:right', 0.22);
    this.addSensor(112, 1117, 42, 70, 'outlane:left', -0.08);
    this.addSensor(728, 1117, 42, 70, 'outlane:right', 0.08);
    this.add.text(183, 1056, 'IN', this.labelStyle('#42d9e8', 10)).setDepth(5);
    this.add.text(642, 1056, 'IN', this.labelStyle('#ed5cff', 10)).setDepth(5);
    this.add.text(90, 1067, 'OUT', this.labelStyle('#ff4e65', 10)).setDepth(5);
    this.add.text(708, 1067, 'OUT', this.labelStyle('#ff4e65', 10)).setDepth(5);

    // Drain and invisible catch floor.
    this.addSensor(420, 1356, 500, 38, 'drain');
    this.matter.add.rectangle(420, 1390, 700, 30, {
      isStatic: true,
      label: 'catch-floor',
      restitution: 0,
    });

    // Functional inserts.
    this.buildInsert = this.add.circle(440, 577, 21, 0x302205, 1)
      .setStrokeStyle(3, COLORS.amber, 0.85)
      .setDepth(5);
    this.add.text(440, 577, 'J', this.labelStyle('#ffcf7a', 15)).setOrigin(0.5).setDepth(6);

    this.ballSaveText = this.add.text(420, 1278, 'BALL SAVE', {
      fontFamily: 'monospace',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#8cf26b',
      stroke: '#071708',
      strokeThickness: 4,
      letterSpacing: 2,
    }).setOrigin(0.5).setDepth(10).setAlpha(0.2);

    this.tiltBar = this.add.rectangle(440, 1342, 0, 5, COLORS.red, 0.9).setOrigin(0, 0.5).setDepth(12);
  }

  private createBumper(x: number, y: number, radius: number, index: number): void {
    this.matter.add.circle(x, y, radius, {
      isStatic: true,
      restitution: 1.2,
      friction: 0,
      label: `bumper:${index}`,
    });
    this.add.circle(x, y, radius + 8, COLORS.amber, 0.08).setDepth(4);
    const ring = this.add.circle(x, y, radius, 0x19212a, 1)
      .setStrokeStyle(5, index === 1 ? COLORS.orange : COLORS.amber, 0.9)
      .setDepth(5);
    this.add.circle(x, y, radius - 12, index === 1 ? 0x5b2111 : 0x493108, 1)
      .setStrokeStyle(2, COLORS.white, 0.72)
      .setDepth(6);
    this.add.text(x, y, `${index + 1}`, {
      fontFamily: 'monospace',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#fff4d4',
    }).setOrigin(0.5).setDepth(7);
    this.bumperRings.push(ring);
    [0, 120, 240].forEach((angle) => {
      const rad = Phaser.Math.DegToRad(angle + index * 20);
      this.addPost(x + Math.cos(rad) * (radius + 24), y + Math.sin(rad) * (radius + 24), 7, COLORS.steel);
    });
  }

  private createSlingshot(side: FlipperSide, points: Array<{ x: number; y: number }>): void {
    const color = side === 'left' ? COLORS.cyan : COLORS.magenta;
    this.railGraphics.fillStyle(color, 0.12);
    this.railGraphics.fillTriangle(
      points[0].x,
      points[0].y,
      points[1].x,
      points[1].y,
      points[2].x,
      points[2].y,
    );
    this.railGraphics.lineStyle(3, color, 0.74);
    this.railGraphics.strokeTriangle(
      points[0].x,
      points[0].y,
      points[1].x,
      points[1].y,
      points[2].x,
      points[2].y,
    );
    this.addWall(points[0].x, points[0].y, points[1].x, points[1].y, 9, color, 0.72);
    this.addWall(points[1].x, points[1].y, points[2].x, points[2].y, 9, color, 0.72);
    const centerX = (points[0].x + points[1].x + points[2].x) / 3;
    const centerY = (points[0].y + points[1].y + points[2].y) / 3;
    this.addSensor(centerX, centerY, 82, 64, `sling:${side}`, side === 'left' ? -0.12 : 0.12);
  }

  private addWall(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    width: number,
    color: number,
    alpha: number,
    label = 'wall',
  ): MatterBody {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const x = (x1 + x2) / 2;
    const y = (y1 + y2) / 2;

    this.railGraphics.lineStyle(width + 7, color, alpha * 0.12);
    this.railGraphics.lineBetween(x1, y1, x2, y2);
    this.railGraphics.lineStyle(width, color, alpha);
    this.railGraphics.lineBetween(x1, y1, x2, y2);
    this.railGraphics.lineStyle(Math.max(1, width * 0.22), COLORS.white, alpha * 0.78);
    this.railGraphics.lineBetween(x1, y1, x2, y2);

    return this.matter.add.rectangle(x, y, length, width, {
      isStatic: true,
      angle,
      restitution: 0.62,
      friction: 0.03,
      label,
    }) as MatterBody;
  }

  private addPost(x: number, y: number, radius: number, color: number): MatterBody {
    this.add.circle(x, y, radius + 4, color, 0.12).setDepth(4);
    this.add.circle(x, y, radius, 0x13222b, 1)
      .setStrokeStyle(2, color, 0.92)
      .setDepth(8);
    this.add.circle(x - radius * 0.25, y - radius * 0.25, Math.max(2, radius * 0.28), COLORS.white, 0.55).setDepth(9);
    return this.matter.add.circle(x, y, radius, {
      isStatic: true,
      restitution: 0.76,
      friction: 0.02,
      label: 'post',
    }) as MatterBody;
  }

  private addSensor(x: number, y: number, width: number, height: number, label: string, angle = 0): MatterBody {
    return this.matter.add.rectangle(x, y, width, height, {
      isStatic: true,
      isSensor: true,
      angle,
      label,
    }) as MatterBody;
  }

  private createFlippers(): void {
    this.leftFlipper = this.makeFlipper('left', 275, 1196, 0.28, -0.48);
    this.rightFlipper = this.makeFlipper('right', 565, 1196, Math.PI - 0.28, Math.PI + 0.48);
    this.addPost(275, 1196, 13, COLORS.orange);
    this.addPost(565, 1196, 13, COLORS.orange);
  }

  private makeFlipper(
    side: FlipperSide,
    pivotX: number,
    pivotY: number,
    restAngle: number,
    activeAngle: number,
  ): FlipperRig {
    const length = 150;
    const centerX = pivotX + Math.cos(restAngle) * length * 0.5;
    const centerY = pivotY + Math.sin(restAngle) * length * 0.5;
    const sprite = this.matter.add.image(centerX, centerY, 'codex-flipper');
    sprite.setRectangle(150, 30, {
      isStatic: true,
      restitution: 0.22,
      friction: 0.2,
      label: `flipper:${side}`,
    });
    sprite.setDepth(20);
    sprite.setRotation(restAngle);
    if (side === 'right') sprite.setFlipY(true);

    return {
      side,
      pivot: new Phaser.Math.Vector2(pivotX, pivotY),
      length,
      restAngle,
      activeAngle,
      angle: restAngle,
      active: false,
      previousActive: false,
      sprite,
    };
  }

  private createPlunger(): void {
    this.plungerGraphics = this.add.graphics().setDepth(8);
    this.addWall(798, 1282, 844, 1282, 8, COLORS.amber, 0.72, 'plunger-stop');
    this.plungerHandle = this.add.rectangle(TABLE.shooterX, 1310, 34, 58, 0x8f431a, 1)
      .setStrokeStyle(3, COLORS.amber, 0.9)
      .setDepth(12);
    this.add.rectangle(TABLE.shooterX, 1268, 7, 80, COLORS.steel, 0.9).setDepth(9);
  }

  private createPauseOverlay(): void {
    const shade = this.add.rectangle(450, 790, 900, 1220, 0x01050a, 0.76);
    const title = this.add.text(450, 700, 'SIMULATION PAUSED', {
      fontFamily: 'monospace',
      fontSize: '36px',
      fontStyle: 'bold',
      color: '#ffb547',
      stroke: '#241101',
      strokeThickness: 6,
      letterSpacing: 3,
    }).setOrigin(0.5);
    const subtitle = this.add.text(450, 755, 'PRESS P TO RESUME', {
      fontFamily: 'monospace',
      fontSize: '17px',
      color: '#ecfbff',
      letterSpacing: 2,
    }).setOrigin(0.5);
    this.pauseOverlay = this.add.container(0, 0, [shade, title, subtitle]).setDepth(80).setVisible(false);
  }

  private createModeOverlay(): void {
    const shade = this.add.rectangle(450, 760, 630, 238, 0x02070c, 0.97)
      .setStrokeStyle(2, COLORS.cyan, 0.52);
    const accent = this.add.rectangle(450, 654, 540, 4, COLORS.amber, 0.9);
    this.modeOverlayTitle = this.add.text(450, 690, 'CODEX PINBALL', {
      fontFamily: 'monospace',
      fontSize: '34px',
      fontStyle: 'bold',
      color: '#ffc46b',
      stroke: '#2e1602',
      strokeThickness: 6,
      letterSpacing: 4,
    }).setOrigin(0.5);
    this.modeOverlayScore = this.add.text(450, 753, 'HIGH SCORE 0', {
      fontFamily: 'monospace',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ecfbff',
      letterSpacing: 1.4,
    }).setOrigin(0.5);
    this.modeOverlayPrompt = this.add.text(450, 811, 'PRESS ENTER OR TAP START', {
      fontFamily: 'monospace',
      fontSize: '15px',
      color: '#8cf26b',
      letterSpacing: 1.4,
    }).setOrigin(0.5);
    this.modeOverlay = this.add.container(0, 0, [shade, accent, this.modeOverlayTitle, this.modeOverlayScore, this.modeOverlayPrompt])
      .setDepth(70)
      .setVisible(true);
  }

  private bindInputs(): void {
    const keyboard = this.input.keyboard;
    if (!keyboard) return;

    keyboard.addCapture([
      Phaser.Input.Keyboard.KeyCodes.A,
      Phaser.Input.Keyboard.KeyCodes.D,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
      Phaser.Input.Keyboard.KeyCodes.SPACE,
      Phaser.Input.Keyboard.KeyCodes.J,
      Phaser.Input.Keyboard.KeyCodes.L,
      Phaser.Input.Keyboard.KeyCodes.I,
      Phaser.Input.Keyboard.KeyCodes.P,
      Phaser.Input.Keyboard.KeyCodes.F,
      Phaser.Input.Keyboard.KeyCodes.M,
      Phaser.Input.Keyboard.KeyCodes.ESC,
      Phaser.Input.Keyboard.KeyCodes.ENTER,
    ]);

    this.keys = keyboard.addKeys({
      leftA: Phaser.Input.Keyboard.KeyCodes.A,
      leftArrow: Phaser.Input.Keyboard.KeyCodes.LEFT,
      rightD: Phaser.Input.Keyboard.KeyCodes.D,
      rightArrow: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      launch: Phaser.Input.Keyboard.KeyCodes.SPACE,
      nudgeLeft: Phaser.Input.Keyboard.KeyCodes.J,
      nudgeRight: Phaser.Input.Keyboard.KeyCodes.L,
      nudgeUp: Phaser.Input.Keyboard.KeyCodes.I,
    }) as KeyMap;

    const firstPress = (event: KeyboardEvent, action: () => void): void => {
      if (!event.repeat) action();
    };

    keyboard.on('keydown-ENTER', (event: KeyboardEvent) => firstPress(event, () => {
      this.audio.unlock();
      this.startNewGame();
    }));
    keyboard.on('keydown-P', (event: KeyboardEvent) => firstPress(event, () => this.togglePause()));
    keyboard.on('keydown-ESC', (event: KeyboardEvent) => firstPress(event, () => {
      if (this.paused) this.togglePause();
    }));
    keyboard.on('keydown-F', (event: KeyboardEvent) => firstPress(event, () => this.toggleFullscreen()));
    keyboard.on('keydown-M', (event: KeyboardEvent) => firstPress(event, () => this.toggleMute()));
    keyboard.on('keydown-SPACE', (event: KeyboardEvent) => firstPress(event, () => this.beginPlungerCharge()));
    keyboard.on('keyup-SPACE', () => this.releasePlunger());
    keyboard.on('keydown-J', (event: KeyboardEvent) => firstPress(event, () => this.nudge(-1, 0)));
    keyboard.on('keydown-L', (event: KeyboardEvent) => firstPress(event, () => this.nudge(1, 0)));
    keyboard.on('keydown-I', (event: KeyboardEvent) => firstPress(event, () => this.nudge(0, -1)));

    const releaseInputs = (): void => this.releaseActiveInputs();
    const handleVisibility = (): void => {
      this.releaseActiveInputs();
      if (document.hidden && this.mode === 'PLAYING' && !this.paused) this.togglePause();
    };
    window.addEventListener('blur', releaseInputs);
    document.addEventListener('visibilitychange', handleVisibility);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('blur', releaseInputs);
      document.removeEventListener('visibilitychange', handleVisibility);
    });
  }

  private bindCollisions(): void {
    this.matter.world.on('collisionstart', (event: Phaser.Physics.Matter.Events.CollisionStartEvent) => {
      for (const pair of event.pairs) {
        const ballA = this.bodyToBall.get(pair.bodyA.id);
        const ballB = this.bodyToBall.get(pair.bodyB.id);
        if (ballA) this.handleBallCollision(ballA, pair.bodyB);
        if (ballB) this.handleBallCollision(ballB, pair.bodyA);
      }
    });
  }

  private handleBallCollision(ball: BallData, otherBody: MatterBody): void {
    if (ball.pendingRemoval || this.mode !== 'PLAYING') return;
    const label = otherBody.label ?? '';

    if (label === 'shooter:exit') {
      const body = ball.sprite.body as MatterBody;
      if (body.velocity.y < -1) {
        this.schedule(1, () => {
          if (this.balls.has(ball.id) && ball.sprite.x > TABLE.playRight && ball.sprite.y < 410) {
            ball.sprite.setVelocity(-10.5, 3.2);
          }
        });
        this.logEvent('SHOOTER GATE OPEN');
        this.showAlert('BALL DEPLOYED TO PLAYFIELD', 850);
      }
      return;
    }
    if (label.startsWith('bumper:')) {
      this.hitBumper(ball, Number(label.split(':')[1]));
      return;
    }
    if (label.startsWith('drop:')) {
      this.hitDropTarget(Number(label.split(':')[1]));
      return;
    }
    if (label.startsWith('eval:')) {
      this.hitEvalTarget(Number(label.split(':')[1]));
      return;
    }
    if (label.startsWith('terminal:')) {
      this.hitTerminalLane(Number(label.split(':')[1]));
      return;
    }
    if (label.startsWith('swarm:')) {
      this.hitSwarmLane(Number(label.split(':')[1]));
      return;
    }
    if (label === 'spinner') {
      this.hitSpinner(ball);
      return;
    }
    if (label === 'saucer:context') {
      this.captureContextCore(ball);
      return;
    }
    if (label === 'lock:merge') {
      this.captureMergeLock(ball);
      return;
    }
    if (label.startsWith('ramp:')) {
      const [, side, phase] = label.split(':') as [string, RampSide, 'entry' | 'exit'];
      this.handleRamp(ball, side, phase);
      return;
    }
    if (label.startsWith('orbit:')) {
      this.handleOrbit(ball, label.split(':')[1]);
      return;
    }
    if (label.startsWith('sling:')) {
      this.hitSlingshot(ball, label.endsWith('left') ? 'left' : 'right');
      return;
    }
    if (label.startsWith('inlane:')) {
      this.award(650, `${label.endsWith('left') ? 'LEFT' : 'RIGHT'} INLANE`);
      this.ballBonus += 250;
      return;
    }
    if (label.startsWith('outlane:')) {
      this.logEvent(label.toUpperCase());
      this.showAlert('OUTLANE DANGER', 750);
      return;
    }
    if (label.startsWith('flipper:')) {
      const side: FlipperSide = label.endsWith('left') ? 'left' : 'right';
      this.flipperImpulse(ball, side);
      return;
    }
    if (label === 'drain') {
      this.handleDrain(ball);
    }
  }

  private advanceState(delta: number): void {
    this.simTime += delta;
    this.processScheduledActions();

    if (this.mode === 'PLAYING') {
      if (this.agentModeMs > 0) this.agentModeMs = Math.max(0, this.agentModeMs - delta);
      if (this.shipItMs > 0) this.shipItMs = Math.max(0, this.shipItMs - delta);
      if (this.ballSaveMs > 0) this.ballSaveMs = Math.max(0, this.ballSaveMs - delta);
      this.tiltMeter = Math.max(0, this.tiltMeter - delta * 0.012);
      if (this.comboDeadline > 0 && this.simTime > this.comboDeadline) this.comboCount = 0;

      this.updateFlippers(delta);
      this.updatePlunger(delta);
      this.updateBalls(delta);
    } else {
      this.updateFlippers(delta, true);
    }

    this.spinnerVelocity *= Math.pow(0.987, delta / 16.667);
  }

  private processScheduledActions(): void {
    if (this.scheduled.length === 0) return;
    const ready = this.scheduled.filter((item) => item.at <= this.simTime);
    this.scheduled = this.scheduled.filter((item) => item.at > this.simTime);
    ready.forEach((item) => item.action());
  }

  private schedule(delay: number, action: () => void): void {
    this.scheduled.push({ at: this.simTime + delay, action });
    this.scheduled.sort((a, b) => a.at - b.at);
  }

  private updateFlippers(delta: number, forceRest = false): void {
    if (!this.keys) return;
    const locked = forceRest || this.tilted || this.mode !== 'PLAYING';
    const leftDown = !locked && (this.keys.leftA.isDown || this.keys.leftArrow.isDown || this.touchLeftDown);
    const rightDown = !locked && (this.keys.rightD.isDown || this.keys.rightArrow.isDown || this.touchRightDown);
    this.animateFlipper(this.leftFlipper, leftDown, delta);
    this.animateFlipper(this.rightFlipper, rightDown, delta);
  }

  private animateFlipper(flipper: FlipperRig, active: boolean, delta: number): void {
    flipper.previousActive = flipper.active;
    flipper.active = active;
    const target = active ? flipper.activeAngle : flipper.restAngle;
    const speed = active ? 0.021 : 0.014;
    const maxStep = speed * delta;
    flipper.angle = Phaser.Math.Angle.RotateTo(flipper.angle, target, maxStep);

    const x = flipper.pivot.x + Math.cos(flipper.angle) * flipper.length * 0.5;
    const y = flipper.pivot.y + Math.sin(flipper.angle) * flipper.length * 0.5;
    flipper.sprite.setPosition(x, y);
    flipper.sprite.setRotation(flipper.angle);

    if (active && !flipper.previousActive) {
      this.audio.flipper();
      this.logEvent(`${flipper.side.toUpperCase()} FLIPPER`);
      this.kickNearbyBalls(flipper);
    }
  }

  private kickNearbyBalls(flipper: FlipperRig): void {
    const tip = new Phaser.Math.Vector2(
      flipper.pivot.x + Math.cos(flipper.angle) * flipper.length,
      flipper.pivot.y + Math.sin(flipper.angle) * flipper.length,
    );
    for (const ball of this.balls.values()) {
      const position = new Phaser.Math.Vector2(ball.sprite.x, ball.sprite.y);
      const measuredDistance = Phaser.Geom.Line.GetShortestDistance(
        new Phaser.Geom.Line(flipper.pivot.x, flipper.pivot.y, tip.x, tip.y),
        position,
      );
      const distance = typeof measuredDistance === 'number' ? measuredDistance : Number.POSITIVE_INFINITY;
      if (distance < 42 && position.y > flipper.pivot.y - 75 && position.y < flipper.pivot.y + 60) {
        const horizontal = flipper.side === 'left' ? 8.5 : -8.5;
        const body = ball.sprite.body as MatterBody;
        ball.sprite.setVelocity(
          Phaser.Math.Clamp(body.velocity.x * 0.35 + horizontal, -20, 20),
          Phaser.Math.Clamp(body.velocity.y * 0.2 - 18.5, -25, 12),
        );
      }
    }
  }

  private flipperImpulse(ball: BallData, side: FlipperSide): void {
    const flipper = side === 'left' ? this.leftFlipper : this.rightFlipper;
    if (!flipper.active || this.tilted) return;
    const horizontal = side === 'left' ? 7.2 : -7.2;
    const body = ball.sprite.body as MatterBody;
    ball.sprite.setVelocity(
      Phaser.Math.Clamp(body.velocity.x * 0.42 + horizontal, -21, 21),
      Phaser.Math.Clamp(body.velocity.y - 10.5, -25, 18),
    );
  }

  private updatePlunger(delta: number): void {
    if (!this.plungerCharging) return;
    if (!this.getPlungerBall()) {
      this.plungerCharging = false;
      this.plungerPower = 0;
      return;
    }
    this.plungerPower = Math.min(100, this.plungerPower + delta * 0.1);
  }

  private beginPlungerCharge(): void {
    this.audio.unlock();
    if (this.paused || this.mode !== 'PLAYING' || this.tilted) return;
    if (!this.getPlungerBall()) return;
    this.plungerCharging = true;
    this.plungerPower = Math.max(this.plungerPower, 8);
    this.showAlert('PLUNGER CHARGING', 700);
  }

  private releasePlunger(): void {
    if (!this.plungerCharging) return;
    const ball = this.getPlungerBall();
    const power = Math.max(28, this.plungerPower);
    this.plungerCharging = false;
    this.plungerPower = 0;
    if (!ball || this.mode !== 'PLAYING' || this.paused) return;

    const speed = 14.5 + power * 0.14;
    ball.sprite.setStatic(false);
    ball.sprite.setVelocity(0, -speed);
    this.ballSaveMs = Math.max(this.ballSaveMs, 8000);
    this.showAlert(`LAUNCH POWER ${Math.round(power)}%`, 1200);
    this.logEvent(`BALL LAUNCHED ${Math.round(power)}%`);
    this.sparkBurst(TABLE.shooterX, 1265, 11, COLORS.amber);
    this.audio.ramp();
  }

  private getPlungerBall(): BallData | undefined {
    return [...this.balls.values()].find((ball) => ball.sprite.x > 795 && ball.sprite.y > 1130 && !ball.pendingRemoval);
  }

  private releaseActiveInputs(): void {
    this.touchLeftDown = false;
    this.touchRightDown = false;
    this.plungerCharging = false;
    this.plungerPower = 0;
    this.input.keyboard?.resetKeys();
  }

  private setTouchFlipper(side: FlipperSide, active: boolean): void {
    if (active) this.audio.unlock();
    if (side === 'left') {
      this.touchLeftDown = active;
    } else {
      this.touchRightDown = active;
    }
  }

  private nudgeDirection(direction: NudgeDirection): void {
    if (direction === 'left') this.nudge(-1, 0);
    if (direction === 'right') this.nudge(1, 0);
    if (direction === 'up') this.nudge(0, -1);
  }

  private updateBalls(delta: number): void {
    for (const ball of this.balls.values()) {
      if (ball.pendingRemoval) continue;
      const body = ball.sprite.body as MatterBody;
      const speed = Math.hypot(body.velocity.x, body.velocity.y);
      if (speed > 25) {
        const factor = 25 / speed;
        ball.sprite.setVelocity(body.velocity.x * factor, body.velocity.y * factor);
      }

      const inPlunger = ball.sprite.x > 790 && ball.sprite.y > 1090;
      if (!inPlunger && speed < 0.28 && ball.sprite.y < 1230) {
        ball.lowSpeedMs += delta;
        if (ball.lowSpeedMs > 2600) {
          const direction = ball.sprite.x < 430 ? 1 : -1;
          ball.sprite.setVelocity(direction * 1.2, 2.6);
          ball.lowSpeedMs = 0;
          this.logEvent('AUTO-UNSTICK PULSE');
        }
      } else {
        ball.lowSpeedMs = 0;
      }

      if (ball.sprite.y > 1410 || ball.sprite.x < -60 || ball.sprite.x > 960) {
        this.handleDrain(ball);
      }
    }
  }

  private updateVisuals(delta: number): void {
    const pulse = this.reducedMotion ? 0.72 : 0.55 + Math.sin(this.simTime * 0.009) * 0.35;
    const fastPulse = this.reducedMotion ? 0.72 : 0.55 + Math.sin(this.simTime * 0.022) * 0.42;

    this.spinnerBlade.rotation += this.spinnerVelocity * (delta / 1000);
    this.terminalInserts.forEach((insert, index) => {
      const lit = this.terminalLanes[index];
      insert.setFillStyle(lit ? COLORS.cyan : 0x13323c, lit ? 0.86 : 1);
      insert.setAlpha(lit ? 0.78 + pulse * 0.22 : 0.72);
    });
    this.swarmInserts.forEach((insert, index) => {
      const lit = this.swarmLanes[index];
      insert.setFillStyle(lit ? COLORS.lime : 0x17331b, lit ? 0.88 : 1);
      insert.setAlpha(this.agentModeMs > 0 ? 0.55 + fastPulse * 0.45 : lit ? 1 : 0.55);
    });
    this.dropTargets.forEach((target) => {
      target.glow.setAlpha(target.dropped ? 0.02 : this.agentModeMs > 0 ? 0.22 + fastPulse * 0.22 : 0.12);
    });
    this.evalTargets.forEach((target) => {
      target.glow.setAlpha(target.lit ? 0.42 + fastPulse * 0.32 : 0.08);
    });

    const buildPulse = this.buildJackpotLit || this.shipItMs > 0;
    this.buildInsert.setFillStyle(buildPulse ? COLORS.amber : 0x302205, buildPulse ? 0.9 : 1);
    this.buildInsert.setScale(buildPulse ? 1 + fastPulse * 0.1 : 1);
    this.rampInserts.left.setFillStyle(this.shipItMs > 0 ? COLORS.amber : COLORS.cyan, this.shipItMs > 0 ? 0.9 : 0.35 + pulse * 0.35);
    this.rampInserts.right.setFillStyle(this.shipItMs > 0 ? COLORS.amber : COLORS.magenta, this.shipItMs > 0 ? 0.9 : 0.35 + pulse * 0.35);
    this.lockRing.setStrokeStyle(4, this.tokenMultiball ? COLORS.lime : COLORS.amber, 0.65 + fastPulse * 0.3);
    this.contextRing.setStrokeStyle(4, COLORS.cyan, 0.55 + pulse * 0.38);
    this.ballSaveText.setAlpha(this.ballSaveMs > 0 ? 0.5 + fastPulse * 0.5 : 0.16);
    this.jackpotBanner.setAlpha(this.buildJackpotLit ? 0.35 + fastPulse * 0.65 : 0);

    this.plungerGraphics.clear();
    this.plungerGraphics.fillStyle(0x07131d, 0.9);
    this.plungerGraphics.fillRoundedRect(805, 1117, 32, 150, 9);
    this.plungerGraphics.lineStyle(2, COLORS.amber, 0.65);
    this.plungerGraphics.strokeRoundedRect(805, 1117, 32, 150, 9);
    const gaugeHeight = 136 * (this.plungerPower / 100);
    this.plungerGraphics.fillStyle(this.plungerPower > 80 ? COLORS.red : COLORS.amber, 0.92);
    this.plungerGraphics.fillRoundedRect(812, 1258 - gaugeHeight, 18, gaugeHeight, 5);
    this.plungerHandle.y = 1310 + this.plungerPower * 0.25;

    const tiltWidth = Phaser.Math.Clamp(this.tiltMeter / 100, 0, 1) * 260;
    this.tiltBar.width = tiltWidth;
    this.tiltBar.setFillStyle(this.tiltMeter > 72 ? COLORS.red : COLORS.orange, 0.9);
  }

  private hitBumper(ball: BallData, index: number): void {
    const bumper = this.bumperRings[index];
    const center = new Phaser.Math.Vector2(bumper.x, bumper.y);
    const ballPosition = new Phaser.Math.Vector2(ball.sprite.x, ball.sprite.y);
    const direction = ballPosition.clone().subtract(center).normalize();
    if (!Number.isFinite(direction.x) || direction.lengthSq() === 0) direction.set(0.2, -1);
    const body = ball.sprite.body as MatterBody;
    ball.sprite.setVelocity(direction.x * 10.5 + body.velocity.x * 0.32, direction.y * 10.5 - 1.5);

    const value = 1000 + index * 250;
    this.award(value, `TOKEN BUMPER ${index + 1}`);
    this.ballBonus += 250;
    this.audio.bumper();
    this.sparkBurst(bumper.x, bumper.y, 12, index === 1 ? COLORS.orange : COLORS.amber);
    this.tweens.add({
      targets: bumper,
      scaleX: 1.22,
      scaleY: 1.22,
      alpha: 1,
      duration: 55,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private hitDropTarget(index: number): void {
    const target = this.dropTargets[index];
    if (!target || target.dropped) return;
    target.dropped = true;
    target.body.isSensor = true;
    target.plate.setFillStyle(0x071116, 0.75).setAlpha(0.42).setY(target.y + 9);
    target.glow.setAlpha(0);
    target.text.setAlpha(0.28).setY(target.y + 9);
    this.award(1800, `CODEX ${target.letter}`);
    this.ballBonus += 400;
    this.audio.target();
    this.sparkBurst(target.x, target.y, 9, COLORS.cyan);

    if (this.dropTargets.every((item) => item.dropped)) {
      this.startAgentMode();
    }
  }

  private resetDropTargets(): void {
    this.dropTargets.forEach((target) => {
      target.dropped = false;
      target.body.isSensor = false;
      target.plate.setFillStyle(0x102d37, 1).setAlpha(1).setY(target.y);
      target.text.setAlpha(1).setY(target.y - 1);
    });
  }

  private startAgentMode(): void {
    this.agentModeMs = 20000;
    this.swarmLanes = [false, false, false];
    this.award(15000, 'AGENT MODE START', true);
    this.showAlert('AGENT MODE // SWARM LANES 2X', 2200);
    this.audio.jackpot();
    this.majorImpact(0.004, 180);
    this.sparkBurst(433, 785, 40, COLORS.lime);
    this.schedule(1300, () => this.resetDropTargets());
  }

  private hitTerminalLane(index: number): void {
    if (this.terminalLanes[index]) return;
    this.terminalLanes[index] = true;
    this.award(1500, `TERMINAL T${index + 1}`);
    this.ballBonus += 350;
    this.audio.rollover();
    this.sparkBurst(TERMINAL_POSITIONS[index].x, TERMINAL_POSITIONS[index].y, 8, COLORS.cyan);

    if (this.terminalLanes.every(Boolean)) {
      this.buildJackpotLit = true;
      this.award(7500, 'BUILD PIPELINE READY', true);
      this.showAlert('BUILD JACKPOT LIT // SHOOT A RAMP', 2600);
      this.audio.jackpot();
    }
  }

  private hitSwarmLane(index: number): void {
    const base = this.agentModeMs > 0 ? 3500 : 550;
    this.award(base, `SWARM LANE ${index + 1}`);
    this.audio.rollover();
    this.swarmLanes[index] = true;
    this.sparkBurst(SWARM_POSITIONS[index].x, SWARM_POSITIONS[index].y, 7, COLORS.lime);

    if (this.agentModeMs > 0 && this.swarmLanes.every(Boolean)) {
      this.award(12000, 'AGENT SWARM COMPLETE', true);
      this.swarmLanes = [false, false, false];
      this.showAlert('SWARM COMPILED // +12K', 1600);
    }
  }

  private hitEvalTarget(index: number): void {
    const target = this.evalTargets[index];
    if (!target) return;
    this.audio.target();
    this.sparkBurst(target.x, target.y, 10, COLORS.orange);
    this.award(target.lit ? 600 : 2200, target.lit ? 'EVAL RECHECK' : `EVAL GATE ${index + 1}`);

    if (!target.lit) {
      target.lit = true;
      target.plate.setFillStyle(COLORS.orange, 0.92);
      this.gateProgress += 1;
      this.ballBonus += 500;
    }

    if (this.gateProgress >= 3) {
      this.award(12500, 'EVAL GATE PASSED', true);
      this.bonusMultiplier = Math.min(5, this.bonusMultiplier + 1);
      this.showAlert(`GATE PASSED // BONUS X${this.bonusMultiplier}`, 2200);
      this.audio.jackpot();
      this.schedule(900, () => this.resetEvalGate());
    }
  }

  private resetEvalGate(): void {
    this.gateProgress = 0;
    this.evalTargets.forEach((target) => {
      target.lit = false;
      target.plate.setFillStyle(0x3a160c, 1);
    });
  }

  private hitSpinner(ball: BallData): void {
    const body = ball.sprite.body as MatterBody;
    const speed = Math.hypot(body.velocity.x, body.velocity.y);
    const spins = Math.max(1, Math.min(6, Math.round(speed / 3.5)));
    this.contextSpins += spins;
    this.spinnerVelocity += 9 + spins * 2.5;
    this.award(350 * spins, `CONTEXT SPINNER x${spins}`);
    this.ballBonus += 100 * spins;
    this.audio.spinner();
    this.sparkBurst(111, 650, 5 + spins, COLORS.lime);
  }

  private captureContextCore(ball: BallData): void {
    if (this.simTime - ball.lastSaucerAt < 1500 || ball.pendingRemoval) return;
    ball.lastSaucerAt = this.simTime;
    ball.sprite.setStatic(true);
    ball.sprite.setPosition(193, 867);
    ball.sprite.setVelocity(0, 0);
    this.award(this.agentModeMs > 0 ? 7000 : 2800, 'CONTEXT CORE');
    this.showAlert('CONTEXT CORE // CACHE WARM', 1300);
    this.audio.lock();
    this.sparkBurst(193, 867, 18, COLORS.cyan);
    this.schedule(720, () => {
      if (!this.balls.has(ball.id) || ball.pendingRemoval) return;
      ball.sprite.setStatic(false);
      ball.sprite.setPosition(193, 836);
      ball.sprite.setVelocity(7.3, -11.5);
    });
  }

  private captureMergeLock(ball: BallData): void {
    if (this.simTime - ball.lastLockAt < 1700 || ball.pendingRemoval || this.tokenMultiball) return;
    ball.lastLockAt = this.simTime;
    ball.sprite.setStatic(true);
    ball.sprite.setPosition(700, 875);
    ball.sprite.setVelocity(0, 0);
    this.audio.lock();
    this.sparkBurst(700, 875, 20, COLORS.amber);
    this.lockedBalls += 1;
    this.award(5000 * this.lockedBalls, `MERGE LOCK ${this.lockedBalls}/2`, true);
    this.showAlert(`BALL LOCKED ${this.lockedBalls}/2`, 1700);

    this.schedule(620, () => this.removeBall(ball));
    if (this.lockedBalls >= 2) {
      this.schedule(1050, () => this.startTokenMultiball());
    } else {
      this.schedule(1150, () => {
        if (this.mode === 'PLAYING' && this.balls.size === 0) this.spawnBall(true);
      });
    }
  }

  private startTokenMultiball(): void {
    if (this.mode !== 'PLAYING') return;
    this.lockedBalls = 0;
    this.tokenMultiball = true;
    this.multiballJackpots = 0;
    this.ballSaveMs = Math.max(this.ballSaveMs, 6500);
    this.award(20000, 'TOKEN MULTIBALL', true);
    this.showAlert('TOKEN MULTIBALL // RAMPS ARE JACKPOTS', 2600);
    this.audio.jackpot();
    this.majorImpact(0.006, 240);
    this.sparkBurst(700, 875, 55, COLORS.amber);
    const first = this.spawnBall(false, 688, 846);
    const second = this.spawnBall(false, 712, 846);
    first.sprite.setVelocity(-8.2, -13.4);
    second.sprite.setVelocity(7.5, -12.6);
  }

  private handleRamp(ball: BallData, side: RampSide, phase: 'entry' | 'exit'): void {
    if (phase === 'entry') {
      const body = ball.sprite.body as MatterBody;
      if (body.velocity.y < 1.5) {
        ball.rampArmed[side] = this.simTime + 4200;
        this.showAlert(`${side.toUpperCase()} PIPELINE ENTRY`, 650);
      }
      return;
    }

    if (ball.rampArmed[side] < this.simTime) return;
    ball.rampArmed[side] = 0;
    const combo = this.registerCombo();
    let value = 6000 + combo * 1800;
    let label = `${side.toUpperCase()} RAMP COMBO x${combo}`;

    if (this.tokenMultiball) {
      this.multiballJackpots += 1;
      value += 15000 + this.multiballJackpots * 2500;
      label = `TOKEN JACKPOT ${this.multiballJackpots}`;
      this.majorImpact(0.004, 150);
    }
    if (this.shipItMs > 0) {
      value += 22000;
      label = 'SHIP IT JACKPOT';
      this.majorImpact(0.006, 220);
    }

    this.award(value, label, true);
    this.audio.ramp();
    this.sparkBurst(side === 'left' ? 335 : 542, side === 'left' ? 620 : 596, 22, side === 'left' ? COLORS.cyan : COLORS.magenta);

    if (this.buildJackpotLit) {
      this.collectBuildJackpot();
    }
  }

  private collectBuildJackpot(): void {
    this.buildJackpotLit = false;
    this.terminalLanes = [false, false, false];
    this.shipItMs = 15000;
    this.award(30000, 'BUILD JACKPOT // SHIP IT', true);
    this.showAlert('SHIP IT MODE // ALL PIPELINES PAY', 2600);
    this.audio.jackpot();
    this.majorImpact(0.008, 280);
    this.sparkBurst(440, 577, 65, COLORS.amber);
  }

  private handleOrbit(ball: BallData, phase: string): void {
    const body = ball.sprite.body as MatterBody;
    if (phase === 'entry' && body.velocity.y < 1) {
      ball.orbitStage = 1;
      return;
    }
    if (phase === 'top' && ball.orbitStage === 1) {
      ball.orbitStage = 2;
      return;
    }
    if (phase === 'exit' && ball.orbitStage === 2) {
      ball.orbitStage = 0;
      const combo = this.registerCombo();
      let value = 8500 + combo * 2200;
      let label = `ORBIT CHAIN x${combo}`;
      if (this.shipItMs > 0) {
        value += 20000;
        label = 'SHIP IT ORBIT JACKPOT';
      }
      this.award(value, label, true);
      this.audio.ramp();
      this.sparkBurst(224, 304, 22, COLORS.lime);
    }
  }

  private registerCombo(): number {
    if (this.simTime <= this.comboDeadline) {
      this.comboCount = Math.min(6, this.comboCount + 1);
    } else {
      this.comboCount = 1;
    }
    this.comboDeadline = this.simTime + 5000;
    return this.comboCount;
  }

  private hitSlingshot(ball: BallData, side: FlipperSide): void {
    const xKick = side === 'left' ? 6.6 : -6.6;
    const body = ball.sprite.body as MatterBody;
    ball.sprite.setVelocity(
      Phaser.Math.Clamp(body.velocity.x * 0.35 + xKick, -18, 18),
      Phaser.Math.Clamp(body.velocity.y - 7.8, -20, 18),
    );
    this.award(350, `${side.toUpperCase()} SLING`);
    this.audio.target();
    this.sparkBurst(side === 'left' ? 260 : 580, 1080, 9, side === 'left' ? COLORS.cyan : COLORS.magenta);
  }

  private nudge(xDirection: number, yDirection: number): void {
    this.audio.unlock();
    if (this.mode !== 'PLAYING' || this.paused || this.tilted) return;
    for (const ball of this.balls.values()) {
      const body = ball.sprite.body as MatterBody;
      ball.sprite.setVelocity(
        body.velocity.x + xDirection * 1.8,
        body.velocity.y + yDirection * 1.55,
      );
    }

    this.tiltMeter += yDirection < 0 ? 31 : 27;
    if (!this.reducedMotion) this.cameras.main.shake(70, 0.0016);
    this.logEvent(`NUDGE ${xDirection < 0 ? 'LEFT' : xDirection > 0 ? 'RIGHT' : 'UP'}`);

    if (this.tiltMeter >= 100) {
      this.triggerTilt();
    } else if (this.tiltMeter >= 68 && this.tiltWarnings < 2) {
      this.tiltWarnings = 2;
      this.showAlert('DANGER // FINAL TILT WARNING', 1600);
      this.audio.target();
    } else if (this.tiltMeter >= 38 && this.tiltWarnings < 1) {
      this.tiltWarnings = 1;
      this.showAlert('TILT WARNING // EASY, OPERATOR', 1500);
      this.audio.target();
    }
  }

  private triggerTilt(): void {
    this.tilted = true;
    this.tiltMeter = 100;
    this.showAlert('TILT // FLIPPERS LOCKED', 999999);
    this.audio.tilt();
    this.majorImpact(0.009, 280);
    this.logEvent('TILT LOCKOUT');
    this.schedule(900, () => {
      for (const ball of this.balls.values()) {
        const body = ball.sprite.body as MatterBody;
        ball.sprite.setVelocity(body.velocity.x * 0.25, 12);
      }
    });
  }

  private spawnBall(isReplacement: boolean, x = TABLE.shooterX, y = 1247): BallData {
    const id = this.nextBallId;
    this.nextBallId += 1;
    const sprite = this.matter.add.image(x, y, 'codex-ball');
    sprite.setCircle(13, {
      restitution: 0.76,
      friction: 0.012,
      frictionAir: 0.0035,
      density: 0.0027,
      label: `ball:${id}`,
    });
    sprite.setDepth(30);
    sprite.setBounce(0.76);
    sprite.setFriction(0.012, 0.003, 0.004);
    const body = sprite.body as MatterBody;
    body.label = `ball:${id}`;
    const servedToShooter = x > 795 && y > 1130;
    if (servedToShooter) {
      sprite.setStatic(true);
      sprite.setPosition(TABLE.shooterX, y);
    }

    const ball: BallData = {
      id,
      sprite,
      bodyId: body.id,
      orbitStage: 0,
      rampArmed: { left: 0, right: 0 },
      lastSaucerAt: -99999,
      lastLockAt: -99999,
      lowSpeedMs: 0,
      pendingRemoval: false,
    };
    this.balls.set(id, ball);
    this.bodyToBall.set(body.id, ball);

    this.logEvent(isReplacement ? 'REPLACEMENT BALL SERVED' : 'BALL SERVED');
    return ball;
  }

  private removeBall(ball: BallData): void {
    if (ball.pendingRemoval && !this.balls.has(ball.id)) return;
    ball.pendingRemoval = true;
    this.bodyToBall.delete(ball.bodyId);
    this.balls.delete(ball.id);
    ball.sprite.destroy();
  }

  private handleDrain(ball: BallData): void {
    if (ball.pendingRemoval) return;
    ball.pendingRemoval = true;
    this.audio.drain();
    this.sparkBurst(ball.sprite.x, Math.min(1355, ball.sprite.y), 14, COLORS.red);
    this.removeBall(ball);

    if (this.balls.size > 0) {
      if (this.tokenMultiball && this.balls.size === 1) {
        this.tokenMultiball = false;
        this.showAlert('TOKEN MULTIBALL ENDED', 1500);
        this.logEvent('MULTIBALL ENDED');
      }
      return;
    }

    if (this.ballSaveMs > 0 && !this.ballSaveUsed && !this.tilted) {
      this.ballSaveUsed = true;
      this.showAlert('BALL SAVED // REDEPLOYING', 1700);
      this.logEvent('BALL SAVE');
      this.schedule(760, () => {
        if (this.mode === 'PLAYING' && this.balls.size === 0) this.spawnBall(true);
      });
      return;
    }

    this.endBall();
  }

  private endBall(): void {
    if (this.mode !== 'PLAYING') return;
    this.mode = 'BONUS';
    this.plungerCharging = false;
    this.agentModeMs = 0;
    this.shipItMs = 0;
    this.tokenMultiball = false;
    const bonus = Math.round((this.ballBonus + this.contextSpins * 150 + this.gateProgress * 1000) * this.bonusMultiplier);
    this.lastBallBonusAward = bonus;
    this.score += bonus;
    this.persistHighScore();
    this.showAlert(`END OF BALL BONUS ${this.formatScore(bonus)}  x${this.bonusMultiplier}`, 999999);
    this.logEvent(`END BALL BONUS ${bonus}`);

    this.schedule(2600, () => {
      if (this.ballNumber >= this.totalBalls) {
        this.gameOver();
      } else {
        this.ballNumber += 1;
        this.prepareNextBall();
      }
    });
  }

  private prepareNextBall(): void {
    this.mode = 'PLAYING';
    this.tilted = false;
    this.tiltMeter = 0;
    this.tiltWarnings = 0;
    this.ballBonus = 0;
    this.ballSaveUsed = false;
    this.ballSaveMs = 0;
    this.comboCount = 0;
    this.comboDeadline = 0;
    this.resetDropTargets();
    this.swarmLanes = [false, false, false];
    this.showAlert(`BALL ${this.ballNumber} // READY`, 1700);
    this.spawnBall(false);
  }

  private gameOver(): void {
    this.mode = 'GAME_OVER';
    this.persistHighScore();
    this.showAlert('GAME OVER // PRESS ENTER TO RESTART', 999999);
    this.logEvent(`GAME OVER ${this.score}`);
    this.majorImpact(0.003, 160);
  }

  private startNewGame(): void {
    this.releaseActiveInputs();
    if (this.paused) this.togglePause();
    for (const ball of [...this.balls.values()]) this.removeBall(ball);
    this.scheduled = [];
    this.mode = 'PLAYING';
    this.score = 0;
    this.ballNumber = 1;
    this.bonusMultiplier = 1;
    this.ballBonus = 0;
    this.ballSaveMs = 0;
    this.ballSaveUsed = false;
    this.tilted = false;
    this.tiltMeter = 0;
    this.tiltWarnings = 0;
    this.terminalLanes = [false, false, false];
    this.swarmLanes = [false, false, false];
    this.gateProgress = 0;
    this.buildJackpotLit = false;
    this.agentModeMs = 0;
    this.shipItMs = 0;
    this.lockedBalls = 0;
    this.tokenMultiball = false;
    this.multiballJackpots = 0;
    this.contextSpins = 0;
    this.spinnerVelocity = 0;
    this.comboCount = 0;
    this.comboDeadline = 0;
    this.currentEvents = [];
    this.lastBallBonusAward = 0;
    this.resetDropTargets();
    this.resetEvalGate();
    this.showAlert('BALL 1 // HOLD SPACE TO LAUNCH', 2600);
    this.logEvent('NEW GAME');
    this.spawnBall(false);
  }

  private togglePause(): void {
    if (this.mode === 'ATTRACT' || this.mode === 'GAME_OVER') return;
    this.paused = !this.paused;
    if (this.paused) this.releaseActiveInputs();
    this.matter.world.enabled = !this.paused;
    this.pauseOverlay.setVisible(this.paused);
    this.showAlert(this.paused ? 'SIMULATION PAUSED' : 'SIMULATION RESUMED', 1100);
  }

  private toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    this.showAlert(muted ? 'AUDIO MUTED' : 'AUDIO ONLINE', 1400);
    return muted;
  }

  private toggleFullscreen(): void {
    if (this.scale.isFullscreen) {
      this.scale.stopFullscreen();
    } else {
      this.scale.startFullscreen();
    }
  }

  private award(points: number, reason: string, major = false): void {
    if (this.mode !== 'PLAYING' || this.tilted) return;
    const modeMultiplier = this.agentModeMs > 0 && !reason.startsWith('AGENT MODE') ? 2 : 1;
    const value = Math.round(points * modeMultiplier);
    this.score += value;
    this.persistHighScore();
    this.logEvent(`${reason} +${value}`);
    this.showAlert(`${reason}  +${this.formatScore(value)}`, major ? 1750 : 900);
    this.floatScore(value, major);
  }

  private floatScore(points: number, major: boolean): void {
    const text = this.add.text(440, major ? 650 : 720, `+${this.formatScore(points)}`, {
      fontFamily: 'monospace',
      fontSize: major ? '30px' : '20px',
      fontStyle: 'bold',
      color: major ? '#ffcf76' : '#ecfbff',
      stroke: '#03090d',
      strokeThickness: 5,
    }).setOrigin(0.5).setDepth(60);
    this.tweens.add({
      targets: text,
      y: text.y - 58,
      alpha: 0,
      duration: major ? 1000 : 650,
      ease: 'Cubic.easeOut',
      onComplete: () => text.destroy(),
    });
  }

  private showAlert(message: string, duration: number): void {
    this.alertMessage = message;
    this.alertUntil = this.simTime + duration;
  }

  private logEvent(event: string): void {
    this.currentEvents.push({ at: Math.round(this.simTime), event });
    if (this.currentEvents.length > 10) this.currentEvents.shift();
  }

  private updateModeOverlay(): void {
    const visible = !this.paused && (this.mode === 'ATTRACT' || this.mode === 'BONUS' || this.mode === 'GAME_OVER');
    this.modeOverlay.setVisible(visible);
    if (!visible) return;

    if (this.mode === 'ATTRACT') {
      this.modeOverlayTitle.setText('CODEX PINBALL');
      this.modeOverlayScore.setText(`HIGH SCORE ${this.formatScore(this.highScore)}`);
      this.modeOverlayPrompt.setText('PRESS ENTER OR TAP START');
      return;
    }

    if (this.mode === 'BONUS') {
      this.modeOverlayTitle.setText(`BALL ${this.ballNumber} COMPLETE`);
      this.modeOverlayScore.setText(`BONUS +${this.formatScore(this.lastBallBonusAward)}  //  TOTAL ${this.formatScore(this.score)}`);
      this.modeOverlayPrompt.setText(this.ballNumber >= this.totalBalls ? 'FINAL SCORE COMPILING' : `PREPARING BALL ${this.ballNumber + 1}`);
      return;
    }

    this.modeOverlayTitle.setText('RUN COMPLETE');
    this.modeOverlayScore.setText(`FINAL ${this.formatScore(this.score)}  //  HIGH ${this.formatScore(this.highScore)}`);
    this.modeOverlayPrompt.setText('PRESS ENTER OR TAP START TO REDEPLOY');
  }

  private updateHud(): void {
    this.updateModeOverlay();
    const displayScore = this.mode === 'ATTRACT' ? this.highScore : this.score;
    this.scoreText.setText(this.formatScore(displayScore).padStart(11, '0'));
    this.ballText.setText(`BALL ${this.mode === 'ATTRACT' ? 0 : this.ballNumber}/${this.totalBalls}  X${this.bonusMultiplier}`);
    this.statusBadge.setText(`${this.audio.muted ? 'AUDIO OFF' : 'AUDIO ON'}  ${this.paused ? 'PAUSED' : this.tilted ? 'TILT' : 'LIVE'}`);
    this.statusBadge.setColor(this.tilted ? '#ff4e65' : this.audio.muted ? '#8ca7b3' : '#8cf26b');

    if (this.mode === 'ATTRACT') {
      this.missionText.setText('CODEX PINBALL // OPERATOR OFFLINE');
      this.alertText.setText('PRESS ENTER TO DEPLOY');
      return;
    }
    if (this.mode === 'GAME_OVER') {
      this.missionText.setText(`FINAL SCORE ${this.formatScore(this.score)} // HIGH ${this.formatScore(this.highScore)}`);
      this.alertText.setText('GAME OVER // PRESS ENTER TO RESTART');
      return;
    }
    if (this.mode === 'BONUS') {
      this.missionText.setText(`END OF BALL ${this.ballNumber} // COMPILING BONUS`);
      this.alertText.setText(this.alertMessage);
      return;
    }
    if (this.paused) {
      this.missionText.setText('SIMULATION PAUSED // PHYSICS HALTED');
      this.alertText.setText('PRESS P TO RESUME');
      return;
    }
    if (this.tilted) {
      this.missionText.setText('TILT LOCKOUT // SCORING DISABLED');
    } else if (this.shipItMs > 0) {
      this.missionText.setText(`SHIP IT MODE ${Math.ceil(this.shipItMs / 1000)}s // RAMPS + ORBIT JACKPOTS`);
    } else if (this.tokenMultiball) {
      this.missionText.setText(`TOKEN MULTIBALL // ${this.balls.size} BALLS // JACKPOTS ${this.multiballJackpots}`);
    } else if (this.agentModeMs > 0) {
      this.missionText.setText(`AGENT MODE ${Math.ceil(this.agentModeMs / 1000)}s // SWARM LANES 2X`);
    } else if (this.buildJackpotLit) {
      this.missionText.setText('BUILD JACKPOT LIT // SHOOT LEFT OR RIGHT RAMP');
    } else {
      const codex = this.dropTargets.filter((target) => target.dropped).length;
      const terminals = this.terminalLanes.filter(Boolean).length;
      this.missionText.setText(`CODEX ${codex}/5  TERMINALS ${terminals}/3  GATE ${this.gateProgress}/3  LOCK ${this.lockedBalls}/2`);
    }

    const fallback = this.getContextualPrompt();
    this.alertText.setText(this.simTime <= this.alertUntil ? this.alertMessage : fallback);
  }

  private getContextualPrompt(): string {
    if (this.getPlungerBall()) return 'HOLD + RELEASE SPACE TO LAUNCH';
    if (this.ballSaveMs > 0) return `BALL SAVE ${Math.ceil(this.ballSaveMs / 1000)}s // COMBO x${Math.max(1, this.comboCount)}`;
    return `SCORE ${this.formatScore(this.score)} // HIGH ${this.formatScore(this.highScore)} // NUDGE J L I`;
  }

  private formatScore(value: number): string {
    return Math.max(0, Math.round(value)).toLocaleString('en-US');
  }

  private sparkBurst(x: number, y: number, count: number, color: number): void {
    const particleCount = this.reducedMotion ? Math.min(count, 8) : count;
    for (let index = 0; index < particleCount; index += 1) {
      const size = Phaser.Math.Between(2, 5);
      const spark = this.add.rectangle(x, y, size, size, color, 1)
        .setDepth(55)
        .setBlendMode(Phaser.BlendModes.ADD);
      const angle = Phaser.Math.FloatBetween(-Math.PI, Math.PI);
      const distance = Phaser.Math.Between(28, particleCount > 30 ? 130 : 72);
      this.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance + Phaser.Math.Between(10, 55),
        rotation: Phaser.Math.FloatBetween(-3, 3),
        alpha: 0,
        scaleX: 0.25,
        scaleY: 0.25,
        duration: Phaser.Math.Between(260, particleCount > 30 ? 760 : 520),
        ease: 'Quad.easeOut',
        onComplete: () => spark.destroy(),
      });
    }
  }

  private majorImpact(intensity: number, duration: number): void {
    if (!this.reducedMotion) this.cameras.main.shake(duration, intensity);
  }

  private loadHighScore(): void {
    try {
      this.highScore = Number.parseInt(localStorage.getItem('codex-pinball-high-score') ?? '0', 10) || 0;
    } catch {
      this.highScore = 0;
    }
  }

  private persistHighScore(): void {
    if (this.score <= this.highScore) return;
    this.highScore = this.score;
    try {
      localStorage.setItem('codex-pinball-high-score', String(this.highScore));
    } catch {
      // Storage is optional; gameplay remains fully local and functional without it.
    }
  }

  private installTestHooks(): void {
    window.render_game_to_text = () => this.renderGameToText();
    window.advanceTime = (ms: number) => {
      this.advanceDeterministic(ms);
      return this.renderGameToText();
    };

    const controls: CodexPinballControls = {
      start: () => {
        this.audio.unlock();
        this.startNewGame();
      },
      setFlipper: (side, active) => this.setTouchFlipper(side, active),
      setPlunger: (active) => {
        if (active) this.beginPlungerCharge();
        else this.releasePlunger();
      },
      nudge: (direction) => this.nudgeDirection(direction),
      togglePause: () => this.togglePause(),
      toggleMute: () => this.toggleMute(),
      toggleFullscreen: () => this.toggleFullscreen(),
      releaseAll: () => this.releaseActiveInputs(),
    };
    window.codexPinballControls = controls;
  }

  private renderGameToText(): string {
    const ballPositions = [...this.balls.values()].map((ball) => ({
      id: ball.id,
      x: Math.round(ball.sprite.x),
      y: Math.round(ball.sprite.y),
    }));
    const focusY = ballPositions.length > 0
      ? Math.max(...ballPositions.map((ball) => ball.y))
      : this.mode === 'PLAYING'
        ? 1050
        : 720;
    const visibleAlert = this.mode === 'ATTRACT'
      ? 'PRESS START TO DEPLOY'
      : this.mode === 'GAME_OVER'
        ? 'GAME OVER // START TO REDEPLOY'
        : this.paused
          ? 'SIMULATION PAUSED'
          : this.simTime <= this.alertUntil
            ? this.alertMessage
            : this.getContextualPrompt();

    return JSON.stringify({
      mode: this.paused ? 'PAUSED' : this.tilted ? 'TILT' : this.mode,
      score: this.score,
      highScore: this.highScore,
      audioMuted: this.audio.muted,
      alert: visibleAlert,
      focusY,
      ballPositions,
      ballCount: {
        current: this.ballNumber,
        total: this.totalBalls,
        remaining: this.mode === 'ATTRACT'
          ? this.totalBalls
          : this.mode === 'GAME_OVER'
            ? 0
            : Math.max(0, this.totalBalls - this.ballNumber + 1),
      },
      activeBalls: this.balls.size,
      flipperStates: {
        left: { active: this.leftFlipper?.active ?? false, angle: Number((this.leftFlipper?.angle ?? 0).toFixed(3)) },
        right: { active: this.rightFlipper?.active ?? false, angle: Number((this.rightFlipper?.angle ?? 0).toFixed(3)) },
      },
      plunger: {
        charging: this.plungerCharging,
        power: Math.round(this.plungerPower),
        ballReady: Boolean(this.getPlungerBall()),
      },
      ballSave: {
        active: this.ballSaveMs > 0,
        remainingMs: Math.round(this.ballSaveMs),
        used: this.ballSaveUsed,
      },
      missionState: {
        terminalLanes: this.terminalLanes,
        buildJackpotLit: this.buildJackpotLit,
        codexTargets: this.dropTargets.map((target) => target.dropped),
        agentMode: this.agentModeMs > 0,
        agentModeMs: Math.round(this.agentModeMs),
        gateProgress: this.gateProgress,
        bonusMultiplier: this.bonusMultiplier,
        shipItMode: this.shipItMs > 0,
        shipItMs: Math.round(this.shipItMs),
        contextSpins: this.contextSpins,
      },
      multiballState: {
        active: this.tokenMultiball,
        lockedBalls: this.lockedBalls,
        ballsInPlay: this.balls.size,
        jackpots: this.multiballJackpots,
      },
      tilt: {
        meter: Math.round(this.tiltMeter),
        warnings: this.tiltWarnings,
        lockedOut: this.tilted,
      },
      currentTableEvents: this.currentEvents.slice(-7),
    });
  }

  private advanceDeterministic(ms: number): void {
    if (!Number.isFinite(ms) || ms <= 0) return;
    const total = Math.min(ms, 120000);
    const wasEnabled = this.matter.world.enabled;
    this.matter.world.enabled = false;
    let remaining = total;
    while (remaining > 0) {
      const step = Math.min(1000 / 60, remaining);
      if (!this.paused) {
        this.advanceState(step);
        this.matter.world.step(step);
      }
      remaining -= step;
    }
    this.matter.world.enabled = wasEnabled && !this.paused;
    this.updateVisuals(total);
    this.updateHud();
  }

  // Used by the Playwright verification harness. Each shot still resolves through real Matter collisions.
  public verificationShot(name: string): boolean {
    if (this.mode !== 'PLAYING') this.startNewGame();
    let ball = [...this.balls.values()][0];
    if (!ball) ball = this.spawnBall(true);
    ball.sprite.setStatic(false);
    ball.pendingRemoval = false;

    const set = (x: number, y: number, vx: number, vy: number): boolean => {
      ball.sprite.setPosition(x, y);
      ball.sprite.setVelocity(vx, vy);
      return true;
    };

    if (name === 'bumper') return set(318, 542, 0, -11);
    if (name.startsWith('drop:')) {
      const index = Number(name.split(':')[1]);
      const position = DROP_POSITIONS[index];
      return position ? set(position.x, position.y + 58, 0, -12) : false;
    }
    if (name.startsWith('terminal:')) {
      const index = Number(name.split(':')[1]);
      const position = TERMINAL_POSITIONS[index];
      return position ? set(position.x, position.y + 54, 0, -9) : false;
    }
    if (name.startsWith('eval:')) {
      const index = Number(name.split(':')[1]);
      const position = EVAL_POSITIONS[index];
      return position ? set(position.x + 45, position.y, -10, 0) : false;
    }
    if (name === 'spinner') return set(111, 710, 0, -12);
    if (name === 'ramp:left:entry') return set(289, 957, 0, -8);
    if (name === 'ramp:left:exit') return set(335, 620, 0, -8);
    if (name === 'ramp:right:entry') return set(579, 960, 0, -8);
    if (name === 'ramp:right:exit') return set(542, 596, 0, -8);
    if (name === 'lock') return set(700, 820, 0, 8);
    if (name === 'saucer') return set(193, 820, 0, 8);
    if (name === 'drain') return set(420, 1305, 0, 14);
    return false;
  }
}
