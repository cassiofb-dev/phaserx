import { Camera3D, Vector3D } from '../engine/Vector3D';
import { Renderer3D } from '../engine/Renderer3D';
import { StageInfo } from '../engine/StorageManager';
import { SoundManager } from '../engine/SoundManager';

export class Ship {
    public currentLane: number = 0; // Infinite lanes: ..., -3, -2, -1, 0, 1, 2, 3, ...
    public pos: Vector3D = new Vector3D(0, 0.6, 3.5);
    public targetX: number = 0;
    private rollAngle: number = 0;
    private laneWidth: number = 2.5;

    public invulnerable: boolean = false;
    private invulnerableTimer: number = 0;
    private flashVisible: boolean = true;
    private flashTimer: number = 0;

    constructor() {
        this.setLane(0);
    }

    public setLane(lane: number) {
        this.currentLane = lane;
        this.targetX = this.currentLane * this.laneWidth;
    }

    public moveLeft() {
        this.setLane(this.currentLane - 1);
        SoundManager.getInstance().playMoveSFX();
    }

    public moveRight() {
        this.setLane(this.currentLane + 1);
        SoundManager.getInstance().playMoveSFX();
    }

    public steerLeft(deltaSec: number) {
        this.targetX -= 16.0 * deltaSec;
        this.currentLane = Math.round(this.targetX / this.laneWidth);
    }

    public steerRight(deltaSec: number) {
        this.targetX += 16.0 * deltaSec;
        this.currentLane = Math.round(this.targetX / this.laneWidth);
    }

    public snapToLane() {
        this.setLane(this.currentLane);
    }

    public triggerInvulnerability(durationSec: number = 1.5) {
        this.invulnerable = true;
        this.invulnerableTimer = durationSec;
        this.flashTimer = 0;
        this.flashVisible = true;
    }

    public update(deltaSec: number) {
        // Smooth X lerp to targetX
        const dx = this.targetX - this.pos.x;
        this.pos.x += dx * 16.0 * deltaSec;

        // Target banking roll angle based on dx movement velocity
        const targetRoll = dx * -0.3;
        this.rollAngle += (targetRoll - this.rollAngle) * 12.0 * deltaSec;

        // Handle invulnerability flashing
        if (this.invulnerable) {
            this.invulnerableTimer -= deltaSec;
            this.flashTimer += deltaSec;
            if (this.flashTimer >= 0.08) {
                this.flashTimer = 0;
                this.flashVisible = !this.flashVisible;
            }
            if (this.invulnerableTimer <= 0) {
                this.invulnerable = false;
                this.flashVisible = true;
            }
        }
    }

    public render(renderer: Renderer3D, camera: Camera3D, screenWidth: number, screenHeight: number, stage: StageInfo) {
        if (this.invulnerable && !this.flashVisible) return;

        const x = this.pos.x;
        const y = this.pos.y;
        const z = this.pos.z;

        // Build 3D vector points for starfighter geometry with roll angle rotation
        const roll = this.rollAngle;
        const cosR = Math.cos(roll);
        const sinR = Math.sin(roll);

        const transformLocal = (lx: number, ly: number, lz: number): Vector3D => {
            const rx = lx * cosR - ly * sinR;
            const ry = lx * sinR + ly * cosR;
            return new Vector3D(x + rx, y + ry, z + lz);
        };

        // Starfighter vertices
        const nose = transformLocal(0, 0.1, 0.9);
        const cockpitPeak = transformLocal(0, 0.4, 0.2);
        const tailCenter = transformLocal(0, 0.15, -0.6);

        const leftWingTip = transformLocal(-1.2, -0.1, -0.5);
        const rightWingTip = transformLocal(1.2, -0.1, -0.5);

        const leftWingInner = transformLocal(-0.4, 0.0, 0.3);
        const rightWingInner = transformLocal(0.4, 0.0, 0.3);

        const leftThruster = transformLocal(-0.35, 0.05, -0.7);
        const rightThruster = transformLocal(0.35, 0.05, -0.7);

        // Draw Wing Quads
        renderer.drawQuad3D(
            [nose, leftWingInner, leftWingTip, tailCenter],
            camera, screenWidth, screenHeight,
            stage.primaryColor, stage.secondaryColor, 0.3, 2
        );

        renderer.drawQuad3D(
            [nose, rightWingInner, rightWingTip, tailCenter],
            camera, screenWidth, screenHeight,
            stage.primaryColor, stage.secondaryColor, 0.3, 2
        );

        // Cockpit canopy wireframe
        renderer.drawQuad3D(
            [nose, cockpitPeak, tailCenter, nose],
            camera, screenWidth, screenHeight,
            stage.accentColor, stage.accentColor, 0.5, 2
        );

        // Thruster glow lines
        renderer.drawLine3D(leftThruster, tailCenter, camera, screenWidth, screenHeight, stage.secondaryColor, 0.9, 3);
        renderer.drawLine3D(rightThruster, tailCenter, camera, screenWidth, screenHeight, stage.secondaryColor, 0.9, 3);
    }
}
