import { vec3, type Vec3 } from "wgpu-matrix";

export enum Face {
    SOUTH,
    NORTH,
    EAST,
    WEST,
    TOP,
    BOTTOM
}

const FACES = new Map([
    [Face.SOUTH , { n: [  0,  0, -1 ], u: [  1, 0,  0 ], v: [ 0, 1, 0 ] }],
    [Face.EAST  , { n: [  1,  0,  0 ], u: [  0, 0,  1 ], v: [ 0, 1, 0 ] }],
    [Face.NORTH , { n: [  0,  0,  1 ], u: [ -1, 0,  0 ], v: [ 0, 1, 0 ] }],
    [Face.WEST  , { n: [ -1,  0,  0 ], u: [  0, 0, -1 ], v: [ 0, 1, 0 ] }],
    [Face.TOP   , { n: [  0,  1,  0 ], u: [  1, 0,  0 ], v: [ 0, 0, 1 ] }],
    [Face.BOTTOM, { n: [  0, -1,  0 ], u: [ -1, 0,  0 ], v: [ 0, 0, 1 ] }],
])

const CORNERS = [
    [ -1, -1 ],
    [ -1,  1 ],
    [  1,  1 ],
    [  1, -1 ],
    [ -1, -1 ],
    [  1,  1 ],
]

// export const NORMAL_FACE_MAP = new Map([
//     [ [  0,  0,  1 ], Face.NORTH  ],
//     [ [  0,  0, -1 ], Face.SOUTH  ],
//     [ [  1,  0,  0 ], Face.EAST   ],
//     [ [ -1,  0,  0 ], Face.WEST   ],
//     [ [  0,  1,  0 ], Face.TOP    ],
//     [ [  0, -1,  0 ], Face.BOTTOM ],
// ])

export class Voxel {
    static BYTES_PER_VERTEX = 4 * 3 * 2
    static BYTES_PER_FACE = this.BYTES_PER_VERTEX * 6

    constructor(public position: Vec3, public color: Vec3) {}

    static getFaceFromNormal(n: Vec3) {
        if (n[0] ==  1) return Face.EAST
        if (n[0] == -1) return Face.WEST
        if (n[1] ==  1) return Face.TOP
        if (n[1] == -1) return Face.BOTTOM
        if (n[2] ==  1) return Face.NORTH
        if (n[3] == -1) return Face.SOUTH
    }

    static createFace(face: Face, position: Vec3, color: Vec3, device: GPUDevice, buffer: GPUBuffer, offset: number) {
        const { n , u, v } = FACES.get(face)!

        for(let [ a, b ] of CORNERS) {
            const au = vec3.mulScalar(u, a)
            const bv = vec3.mulScalar(v, b)
            
            const vertex = vec3.addScaled(position, vec3.add(n, vec3.add(au, bv)), 0.5)

            device.queue.writeBuffer(buffer, offset, vertex)
            device.queue.writeBuffer(buffer, offset + 12, color)

            offset += Voxel.BYTES_PER_VERTEX
        }
    }
}