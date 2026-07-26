import { Input, Scene } from 'phaser';
import { Camera3D } from '../engine/Vector3D';
import { Renderer3D } from '../engine/Renderer3D';
import { Grid3D } from '../objects/Grid3D';
import { Ship } from '../objects/Ship';
import { Barrier, BarrierType } from '../objects/Barrier';
import { ParticleSystem3D } from '../objects/ParticleSystem3D';
import { STAGES, StorageManager, DIFFICULTIES, StageInfo, DifficultyConfig, DifficultyLevel } from '../engine/StorageManager';
import { SoundManager } from '../engine/SoundManager';
import { UIOverlay } from '../ui/UIOverlay';
import { PauseModal } from '../ui/PauseModal';

export class Game extends Scene {
    private renderer3D!: Renderer3D;
    private grid3D!: Grid3D;
    private ship!: Ship;
    private barriers: Barrier[] = [];
    private particles3D!: ParticleSystem3D;
    private camera3D: Camera3D = { x: 0, y: 4.0, z: 0, fov: 480, horizonY: 0.38 };

    private uiOverlay!: UIOverlay;
    private pauseModal!: PauseModal;

    private stage!: StageInfo;
    private diffConfig!: DifficultyConfig;

    private lives: number = 3;
    private currentSpeed: number = 25.0; // World speed units (25.0 * 8 = 200 KM/H)
    private elapsedTime: number = 0;
    private speedTimer: number = 0;
    private barrierSpawnTimer: number = 0;
    private gameOver: boolean = false;

    private keyA!: Input.Keyboard.Key;
    private keyD!: Input.Keyboard.Key;
    private keyLeft!: Input.Keyboard.Key;
    private keyRight!: Input.Keyboard.Key;
    private keyEsc!: Input.Keyboard.Key;
    private keyP!: Input.Keyboard.Key;

    constructor() {
        super('Game');
    }

    init(data: { stage?: StageInfo }) {
        const saveData = StorageManager.getData();
        this.diffConfig = DIFFICULTIES[saveData.difficulty as DifficultyLevel];

        if (data && data.stage) {
            this.stage = data.stage;
        } else {
            this.stage = STAGES.find(s => s.id === saveData.currentStageId) || STAGES[0];
        }

        // Initial speed requirement: Stage 1 = 200 KM/H, Stage 2 = 300 KM/H, Stage 3 = 400 KM/H...
        const initialKm = 200 + (this.stage.id - 1) * 100;
        this.currentSpeed = initialKm / 8.0;

        this.lives = this.diffConfig.lives;
        this.elapsedTime = 0;
        this.speedTimer = 0;
        this.barrierSpawnTimer = 0;
        this.gameOver = false;
        this.barriers = [];
        this.camera3D.x = 0;
    }

    create() {
        this.cameras.main.setBackgroundColor(this.stage.bgColor);

        this.renderer3D = new Renderer3D(this);
        this.grid3D = new Grid3D();
        this.ship = new Ship();
        this.particles3D = new ParticleSystem3D();

        this.uiOverlay = new UIOverlay(this, () => this.togglePause());

        this.pauseModal = new PauseModal(this, {
            onResume: () => {
                SoundManager.getInstance().resumeBGM();
            },
            onMainMenu: () => this.scene.start('MainMenu')
        });

        this.uiOverlay.setupStage(this.stage, this.diffConfig);

        // Setup Keyboard Controls
        if (this.input.keyboard) {
            this.keyA = this.input.keyboard.addKey(Input.Keyboard.KeyCodes.A);
            this.keyD = this.input.keyboard.addKey(Input.Keyboard.KeyCodes.D);
            this.keyLeft = this.input.keyboard.addKey(Input.Keyboard.KeyCodes.LEFT);
            this.keyRight = this.input.keyboard.addKey(Input.Keyboard.KeyCodes.RIGHT);
            this.keyEsc = this.input.keyboard.addKey(Input.Keyboard.KeyCodes.ESC);
            this.keyP = this.input.keyboard.addKey(Input.Keyboard.KeyCodes.P);

            this.keyA.on('down', () => { if (!this.pauseModal.getIsPaused()) this.ship.moveLeft(); });
            this.keyLeft.on('down', () => { if (!this.pauseModal.getIsPaused()) this.ship.moveLeft(); });

            this.keyD.on('down', () => { if (!this.pauseModal.getIsPaused()) this.ship.moveRight(); });
            this.keyRight.on('down', () => { if (!this.pauseModal.getIsPaused()) this.ship.moveRight(); });

            this.keyEsc.on('down', () => this.togglePause());
            this.keyP.on('down', () => this.togglePause());
        }

        // Always restart soundtrack from 0:00 when phase starts or restarts
        SoundManager.getInstance().playBGM(this.stage.trackKey, true, true);

        // Resize Listener
        this.scale.on('resize', this.handleResize, this);
    }

    private togglePause() {
        if (this.gameOver) return;

        if (this.pauseModal.getIsPaused()) {
            this.pauseModal.hide();
            SoundManager.getInstance().resumeBGM();
        } else {
            this.pauseModal.show(this.stage);
            SoundManager.getInstance().pauseBGM();
        }
    }

