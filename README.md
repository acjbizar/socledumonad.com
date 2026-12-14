# [Socle du Monad](https://socledumonad.com/)

Base of the Monad. Hommage to everything. Inspired by Piero Manzoni. Domain name + website, 2012.

![Screenshot.](https://netplasticism.com/images/screenshot-1024x768-222.jpg)

## Running the artwork

Serve `www/` over HTTP(S). For a local preview:

```sh
python3 -m http.server 8000 --directory www
```

Open <http://localhost:8000/>. Drag to orbit, scroll or pinch to zoom, and
press `M` to toggle fullscreen where the browser supports it. A random
[self-hosted panorama](www/panoramas/credits.txt) supplies both the backdrop
and the cube’s reflection. If WebGL 2 or the images are unavailable, the
page shows the original cover art. There is no location prompt or service key.

No build step is needed to deploy `www/`. To rebuild the checked-in
Three.js bundle or run the tests:

```sh
npm ci
npm run build:vendor
npm test
```
