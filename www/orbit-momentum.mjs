const DECAY_TIME = 160;
const RELEASE_GRACE = 75;
const MAX_SPEED = 0.006;
const MIN_SPEED = 0.00006;

export function createOrbitMomentum(camera, target) {
    const before = camera.quaternion.clone();
    const rotation = before.clone();
    const axis = camera.up.clone();
    let speed = 0;
    let lastMotion = -Infinity;
    let coastAt = null;

    return {
        cancel() {
            speed = 0;
            lastMotion = -Infinity;
            coastAt = null;
        },
        beginSample() {
            before.copy(camera.quaternion).invert();
        },
        endSample(now, elapsed) {
            if (!(elapsed > 0) || elapsed > 80) return;
            rotation.multiplyQuaternions(camera.quaternion, before).normalize();
            // Quaternions q and -q represent the same rotation. Prefer the
            // shorter arc before extracting its world-space axis.
            const sign = rotation.w < 0 ? -1 : 1;
            const length = Math.hypot(rotation.x, rotation.y, rotation.z);
            if (length < 0.00001) return;
            const angle = 2 * Math.atan2(length, Math.abs(rotation.w));
            axis.set(rotation.x, rotation.y, rotation.z).multiplyScalar(sign / length);
            speed = Math.min(MAX_SPEED, angle / elapsed);
            lastMotion = now;
        },
        release(now) {
            const age = Math.max(0, now - lastMotion);
            if (age <= RELEASE_GRACE && speed > MIN_SPEED) {
                speed *= Math.exp(-age / RELEASE_GRACE);
                coastAt = now;
            }
        },
        advance(now) {
            if (coastAt === null) return false;
            const elapsed = Math.max(0, now - coastAt);
            if (!elapsed) return false;
            // Do not jump the view when an inactive tab wakes.
            if (elapsed > 100 || speed <= MIN_SPEED) {
                this.cancel();
                return false;
            }
            const remaining = Math.exp(-elapsed / DECAY_TIME);
            rotation.setFromAxisAngle(axis, speed * DECAY_TIME * (1 - remaining));
            camera.position.sub(target).applyQuaternion(rotation).add(target);
            camera.up.applyQuaternion(rotation);
            camera.lookAt(target);
            speed *= remaining;
            coastAt = now;
            return true;
        },
    };
}