    private handleResize(gameSize: { width: number; height: number }) {
        if (this.uiOverlay) {
            this.uiOverlay.resize(gameSize.width, gameSize.height);
        }
    }

    private spawnBarrier() {
        const centerLane = this.ship.currentLane;
        // Spawns across 10 lanes to the left and 10 lanes to the right (-10 to +10)
        const laneOffset = Math.floor(Math.random() * 21) - 10;
        const lane = centerLane + laneOffset;

        const types: BarrierType[] = ['single_cube', 'double_cube', 'high_gate', 'low_wall'];
        const type = types[Math.floor(Math.random() * types.length)];

        const barrier = new Barrier(lane, 100, type);
        this.barriers.push(barrier);
    }

    update(_time: number, delta: number) {
        if (this.gameOver) return;

        // If paused, freeze updates
        if (this.pauseModal.getIsPaused()) return;

        const deltaSec = delta / 1000;
        const width = this.scale.width;
        const height = this.scale.height;

        this.elapsedTime += deltaSec;
        this.speedTimer += deltaSec;
        this.barrierSpawnTimer += deltaSec;

        // Continuous steering when keys are held down (infinite left/right movement)
        if (this.keyA?.isDown || this.keyLeft?.isDown) {
            this.ship.steerLeft(deltaSec);
        } else if (this.keyD?.isDown || this.keyRight?.isDown) {
            this.ship.steerRight(deltaSec);
        } else {
            this.ship.snapToLane();
        }

        // Smooth camera X tracking on ship position
        this.camera3D.x += (this.ship.pos.x - this.camera3D.x) * 10.0 * deltaSec;

        // Check Stage Clear Victory Condition
        const remainingTime = this.diffConfig.survivalTime - this.elapsedTime;
        this.uiOverlay.updateTimer(remainingTime);

        if (remainingTime <= 0) {
            this.handleVictory();
            return;
        }

        // Check Speed Increase Spike (Every 15s or 30s)
        if (this.speedTimer >= this.diffConfig.speedInterval) {
            this.speedTimer = 0;
            this.currentSpeed *= 1.25;

            // Play freesound_community-boom-36120.mp3 sound effect from fx folder!
            SoundManager.getInstance().playBoom();

            // Trigger UI speed boost banner & camera shake
            this.uiOverlay.triggerSpeedBoostBanner();
            this.cameras.main.shake(300, 0.015);
        }

        // Barrier Spawning logic
        const spawnDelay = Math.max(0.35, 2.2 - (this.currentSpeed * 0.025));
        if (this.barrierSpawnTimer >= spawnDelay) {
            this.barrierSpawnTimer = 0;
            this.spawnBarrier();
        }

        // Update Ship & Objects (Particles follow ship position)
        this.ship.update(deltaSec);
        this.grid3D.update(this.currentSpeed, deltaSec);
        this.particles3D.update(this.currentSpeed, deltaSec, this.ship.pos.x);

        // Update & Check Collisions on Barriers
        for (let i = this.barriers.length - 1; i >= 0; i--) {
            const b = this.barriers[i];
            b.update(this.currentSpeed, deltaSec);

            if (b.checkCollision(this.ship)) {
                b.active = false;
                this.handleShipHit();
            }

            if (!b.active) {
                this.barriers.splice(i, 1);
            }
        }

        this.uiOverlay.updateSpeed(this.currentSpeed);

        // Render 3D Scene
        this.renderer3D.clear();
        this.grid3D.render(this.renderer3D, this.camera3D, width, height, this.stage);

        for (const b of this.barriers) {
            b.render(this.renderer3D, this.camera3D, width, height, this.stage);
        }

        this.ship.render(this.renderer3D, this.camera3D, width, height, this.stage);
        this.particles3D.render(this.renderer3D, this.camera3D, width, height, this.stage);
    }

    private handleShipHit() {
        this.lives--;
        this.uiOverlay.updateLives(this.lives, this.diffConfig.lives, this.stage);

        SoundManager.getInstance().playHitSFX();
        this.particles3D.spawnExplosion(this.ship.pos, this.stage.secondaryColor, 35);
        this.cameras.main.shake(250, 0.02);

        if (this.lives <= 0) {
            this.gameOver = true;
            SoundManager.getInstance().playGameOverSFX();
            this.time.delayedCall(800, () => {
                this.scene.start('GameOver', { stage: this.stage, survivalTime: Math.floor(this.elapsedTime) });
            });
        } else {
            this.ship.triggerInvulnerability(1.5);
        }
    }

    private handleVictory() {
        this.gameOver = true;
        SoundManager.getInstance().playVictorySFX();

        // Save Highscore & Unlock Next Stage
        StorageManager.saveHighScore(this.stage.id, StorageManager.getData().difficulty as DifficultyLevel, Math.floor(this.elapsedTime));
        StorageManager.unlockNextStage(this.stage.id);

        this.time.delayedCall(500, () => {
            this.scene.start('Victory', { stage: this.stage });
        });
    }
}
