import { GameObjects, Scene } from 'phaser';
import { Camera3D, Point2D, Vector3D } from './Vector3D';
import { StageInfo } from './StorageManager';

export class Renderer3D {
    public graphics: GameObjects.Graphics;
    public glowGraphics: GameObjects.Graphics;

    constructor(scene: Scene) {
        this.glowGraphics = scene.add.graphics();
        this.graphics = scene.add.graphics();
    }

    public clear() {
        this.graphics.clear();
        this.glowGraphics.clear();
    }

    public drawLine3D(
        p1: Vector3D,
        p2: Vector3D,
        camera: Camera3D,
        width: number,
        height: number,
        color: number,
        alpha: number = 1.0,
        lineWidth: number = 2
    ) {
        const pr1 = p1.project(camera, width, height);
        const pr2 = p2.project(camera, width, height);

        if (!pr1.visible || !pr2.visible) return;

        // Glow pass
        this.glowGraphics.lineStyle(lineWidth * 3, color, alpha * 0.35);
        this.glowGraphics.beginPath();
        this.glowGraphics.moveTo(pr1.x, pr1.y);
        this.glowGraphics.lineTo(pr2.x, pr2.y);
        this.glowGraphics.strokePath();

        // Core pass
        this.graphics.lineStyle(lineWidth, color, alpha);
        this.graphics.beginPath();
        this.graphics.moveTo(pr1.x, pr1.y);
        this.graphics.lineTo(pr2.x, pr2.y);
        this.graphics.strokePath();
    }

    public drawQuad3D(
        pts: [Vector3D, Vector3D, Vector3D, Vector3D],
        camera: Camera3D,
        width: number,
        height: number,
        lineColor: number,
        fillColor?: number,
        fillAlpha: number = 0.25,
        lineWidth: number = 2
    ) {
        const prs: Point2D[] = pts.map(p => p.project(camera, width, height));
        if (prs.some(pr => !pr.visible)) return;

        // Draw fill if present
        if (fillColor !== undefined) {
            this.graphics.fillStyle(fillColor, fillAlpha);
            this.graphics.beginPath();
            this.graphics.moveTo(prs[0].x, prs[0].y);
            this.graphics.lineTo(prs[1].x, prs[1].y);
            this.graphics.lineTo(prs[2].x, prs[2].y);
            this.graphics.lineTo(prs[3].x, prs[3].y);
            this.graphics.closePath();
            this.graphics.fillPath();
        }

        // Draw glow line
        this.glowGraphics.lineStyle(lineWidth * 2.5, lineColor, 0.4);
        this.glowGraphics.beginPath();
        this.glowGraphics.moveTo(prs[0].x, prs[0].y);
        for (let i = 1; i < 4; i++) {
            this.glowGraphics.lineTo(prs[i].x, prs[i].y);
        }
        this.glowGraphics.closePath();
        this.glowGraphics.strokePath();

        // Draw main line
        this.graphics.lineStyle(lineWidth, lineColor, 0.95);
        this.graphics.beginPath();
        this.graphics.moveTo(prs[0].x, prs[0].y);
        for (let i = 1; i < 4; i++) {
            this.graphics.lineTo(prs[i].x, prs[i].y);
        }
        this.graphics.closePath();
        this.graphics.strokePath();
    }

    public drawWireCube(
        center: Vector3D,
        sizeX: number,
        sizeY: number,
        sizeZ: number,
        camera: Camera3D,
        width: number,
        height: number,
        stage: StageInfo,
        fillAlpha: number = 0.2
    ) {
        const hx = sizeX * 0.5;
        const hy = sizeY * 0.5;
        const hz = sizeZ * 0.5;

        // 8 vertices of cuboid
        const v = [
            new Vector3D(center.x - hx, center.y - hy, center.z - hz),
            new Vector3D(center.x + hx, center.y - hy, center.z - hz),
            new Vector3D(center.x + hx, center.y + hy, center.z - hz),
            new Vector3D(center.x - hx, center.y + hy, center.z - hz),
            new Vector3D(center.x - hx, center.y - hy, center.z + hz),
            new Vector3D(center.x + hx, center.y - hy, center.z + hz),
            new Vector3D(center.x + hx, center.y + hy, center.z + hz),
            new Vector3D(center.x - hx, center.y + hy, center.z + hz)
        ];

        // Draw 6 faces
        const faces: [number, number, number, number][] = [
            [0, 1, 2, 3], // Front
            [5, 4, 7, 6], // Back
            [4, 0, 3, 7], // Left
            [1, 5, 6, 2], // Right
            [3, 2, 6, 7], // Top
            [4, 5, 1, 0]  // Bottom
        ];

        for (let i = 0; i < faces.length; i++) {
            const f = faces[i];
            const q: [Vector3D, Vector3D, Vector3D, Vector3D] = [v[f[0]], v[f[1]], v[f[2]], v[f[3]]];
            this.drawQuad3D(q, camera, width, height, stage.primaryColor, stage.secondaryColor, fillAlpha, 2);
        }

        // Inner X-vector cross pattern for 8bit futuristic effect
        this.drawLine3D(v[0], v[6], camera, width, height, stage.accentColor, 0.4, 1);
        this.drawLine3D(v[1], v[7], camera, width, height, stage.accentColor, 0.4, 1);
    }
}
