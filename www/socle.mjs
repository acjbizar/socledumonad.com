import {
    BoxGeometry, EquirectangularReflectionMapping, Mesh, MeshBasicMaterial,
    PerspectiveCamera, Scene, SRGBColorSpace, TextureLoader, TrackballControls, WebGLRenderer,
} from './vendor/three-renderer.mjs';
import { loadPanorama } from './panoramas.mjs';

const poster = document.getElementById('poster');

async function start() {
    // Fail quietly to the original cover art if WebGL2 is unavailable.
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { antialias: true });
    if (!context) return;

    const renderer = new WebGLRenderer({ canvas, context });
    const loader = new TextureLoader();
    const environment = await loadPanorama(name => loader.loadAsync('./panoramas/' + name));
    if (!environment) {
        renderer.dispose();
        return;
    }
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
    camera.position.set(0, 0, 300);

    // Keep the original tiled face artwork multiplied with the reflection.
    const material = new MeshBasicMaterial({ map: artwork, envMap: environment });
    scene.add(new Mesh(new BoxGeometry(100, 100, 100), material));
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Socle du Monad, a reflective cube. Drag to rotate; scroll or pinch to zoom.');
    document.body.append(canvas);

    const controls = new TrackballControls(camera, canvas);
    controls.minDistance = 92;
    controls.maxDistance = 700;
    const render = () => renderer.render(scene, camera);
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

    controls.addEventListener('change', render);
    renderer.setAnimationLoop(() => controls.update());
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
    });
    canvas.addEventListener('webglcontextrestored', () => {
        canvas.hidden = false;
        resize();
        poster.hidden = true;
    });
}

start().catch(error => console.error('Could not render Socle du Monad:', error));
