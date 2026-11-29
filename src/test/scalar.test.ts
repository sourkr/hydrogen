import { describe, expect, it } from 'vitest'
import { deg } from '../math/scalar.ts'

describe('deg', () => {
    it('converts degrees to radians', () => {
        expect(deg(0)).toBe(0)
        expect(deg(90)).toBeCloseTo(Math.PI / 2)
        expect(deg(180)).toBeCloseTo(Math.PI)
        expect(deg(-90)).toBeCloseTo(-Math.PI / 2)
    })
})
