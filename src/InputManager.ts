import { vec2, vec3 } from "./math/vector";

const MOVEMENT_KEY_MAP = new Map([
    ["KeyS",      vec3.create( 0,  0, -1)],
    ["KeyW",      vec3.create( 0,  0,  1)],
    ["KeyA",      vec3.create(-1,  0,  0)],
    ["KeyD",      vec3.create( 1,  0,  0)],
    ["ShiftLeft", vec3.create( 0, -1,  0)],
    ["Space",     vec3.create( 0,  1,  0)],
])


export class GameInputManager {
    #canvas: HTMLCanvasElement
    #locked = false

    #heldKeys = new Set<string>()
    #movement = vec3.create()
    #rotation = vec2.create()

    #keydownCallback
    #keyupCallback

    constructor(canvas: HTMLCanvasElement) {
        this.#canvas = canvas

        this.#keydownCallback = this.#keydown.bind(this)
        this.#keyupCallback = this.#keyup.bind(this)

        window.addEventListener("keydown", this.#keydownCallback)
        window.addEventListener("keyup", this.#keyupCallback)

        canvas.addEventListener("mousemove", ev => {
            if (!this.#locked) return
            
            this.#rotation[0] += ev.movementX
            this.#rotation[1] -= ev.movementY
        })
    }

    async lock() {
        await this.#canvas.requestPointerLock()
        this.#locked = true
    }

    release(exit = false) {
        if (exit) document.exitPointerLock()
        this.#heldKeys.clear()
        this.#locked = false
    }

    get rotation() {
        const r = vec3.create(this.#rotation[0], 0, this.#rotation[1])
        vec2.zero(this.#rotation)
        return r
    }

    calculateFrontDirection() {
        vec3.zero(this.#movement)
        this.#heldKeys.forEach(key => vec3.add(this.#movement, MOVEMENT_KEY_MAP.get(key)!, this.#movement))
        return this.#movement
    }

    

    #keydown(ev: KeyboardEvent) {
        if (!this.#locked) return
        if (!MOVEMENT_KEY_MAP.has(ev.code)) return

        if (document.pointerLockElement == null) {
            this.release(true)
        }

        this.#heldKeys.add(ev.code)
    }

    #keyup(ev: KeyboardEvent) {
        if (!MOVEMENT_KEY_MAP.has(ev.code)) return

        this.#heldKeys.delete(ev.code)
    }
}