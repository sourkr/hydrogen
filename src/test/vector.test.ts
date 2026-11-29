import { describe, expect, it } from 'vitest'
import { vec2, vec3 } from '../math/vector.ts'

describe('vec2', () => {
    it('creates a vector', () => {
        expect(Array.from(vec2.create())).toEqual([0, 0])
        expect(Array.from(vec2.create(1))).toEqual([1, 1])
        expect(Array.from(vec2.create(1, 2))).toEqual([1, 2])
    })

    it('zeros an existing vector in place', () => {
        const v = vec2.create(3, 4)
        vec2.zero(v)
        expect(Array.from(v)).toEqual([0, 0])
    })
})

describe('vec3', () => {
    it('adds two vectors', () => {
        expect(Array.from(vec3.add(vec3.create(1, 2, 3), vec3.create(4, 5, 6))))
            .toEqual([5, 7, 9])
    })

    it('adds a scaled vector', () => {
        expect(Array.from(vec3.addScaled(vec3.create(1, 2, 3), vec3.create(4, 5, 6), 2)))
            .toEqual([9, 12, 15])
    })

    it('writes into the destination vector when provided', () => {
        const dest = vec3.create()
        const result = vec3.add(vec3.create(1, 2, 3), vec3.create(4, 5, 6), dest)
        expect(result).toBe(dest)
        expect(Array.from(dest)).toEqual([5, 7, 9])
    })

    it('normalizes a vector', () => {
        const result = vec3.normalize(vec3.create(3, 0, 4))
        expect(result[0]).toBeCloseTo(0.6)
        expect(result[1]).toBeCloseTo(0)
        expect(result[2]).toBeCloseTo(0.8)
        expect(Array.from(vec3.normalize(vec3.create()))).toEqual([0, 0, 0])
    })

    it('applies sin and cos component-wise', () => {
        const angles = vec3.create(0, Math.PI / 2, Math.PI)
        const sines = vec3.sin(angles)
        const cosines = vec3.cos(angles)
        expect(sines[0]).toBeCloseTo(0)
        expect(sines[1]).toBeCloseTo(1)
        expect(sines[2]).toBeCloseTo(0)
        expect(cosines[0]).toBeCloseTo(1)
        expect(cosines[1]).toBeCloseTo(0)
        expect(cosines[2]).toBeCloseTo(-1)
    })
})
