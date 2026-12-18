import {
    BoxGeometry, EquirectangularReflectionMapping, Mesh, MeshBasicMaterial,
    PerspectiveCamera, Scene, SRGBColorSpace, TextureLoader, TrackballControls, WebGLRenderer,
} from './vendor/three-renderer.mjs';
import { loadPanorama } from './panoramas.mjs';
import { idleSpinStep } from './idle-spin.mjs';
import { createOrbitMomentum } from './orbit-momentum.mjs';

const poster = document.getElementById('poster');
const footer = document.getElementById('scene-info');
const credit = document.getElementById('scene-credit');
const toggle = document.getElementById('spin-toggle');

function showCredit(place) {
    const link = (href, label) => {
        const a = document.createElement('a');
        a.href = href;
        a.textContent = label;
        return a;
    };
    credit.replaceChildren(
        link(place.source, place.place),
        ' · ' + place.author + ' · ',
        link(place.licenseUrl, place.license),
        ' · ' + (place.note ?? 'WebP version'),
    );
}

async function start() {
    // Fail quietly to the original cover art if WebGL2 is unavailable.
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { antialias: true });
    if (!context) return;

    const renderer = new WebGLRenderer({ canvas, context });
    const loader = new TextureLoader();
    const located = await loadPanorama(async place => ({
        place,
        environment: await loader.loadAsync('./panoramas/' + place.file),
    }));
    if (!located) {
        renderer.dispose();
        return;
    }
    const { place, environment } = located;
    const artwork = await loader.loadAsync('./front.png').catch(() => null);
    if (!artwork) {
        environment.dispose();
        renderer.dispose();
        return;
    }

    environment.mapping = EquirectangularReflectionMapping;
    environment.colorSpace = artwork.colorSpace = SRGBColorSpace;

    const scene = new Scene();
    scene.background = environment;
    const camera = new PerspectiveCamera(45, 1, 1, 1100);
    const heading = place.heading ?? 0;
    camera.position.set(-300 * Math.sin(heading), 0, 300 * Math.cos(heading));
    camera.lookAt(0, 0, 0);

    // Keep the original tiled face artwork multiplied with the reflection.
    const material = new MeshBasicMaterial({ map: artwork, envMap: environment, reflectivity: place.reflectivity ?? 1 });
    const cube = new Mesh(new BoxGeometry(100, 100, 100), material);
    cube.rotation.y = -heading + 0.26;
    scene.add(cube);
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Socle du Monad, a reflective cube. Drag to rotate; scroll or pinch to zoom.');
    document.body.append(canvas);

    const controls = new TrackballControls(camera, canvas);
    // Use direct tracking during a drag. Trackball's built-in damping also
    // moves while the pointer is held and depends on the display refresh rate.
    controls.staticMoving = true;
    const orbit = createOrbitMomentum(camera, controls.target);
    controls.minDistance = 92;
    controls.maxDistance = 700;
    let dirty = true;
    const render = () => {
        renderer.render(scene, camera);
        dirty = false;
    };
    const resize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);
        controls.handleResize();
        render();
    };
    resize();
    poster.hidden = true;

    showCredit(place);
    footer.hidden = false;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let paused = motionPreference.matches;
    let interacting = false;
    let resumeAt = 0;
    let previousTime;
    let orbitPointer = null;
    const pointers = new Set();
    canvas.addEventListener('pointerdown', event => {
        orbit.cancel();
        pointers.add(event.pointerId);
        orbitPointer = pointers.size === 1 && event.button === 0 ? event.pointerId : null;
    }, true);
    const finishPointer = event => {
        pointers.delete(event.pointerId);
        if (event.pointerId === orbitPointer) {
            if (event.type === 'pointerup' && !motionPreference.matches) {
                const now = performance.now();
                orbit.beginSample();
                controls.update();
                orbit.endSample(now, now - previousTime);
                orbit.release(now);
            } else {
                orbit.cancel();
            }
            orbitPointer = null;
        }
    };
    document.addEventListener('pointerup', finishPointer, true);
    document.addEventListener('pointercancel', finishPointer, true);
    canvas.addEventListener('wheel', () => orbit.cancel(), { capture: true, passive: true });
    window.addEventListener('blur', () => {
        orbit.cancel();
        orbitPointer = null;
        pointers.clear();
    });
    document.addEventListener('visibilitychange', () => orbit.cancel());
    const setPaused = value => {
        paused = value;
        toggle.textContent = paused ? 'Play' : 'Pause';
        toggle.setAttribute('aria-label', paused ? 'Start cube rotation' : 'Pause cube rotation');
    };
    setPaused(paused);
    toggle.addEventListener('click', () => setPaused(!paused));
    motionPreference.addEventListener('change', event => {
        orbit.cancel();
        setPaused(event.matches);
    });
    controls.addEventListener('start', () => { interacting = true; });
    controls.addEventListener('end', () => {
        interacting = false;
        resumeAt = performance.now() + 2400;
    });
    controls.addEventListener('change', () => { dirty = true; });
    renderer.setAnimationLoop(now => {
        orbit.beginSample();
        controls.update();
        if (orbitPointer !== null && !motionPreference.matches) {
            orbit.endSample(now, now - previousTime);
        }
        if (orbit.advance(now)) dirty = true;
        const step = idleSpinStep(previousTime, now, resumeAt, paused || interacting || canvas.hidden);
        previousTime = now;
        if (step) {
            cube.rotation.y = (cube.rotation.y + step) % (2 * Math.PI);
            dirty = true;
        }
        if (dirty && !canvas.hidden) render();
    });
    window.addEventListener('resize', resize);
    document.addEventListener('fullscreenchange', resize);
    document.addEventListener('keydown', event => {
        if (event.key.toLowerCase() !== 'm' || event.repeat ||
            event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const change = document.fullscreenElement
            ? document.exitFullscreen?.()
            : document.documentElement.requestFullscreen?.();
        change?.catch(() => {});
    });
    canvas.addEventListener('webglcontextlost', () => {
        canvas.hidden = true;
        poster.hidden = false;
        footer.hidden = true;
    });
    canvas.addEventListener('webglcontextrestored', () => {
        canvas.hidden = false;
        resize();
        poster.hidden = true;
        footer.hidden = false;
    });
}

start().catch(error => console.error('Could not render Socle du Monad:', error));
