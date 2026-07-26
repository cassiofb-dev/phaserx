import { Camera3D, Vector3D } from '../engine/Vector3D';
import { Renderer3D } from '../engine/Renderer3D';
import { StageInfo } from '../engine/StorageManager';
import { Ship } from './Ship';

export type BarrierType = 'single_cube' | 'double_cube' | 'high_gate' | 'low_wall';

export class Barrier {
    public pos: Vector3D;
    public lane: number;
    public widthLanes: number;
    public sizeX: number;
    public sizeY: number;
    public sizeZ: number;
    public type: BarrierType;
    public active: boolean = true;
    private laneWidth: number = 2.5;

    constructor(lane: number, z: number, type: BarrierType = 'single_cube') {
        this.lane = lane;
        this.type = type;
        this.widthLanes = (type === 'double_cube') ? 2 : 1;

        // Single-lane barrier centered on lane X = lane * laneWidth
        // Double-lane barrier centered between lane and lane+1: X = (lane + 0.5) * laneWidth
        const centerX = (this.widthLanes === 2)
            ? (this.lane + 0.5) * this.laneWidth
            : this.lane * this.laneWidth;

        this.sizeX = (this.widthLanes === 2) ? 4.5 : 2.0;
        this.sizeY = (type === 'high_gate') ? 2.6 : (type === 'low_wall' ? 1.0 : 1.6);
        this.sizeZ = 2.0;

        const centerY = this.sizeY * 0.5;

        this.pos = new Vector3D(centerX, centerY, z);
    }

    public update(speed: number, deltaSec: number) {
        this.pos.z -= speed * deltaSec;
        if (this.pos.z < 0.5) {
            this.active = false;
        }
    }

    /**
     * Checks 3D AABB overlap with the player ship
     */
    public checkCollision(ship: Ship): boolean {
        if (!this.active || ship.invulnerable) return false;

        const shipZ = ship.pos.z;
        const shipX = ship.pos.x;
        const shipY = ship.pos.y;

        // Depth Z check
        const halfZ = this.sizeZ * 0.5 + 0.4;
        if (Math.abs(this.pos.z - shipZ) > halfZ) {
            return false;
        }

        // Horizontal X check
        const halfX = this.sizeX * 0.5 + 0.5;
        if (Math.abs(this.pos.x - shipX) > halfX) {
            return false;
        }

        // Vertical Y check
        const halfY = this.sizeY * 0.5 + 0.4;
        if (Math.abs(this.pos.y - shipY) > halfY) {
            return false;
        }

        return true;
    }

    public render(renderer: Renderer3D, camera: Camera3D, screenWidth: number, screenHeight: number, stage: StageInfo) {
        if (!this.active) return;
        renderer.drawWireCube(
            this.pos,
            this.sizeX,
            this.sizeY,
            this.sizeZ,
            camera,
            screenWidth,
            screenHeight,
            stage,
            0.35
        );
    }
}
