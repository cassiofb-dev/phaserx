import { Camera3D, Vector3D } from '../engine/Vector3D';
import { Renderer3D } from '../engine/Renderer3D';
import { StageInfo } from '../engine/StorageManager';

export class Grid3D {
    private offsetZ: number = 0;
    private gridSpacingZ: number = 4;
    private maxZ: number = 100;
    private numLanesX: number = 35;
    private laneWidth: number = 2.5;

    public update(speed: number, deltaSec: number) {
        this.offsetZ += speed * deltaSec;
        if (this.offsetZ >= this.gridSpacingZ) {
            this.offsetZ %= this.gridSpacingZ;
        }
    }

    public render(renderer: Renderer3D, camera: Camera3D, screenWidth: number, screenHeight: number, stage: StageInfo) {
        // Horizon line
        const horizonY = screenHeight * camera.horizonY;
        renderer.glowGraphics.lineStyle(4, stage.secondaryColor, 0.6);
        renderer.glowGraphics.lineBetween(0, horizonY, screenWidth, horizonY);

        renderer.graphics.lineStyle(2, stage.primaryColor, 0.9);
        renderer.graphics.lineBetween(0, horizonY, screenWidth, horizonY);

        // Center longitudinal grid lines around camera X position
        // Lines run at (i + 0.5) * laneWidth so that each lane column is centered at i * laneWidth
        const centerLaneIdx = Math.round(camera.x / this.laneWidth);
        const p1 = new Vector3D(0, 0, 1.0);
        const p2 = new Vector3D(0, 0, this.maxZ);

        for (let i = centerLaneIdx - this.numLanesX; i <= centerLaneIdx + this.numLanesX; i++) {
            const x = (i + 0.5) * this.laneWidth;
            p1.x = x;
            p2.x = x;

            const isMainLane = Math.abs(i - centerLaneIdx) <= 2;
            const color = isMainLane ? stage.primaryColor : stage.secondaryColor;
            const alpha = isMainLane ? 0.75 : 0.35;
            const lineWidth = isMainLane ? 2 : 1;

            renderer.drawLine3D(p1, p2, camera, screenWidth, screenHeight, color, alpha, lineWidth);
        }

        // Lateral lines scrolling down Z
        const startZ = 1.0 + (this.gridSpacingZ - this.offsetZ);
        const minX = (centerLaneIdx - this.numLanesX + 0.5) * this.laneWidth;
        const maxX = (centerLaneIdx + this.numLanesX + 0.5) * this.laneWidth;

        const lp1 = new Vector3D(minX, 0, 0);
        const lp2 = new Vector3D(maxX, 0, 0);

        for (let z = startZ; z <= this.maxZ; z += this.gridSpacingZ) {
            lp1.z = z;
            lp2.z = z;

            const normDist = (z - 1.0) / (this.maxZ - 1.0);
            const alpha = Math.max(0.05, (1.0 - normDist * normDist) * 0.7);

            renderer.drawLine3D(lp1, lp2, camera, screenWidth, screenHeight, stage.primaryColor, alpha, 1.5);
        }
    }
}
