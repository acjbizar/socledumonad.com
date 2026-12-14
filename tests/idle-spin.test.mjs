import assert from 'node:assert/strict';
import test from 'node:test';
import { idleSpinStep } from '../www/idle-spin.mjs';

test('rotate one turn per minute of rendered time', () => {
    const step = idleSpinStep(10, 30, 0, false);
    assert.ok(Math.abs(step * 3000 - 2 * Math.PI) < 1e-12);
});

test('hold rotation during interaction, after interaction, and when paused', () => {
    assert.equal(idleSpinStep(20, 40, 0, true), 0);
    assert.equal(idleSpinStep(20, 40, 80, false), 0);
    assert.equal(idleSpinStep(undefined, 40, 0, false), 0);
});

test('resume without a jump after interaction or a suspended tab', () => {
    assert.equal(idleSpinStep(40, 90, 80, false), idleSpinStep(80, 90, 80, false));
    assert.equal(idleSpinStep(0, 10000, 0, false), idleSpinStep(9950, 10000, 0, false));
});
