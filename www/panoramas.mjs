// Source credits and license: panoramas/credits.txt.
export const panoramas = [
    'potsdamer-platz.webp',
    'evening-museum-courtyard.webp',
    'aviation-museum.webp',
    'table-mountain-2.webp',
];

export async function loadPanorama(load, choices = panoramas, random = Math.random) {
    const remaining = [...choices];

    while (remaining.length) {
        const [name] = remaining.splice(Math.floor(random() * remaining.length), 1);
        try {
            return await load(name);
        } catch {
            // An unavailable photograph must not stop another from being tried.
        }
    }

    return null;
}
