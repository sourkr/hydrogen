import { vec3 } from "../math/vector"

const FACES = [
    { n: [ 0, 0,-1], u: [ 1,0, 0], v: [0, 1, 0] }, // front
    { n: [ 0, 0, 1], u: [-1,0, 0], v: [0, 1, 0] }, // back
    { n: [-1, 0, 0], u: [ 0,0,-1], v: [0, 1, 0] }, // left
    { n: [ 1, 0, 0], u: [ 0,0, 1], v: [0, 1, 0] }, // right
    { n: [ 0,-1, 0], u: [ 1,0, 0], v: [0, 0,-1] }, // bottom
    { n: [ 0, 1, 0], u: [ 1,0, 0], v: [0, 0, 1] }, // top
] as const

const CORNERS = [[-1,-1], [1,-1], [1,1], [-1,-1], [1,1], [-1,1]] as const

export class Voxel {
    static VERTEX_COUNT = 12 * 3
    static BYTE_LENGTH = Voxel.VERTEX_COUNT * vec3.BYTE_LENGTH * 2

    constructor(public position: vec3, public color: vec3) {}

    createMesh() {
        const out = new Float32Array(Voxel.VERTEX_COUNT * 6)
        const [px, py, pz] = this.position
        const [cr, cg, cb] = this.color   // don't name these a/b — corners use a/b
        let i = 0

        for (const { n, u, v } of FACES) {
            for (const [a, b] of CORNERS) {
                out[i++] = px + (n[0] + a * u[0] + b * v[0]) * 0.5
                out[i++] = py + (n[1] + a * u[1] + b * v[1]) * 0.5
                out[i++] = pz + (n[2] + a * u[2] + b * v[2]) * 0.5
                out[i++] = cr
                out[i++] = cg
                out[i++] = cb
            }
        }

        return out
    }
}