export type vec2 = Float32Array
export type vec3 = Float32Array | number[]
export type vec4 = Float32Array

export namespace vec2 {
    export const BYTE_LENGTH = Float32Array.BYTES_PER_ELEMENT * 2

    export function create(x = 0, y = x): vec2 {
        return new Float32Array([ x, y ])
    }
    

    export function clone(v: vec2, dest: vec2 = new Float32Array(2)) {
        dest[0] = v[0]
        dest[1] = v[1]

        return dest
    }

    export function set(x: number, y: number, dest: vec2) {
        dest[0] = x
        dest[1] = y
    }

    export function zero(dest: vec2) {
        dest[0] = 0
        dest[1] = 0
    }
}

export namespace vec3 {
    export const BYTE_LENGTH = Float32Array.BYTES_PER_ELEMENT * 3
    export const ELEMENT_COUNT = 3

    export function create(x = 0, y = x, z = x): vec3 {
        return new Float32Array([ x, y, z ])
    }

    export function add(a: vec3, b: vec3, dest: vec3 = new Float32Array(3)): vec3 {
        dest[0] = a[0] + b[0]
        dest[1] = a[1] + b[1]
        dest[2] = a[2] + b[2]

        return dest
    }

    export function addScaled(a: vec3, b: vec3, n: number, dest: vec3 = new Float32Array(3)) {
        dest[0] = a[0] + b[0] * n
        dest[1] = a[1] + b[1] * n
        dest[2] = a[2] + b[2] * n

        return dest
    }

    export function mul(a: vec3, b: vec3, dest: vec3 = new Float32Array(3)): vec3 {
        dest[0] = a[0] * b[0]
        dest[1] = a[1] * b[1]
        dest[2] = a[2] * b[2]

        return dest
    }

    export function mulScalar(v: vec3, n: number, dest: vec3 = new Float32Array(3)) {
        dest[0] = v[0] * n
        dest[1] = v[1] * n
        dest[2] = v[2] * n

        return dest
    }

    export function normalize(v: vec3, dest: vec3 = new Float32Array(3)) {
        const v0 = v[0]
        const v1 = v[1]
        const v2 = v[2]

        const lenSq = v0 * v0 + v1 * v1 + v2 * v2;
        const scale = lenSq > 0 ? 1 / Math.sqrt(lenSq) : 1;

        dest[0] = v0 * scale;
        dest[1] = v1 * scale;
        dest[2] = v2 * scale;

        return dest;
    }

    export function sin(v: vec3, dest: vec3 = new Float32Array(3)) {
        dest[0] = Math.sin(v[0])
        dest[1] = Math.sin(v[1])
        dest[2] = Math.sin(v[2])

        return dest
    }

    export function cos(v: vec3, dest: vec3 = new Float32Array(3)) {
        dest[0] = Math.cos(v[0])
        dest[1] = Math.cos(v[1])
        dest[2] = Math.cos(v[2])

        return dest
    }

    // export function write(v: vec3, )

    export function zero(dest: vec3) {
        dest[0] = 0
        dest[1] = 0
        dest[2] = 0
    }
}

export namespace vec4 {
    export const BYTE_LENGTH = Float32Array.BYTES_PER_ELEMENT * 4
}