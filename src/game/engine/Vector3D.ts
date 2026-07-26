export interface Point2D {
    x: number;
    y: number;
    scale: number;
    visible: boolean;
}

export interface Camera3D {
    x: number;
    y: number;
    z: number;
    fov: number;
    horizonY: number;
}

export class Vector3D {
    public x: number;
    public y: number;
    public z: number;

    constructor(x: number = 0, y: number = 0, z: number = 0) {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    public set(x: number, y: number, z: number): this {
        this.x = x;
        this.y = y;
        this.z = z;
        return this;
    }

    public copy(other: Vector3D): this {
        this.x = other.x;
        this.y = other.y;
        this.z = other.z;
        return this;
    }

    public clone(): Vector3D {
        return new Vector3D(this.x, this.y, this.z);
    }

    /**
     * Projects 3D point (X, Y, Z) to 2D screen coordinates (ScreenX, ScreenY)
     */
    public project(camera: Camera3D, screenWidth: number, screenHeight: number): Point2D {
        const relZ = this.z - camera.z;
        if (relZ <= 0.1) {
            return { x: 0, y: 0, scale: 0, visible: false };
        }

        const scale = camera.fov / relZ;
        const cx = screenWidth * 0.5;
        const cy = screenHeight * camera.horizonY;

        const screenX = cx + (this.x - camera.x) * scale;
        const screenY = cy - (this.y - camera.y) * scale;

        return {
            x: screenX,
            y: screenY,
            scale,
            visible: true
        };
    }
}
