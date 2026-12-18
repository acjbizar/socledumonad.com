const commons = file => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file);
const cc = (code, version) => 'https://creativecommons.org/licenses/' + code + '/' + version + '/';

export const panoramas = [
    {
        file: 'heron-bommie.webp',
        heading: 1.62,
        place: 'Heron Bommie, Great Barrier Reef',
        author: 'Underwater Earth / XL Catlin Seaview Survey / Christophe Bailhache',
        source: commons('Heron_Bommie_SVII.jpg'),
        license: 'CC BY-SA 3.0',
        licenseUrl: cc('by-sa', '3.0'),
    },
    {
        file: 'red-square.webp',
        heading: 1.9,
        place: 'Red Square, Moscow',
        author: 'A.Savin, Wikipedia; crop by Soerfm',
        source: commons('Panorama_360_Red_Square_edit.jpg'),
        license: 'CC BY-SA 3.0',
        licenseUrl: cc('by-sa', '3.0'),
        note: 'Sky and ground extended beyond the photographed strip',
    },
    {
        file: 'curiosity-sol-2082.webp',
        heading: 1.57,
        place: 'Gale Crater, Mars',
        author: 'NASA/JPL-Caltech/MSSS/Kevin M. Gill',
        source: commons('MSL_Sol_2082_-_Spherical_Projection_(42223856724).jpg'),
        license: 'CC BY 2.0',
        licenseUrl: cc('by', '2.0'),
    },
    {
        file: 'castor-summit.webp',
        place: 'Castor summit, Pennine Alps',
        author: 'Lino Schmid',
        source: commons('Castor_Spherical_Panorama.jpg'),
        license: 'CC BY-SA 4.0',
        licenseUrl: cc('by-sa', '4.0'),
    },
    {
        file: 'san-rocco-chapel.webp',
        heading: 1.56,
        place: 'San Rocco chapel, Faggeto Lario',
        author: 'Kaitu',
        source: commons('Cappella_di_San_Rocco_(Faggeto_Lario)_-_photosphere_of_interior.jpg'),
        license: 'CC0 1.0',
        licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    },
    {
        file: 'salford-anechoic.webp',
        heading: 1.57,
        place: 'Anechoic chamber, University of Salford',
        author: 'Daniel Wong-McSweeney / Acoustics Research Centre',
        source: commons('360_anechoic_chamber_salford_university_uk.jpg'),
        license: 'CC BY 4.0',
        licenseUrl: cc('by', '4.0'),
    },
    {
        file: 'iss-cupola.webp',
        heading: 0.32,
        reflectivity: 0.82,
        place: 'Cupola, International Space Station',
        author: 'NASA / Expedition 45',
        source: commons('ISS-45_Atlantic_Ocean_seen_from_the_Cupola.jpg'),
        license: 'NASA media use guidelines',
        licenseUrl: 'https://www.nasa.gov/nasa-brand-center/images-and-media/',
        note: 'Reprojected fisheye; unphotographed area fades to black',
    },
    {
        file: 'greenhouse-after-dark.webp',
        heading: 1.57,
        place: 'Abandoned greenhouse, after dark',
        author: 'Andreas Mischok / Poly Haven',
        source: 'https://polyhaven.com/a/abandoned_greenhouse',
        license: 'CC0 1.0',
        licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
        note: 'Day-for-night color grade',
    },
];

export async function loadPanorama(load, choices = panoramas, random = Math.random) {
    const remaining = [...choices];

    while (remaining.length) {
        const [choice] = remaining.splice(Math.floor(random() * remaining.length), 1);
        try {
            return await load(choice);
        } catch {
            // An unavailable photograph must not stop another from being tried.
        }
    }

    return null;
}
