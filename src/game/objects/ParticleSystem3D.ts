import { Camera3D, Vector3D } from '../engine/Vector3D';
import { Renderer3D } from '../engine/Renderer3D';
import { StageInfo } from '../engine/StorageManager';

interface StarParticle {
    pos: Vector3D;
    length: number;
}

interface ExplosionParticle {
    pos: Vector3D;
    vel: Vector3D;
    life: number;
    maxLife: number;
    color: number;
}

export class ParticleSystem3D {
    private stars: StarParticle[] = [];
    private explosions: ExplosionParticle[] = [];
    private maxStars: number = 80;
    private laneWidth: number = 2.5;

    constructor() {
        this.initStars(0);
    }

    private initStars(centerWorldX: number) {
        this.stars = [];
        const rangeX = 10 * this.laneWidth * 2; // 10 lanes left & 10 lanes right = 50 units total width
        for (let i = 0; i < this.maxStars; i++) {
            this.stars.push({
                pos: new Vector3D(
                    centerWorldX + (Math.random() - 0.5) * rangeX,
                    Math.random() * 20 + 0.5,
                    Math.random() * 90 + 5
                ),
                length: Math.random() * 2.0 + 1.0
            });
        }
    }

    public spawnExplosion(center: Vector3D, color: number, count: number = 35) {
        for (let i = 0; i < count; i++) {
            this.explosions.push({
                pos: center.clone(),
                vel: new Vector3D(
                    (Math.random() - 0.5) * 12,
                    (Math.random() - 0.5) * 10 + 4,
                    (Math.random() - 0.5) * 12
                ),
                life: 0,
                maxLife: Math.random() * 0.6 + 0.4,
                color
            });
        }
    }

    public update(speed: number, deltaSec: number, playerX: number = 0) {
        const rangeX = 10 * this.laneWidth * 2; // 10 lanes left & right

        // Update high-speed starfield particles, following player X position
        for (const star of this.stars) {
            star.pos.z -= speed * 1.5 * deltaSec;

            // Respawn if particle passed camera OR drifted outside 10-lane player range
            if (star.pos.z <= 1.0 || Math.abs(star.pos.x - playerX) > 30) {
                star.pos.z = 95 + Math.random() * 10;
                star.pos.x = playerX + (Math.random() - 0.5) * rangeX;
                star.pos.y = Math.random() * 20 + 0.5;
            }
        }

        // Update explosion fragments
        for (let i = this.explosions.length - 1; i >= 0; i--) {
            const exp = this.explosions[i];
            exp.life += deltaSec;
            exp.pos.x += exp.vel.x * deltaSec;
            exp.pos.y += exp.vel.y * deltaSec;
            exp.pos.z += exp.vel.z * deltaSec;
            exp.vel.y -= 9.8 * deltaSec; // gravity

            if (exp.life >= exp.maxLife) {
                this.explosions.splice(i, 1);
            }
        }
    }

    public render(renderer: Renderer3D, camera: Camera3D, screenWidth: number, screenHeight: number, stage: StageInfo) {
        // Render speed lines/stars
        const pTail = new Vector3D(0, 0, 0);
        for (const star of this.stars) {
            pTail.set(star.pos.x, star.pos.y, star.pos.z + star.length);
            renderer.drawLine3D(star.pos, pTail, camera, screenWidth, screenHeight, stage.accentColor, 0.6, 1.5);
        }

        // Render explosion fragments
        for (const exp of this.explosions) {
            const alpha = 1.0 - (exp.life / exp.maxLife);
            const pr = exp.pos.project(camera, screenWidth, screenHeight);
            if (pr.visible) {
                renderer.graphics.fillStyle(exp.color, alpha);
                renderer.graphics.fillCircle(pr.x, pr.y, Math.max(1, 4 * pr.scale * 0.05));
            }
        }
    }
}
