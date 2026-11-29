type mat4 = Float32Array

export namespace mat4 {
    export const BYTE_LENGTH = Float32Array.BYTES_PER_ELEMENT * 16

    export function create(
        ax = 0,
        ay = ax,
        az = ax,
        aw = ax,

        bx = ax,
        by = ax,
        bz = ax,
        bw = ax,

        cx = ax,
        cy = ax,
        cz = ax,
        cw = ax,

        dx = ax,
        dy = ax,
        dz = ax,
        dw = ax,
    ): mat4 {
        return new Float32Array([
            ax, ay, az, aw,
            bx, by, bz, bw,
            cx, cy, cz, cw,
            dx, dy, dz, dw
        ])
    }
}