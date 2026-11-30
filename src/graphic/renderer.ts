import vertex from "../assets/shader/vertex.wgsl?raw"
import fragment from "../assets/shader/fragment.wgsl?raw"
import { Face, Voxel } from "./voxel";
import { getDevice } from "./gpu";
import { mat4, vec3 } from "wgpu-matrix";

export class Renderer {
    mesh: MeshManager

    #context: GPUCanvasContext
    #device: GPUDevice
    #format: GPUTextureFormat
    #pipeline?: GPURenderPipeline
    #bindGroup?: GPUBindGroup

    // #vertexBuffer: GPUBuffer
    #cameraBuffer: GPUBuffer

    #depthTexture: GPUTexture

    static async create(canvas: HTMLCanvasElement) {
        return new Renderer(canvas, await getDevice())
    }

    private constructor(canvas: HTMLCanvasElement, device: GPUDevice) {
        this.#context = canvas.getContext("webgpu") as GPUCanvasContext
        this.#device = device
        this.mesh = new MeshManager(device)

        this.#format = navigator.gpu.getPreferredCanvasFormat()
        
        this.#context.configure({
            device,
            format: this.#format,
            alphaMode: "opaque"
        })

        // this.#vertexBuffer = device.createBuffer({
        //     size: Voxel.BYTE_LENGTH,
        //     usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
        // })

        this.#cameraBuffer = device.createBuffer({
            size: Camera.BYTE_LENGTH,
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
        })

        this.#depthTexture = device.createTexture({
            size: [ this.#context.canvas.width, this.#context.canvas.height ],
            format: "depth24plus",
            usage: GPUTextureUsage.RENDER_ATTACHMENT
        })

        this.#setupPipeline()
    }

    #setupPipeline() {
        const vertexShader = this.#device.createShaderModule({ code: vertex })
        const fragmentShader = this.#device.createShaderModule({ code: fragment })

        const bindGroupLayout = this.#device.createBindGroupLayout({
            entries: [{
                binding: 0,
                visibility: GPUShaderStage.VERTEX,
                buffer: {
                    type: "uniform"
                }
            }]
        })

        const pipelineLayout = this.#device.createPipelineLayout({
            bindGroupLayouts: [ bindGroupLayout ]
        })

        this.#bindGroup = this.#device.createBindGroup({
            layout: bindGroupLayout,
            entries: [{
                binding: 0,
                resource: {
                    buffer: this.#cameraBuffer!
                }
            }]
        })

        this.#pipeline = this.#device.createRenderPipeline({
            layout: pipelineLayout,

            vertex: {
                module: vertexShader,

                buffers: [{
                    arrayStride: 12 * 2,

                    attributes: [
                        {
                            shaderLocation: 0,
                            offset: 0,
                            format: "float32x3"
                        }, {
                            shaderLocation: 1,
                            offset: 12,
                            format: "float32x3"
                        }
                    ]
                }]
            },

            fragment: {
                module: fragmentShader,
                targets: [{ format: this.#format }]
            },

            depthStencil: {
                format: "depth24plus",
                depthWriteEnabled: true,
                depthCompare: "less"
            },

            primitive: {

                topology: "triangle-list"
            }
        })
    }

    render(camera: Camera) {
        camera.update(this.#cameraBuffer!, this.#device)

        
        const encoder = this.#device.createCommandEncoder()
        
        const pass = encoder.beginRenderPass({
            colorAttachments: [{
                view: this.#context.getCurrentTexture().createView(),
                clearValue: [0, 0, 0],
                loadOp: "clear",
                storeOp: "store"
            }],
            depthStencilAttachment: {
                view: this.#depthTexture!.createView(),
                depthClearValue: 1,
                depthLoadOp: "clear",
                depthStoreOp: "store"
            }
        })

        pass.setPipeline(this.#pipeline!)
        pass.setBindGroup(0, this.#bindGroup)
        pass.setVertexBuffer(0, this.mesh.buffer)
        pass.draw(this.mesh.vertexCount)
        pass.end()

        this.#device.queue.submit([ encoder.finish() ])
    }
}

export class Camera {
    static readonly BYTE_LENGTH = 4 * 4 * 4 * 2

    #projection = mat4.create()
    #view = mat4.create()
    
    front = vec3.create(0, 0, 1)
    up    = vec3.create(0, 1, 0)
    right = vec3.create(1, 0, 0)
    
    position = vec3.create()
    rotation = vec3.create()

    constructor(
        public fov: number,
        public aspect: number,
        public near: number = 0.1,
        public far: number = 100,
    ) {}

    get projectionMatrix() { return this.#projection }

    update(buffer: GPUBuffer, device: GPUDevice) {
        this.#updateProjection()
        this.#updateView()

        device.queue.writeBuffer(buffer, 0, this.#projection)
        device.queue.writeBuffer(buffer, this.#projection.byteLength, this.#view)
    }

    #updateProjection() {
        const f = 1 / Math.tan(this.fov / 2)
        const A = this.far / (this.far - this.near)
        const B = -(this.near * this.far) / (this.far - this.near)

        this.#projection[0] = f / this.aspect
        this.#projection[1] = 0
        this.#projection[2] = 0
        this.#projection[3] = 0

        this.#projection[4] = 0
        this.#projection[5] = f
        this.#projection[6] = 0
        this.#projection[7] = 0

        this.#projection[8] = 0
        this.#projection[9] = 0
        this.#projection[10] = A
        this.#projection[11] = 1

        this.#projection[12] = 0
        this.#projection[13] = 0
        this.#projection[14] = B
        this.#projection[15] = 0
    }

    #updateView() {
        const [ x, y, z ] = this.position
        const [ yaw, _, pitch ] = this.rotation

        const cosY = Math.cos(yaw)
        const sinY = Math.sin(yaw)
        const cosP = Math.cos(pitch)
        const sinP = Math.sin(pitch)


        this.right[0] = cosY
        this.right[1] = 0
        this.right[2] = -sinY

        this.up[0] = -sinY * sinP
        this.up[1] = cosP
        this.up[2] = -cosY * sinP

        this.front[0] = sinY * cosP
        this.front[1] = sinP
        this.front[2] = cosY * cosP


        this.#view[0] = this.right[0]
        this.#view[1] = this.up[0]
        this.#view[2] = this.front[0]
        this.#view[3] = 0

        this.#view[4] = this.right[1]
        this.#view[5] = this.up[1]
        this.#view[6] = this.front[1]
        this.#view[7] = 0

        this.#view[8] = this.right[2]
        this.#view[9] = this.up[2]
        this.#view[10] = this.front[2]
        this.#view[11] = 0

        this.#view[12] = -(this.right[0] * x + this.right[1] * y + this.right[2] * z)
        this.#view[13] = -(this.up[0] * x + this.up[1] * y + this.up[2] * z)
        this.#view[14] = -(this.front[0] * x + this.front[1] * y + this.front[2] * z)
        this.#view[15] = 1
    }
}




class MeshManager {
    buffer: GPUBuffer
    vertexCount = 0

    #device: GPUDevice
    #cpuBuffer = new Float32Array(1024 * 4)
    // #length = 0
    #offset = 0
    #capacity = 1024 * 4 * 4

    constructor(device: GPUDevice) {
        this.#device = device

        this.buffer = device.createBuffer({
            size: this.#cpuBuffer.byteLength,
            usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
        })
    }

    add(voxel: Voxel) {
        // let offset = 0

        if (this.#offset > (this.#capacity - Voxel.BYTES_PER_FACE * 6)) {
            throw new Error("out of veretex buffer capacity.")
        }

        voxel.createFace(Face.NORTH , this.#device, this.buffer, this.#offset)
        voxel.createFace(Face.SOUTH , this.#device, this.buffer, this.#offset + Voxel.BYTES_PER_FACE)
        voxel.createFace(Face.EAST  , this.#device, this.buffer, this.#offset + Voxel.BYTES_PER_FACE * 2)
        voxel.createFace(Face.WEST  , this.#device, this.buffer, this.#offset + Voxel.BYTES_PER_FACE * 3)
        voxel.createFace(Face.TOP   , this.#device, this.buffer, this.#offset + Voxel.BYTES_PER_FACE * 4)
        voxel.createFace(Face.BOTTOM, this.#device, this.buffer, this.#offset + Voxel.BYTES_PER_FACE * 5)

        this.#offset += Voxel.BYTES_PER_FACE * 6
        this.vertexCount += 12 * 3       
    }
}