import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import test from 'node:test';
import { loadPanorama, panoramas } from '../www/panoramas.mjs';

test('each listed panorama is present and selectable', async () => {
    for (const [index, path] of panoramas.entries()) {
        const choice = await loadPanorama(async entry => {
            const name = entry.file;
            await access(new URL('../www/panoramas/' + name, import.meta.url));
            return name;
        }, panoramas, () => (index + 0.1) / panoramas.length);
        assert.equal(choice, path.file);
        assert.match(path.source, /^https:\/\//);
        assert.match(path.licenseUrl, /^https:\/\//);
    }
});

test('retry a different panorama when loading fails', async () => {
    const seen = [];
    const result = await loadPanorama(async name => {
        seen.push(name);
        if (name === 'first') throw new Error('not found');
        return name;
    }, ['first', 'second'], () => 0);
    assert.deepEqual(seen, ['first', 'second']);
    assert.equal(result, 'second');
});

test('stop after trying each unavailable panorama once', async () => {
    const seen = [];
    assert.equal(await loadPanorama(async name => {
        seen.push(name);
        throw new Error('not found');
    }, ['a', 'b', 'c'], () => 0.99), null);
    assert.deepEqual(seen, ['c', 'b', 'a']);
});
