import { vec3 } from "wgpu-matrix";
import { Camera, Renderer } from "./graphic/renderer"
import { Voxel } from "./graphic/voxel";
import { GameInputManager } from "./InputManager"

const canvas = document.getElementById("can") as HTMLCanvasElement

canvas.width = innerWidth * devicePixelRatio
canvas.height = innerHeight * devicePixelRatio

const renderer = await Renderer.create(canvas)
const camera = new Camera(Math.PI / 3, canvas.width / canvas.height)
const gameInput = new GameInputManager(canvas)

async function main() {
    for(let z = 0; z < 16; z++) {
        for(let x = 0; x < 16; x++) {
            renderer.mesh.add(new Voxel(vec3.create(x, 0, z), vec3.create(x/15, z/15, 1)))
        }
    }

    renderer.mesh.createMesh()
    
    console.log(`vertex count: ${renderer.mesh.vertexCount}`)

    vec3.set(8, 2, 8, camera.position)

    requestAnimationFrame(frame)
}

canvas.addEventListener("click", () => {
    gameInput.lock()
})

const speed = 2
const sensitivity = 0.002

let lastTime = performance.now()

function frame(t: number = 0) {
    const deltaTime = (t - lastTime) / 1000
    lastTime = t

    requestAnimationFrame(frame)

    vec3.addScaled(camera.rotation, gameInput.rotation, sensitivity, camera.rotation)
    
    const movement = gameInput.calculateFrontDirection()

    const right = vec3.mulScalar(vec3.create(camera.right[0], 0, camera.right[2]), movement[0])
    const up = vec3.mulScalar(vec3.create(0, 1, 0), movement[1])
    const front = vec3.mulScalar(vec3.create(camera.front[0], 0, camera.front[2]), movement[2])

    const final = vec3.add(vec3.add(right, up), front)
    vec3.normalize(final, final)

    vec3.addScaled(camera.position, final, speed * deltaTime, camera.position)

    renderer.render(camera)
}


await main()