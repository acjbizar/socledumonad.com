import assert from 'node:assert/strict';
import test from 'node:test';
import { PerspectiveCamera, Vector3 } from 'three';
import { createOrbitMomentum } from '../www/orbit-momentum.mjs';

function release(age = 10) {
    const target = new Vector3();
    const camera = new PerspectiveCamera();
    const y = new Vector3(0, 1, 0);
    camera.position.set(0, 0, 300);
    camera.lookAt(target);
    const orbit = createOrbitMomentum(camera, target);
    orbit.beginSample();
    camera.position.applyAxisAngle(y, 0.06);
    camera.lookAt(target);
    orbit.endSample(50, 20);
    orbit.release(50 + age);
    return { camera, orbit };
}

test('coasts in the drag direction, preserving distance from the cube', () => {
    const { camera, orbit } = release();
    const before = camera.position.x;
    assert.equal(orbit.advance(76), true);
    assert.ok(camera.position.x > before);
    assert.ok(Math.abs(camera.position.length() - 300) < 1e-10);
});

test('exponential decay has the same result at different display rates', () => {
    const coast = step => {
        const { camera, orbit } = release();
        for (let t = 60 + step; t <= 300; t += step) orbit.advance(t);
        return camera.position;
    };
    assert.ok(coast(8).distanceTo(coast(16)) < 1e-10);
});

test('does not coast from a stale drag or jump on a resumed tab', () => {
    assert.equal(release(100).orbit.advance(166), false);
    assert.equal(release().orbit.advance(600), false);
});

test('a new interaction can immediately cancel existing momentum', () => {
    const { orbit } = release();
    assert.equal(orbit.advance(76), true);
    orbit.cancel();
    assert.equal(orbit.advance(92), false);
});
