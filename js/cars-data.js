/**
 * THE CLASSIC VAULT — Curated Vehicle Registry
 * Authoritative historical & 3D coachwork metadata for all ten museum icons.
 */

export const VAULT_CARS = [
  {
    id: 1,
    slug: 'ferrari-250-gto',
    name: 'Ferrari 250 GTO',
    year: 1962,
    origin: 'Maranello, Italy',
    era: '1960s',
    category: 'Grand Touring Homologation',
    coachbuilder: 'Carrozzeria Scaglietti',
    designer: 'Giotto Bizzarrini & Sergio Scaglietti',
    chassisCode: '3705 GT',
    production: '36 Built (1962–1964)',
    valuation: '$70M+ Provenance Tier',
    engine: '3.0L Colombo Tipo 168/62 V12',
    power: '300 hp @ 7,500 rpm',
    transmission: '5-Speed Manual (Gated)',
    topSpeed: '280 km/h (174 mph)',
    weight: '880 kg (1,940 lbs)',
    wheelbase: '2,400 mm',
    colorName: 'Rosso Corsa',
    paintHex: '#9e171b',
    interiorColor: '#1d1c21',
    accentTrim: 'chrome',
    image: './assets/images/cars/ferrari-250-gto.jpg',
    modelPath: './assets/models/ferrari-250-gto.glb',
    shortDescription:
      'Homologated for FIA Group 3 GT racing, the 250 GTO fuses Bizzarrini wind-tunnel aerodynamics with Colombo’s singing 3.0-liter V12.',
    curatorialNote:
      'Regarded as the pinnacle of post-war collector motoring, only 36 examples left Maranello. Its triple D-shaped radiator intakes, covered Plexiglas headlamps, and Kammback spoiler turned raw competition engineering into rolling sculpture.',
    highlights: [
      'Six Weber 38 DCN twin-choke carburetors',
      'Hand-beaten aluminum Scaglietti body over tubular steel frame',
      '1962, 1963 & 1964 FIA International Championship winner'
    ],
    cameraPresets: {
      threeQuarter: { pos: [4.2, 1.55, 4.4], target: [0, 0.52, 0] },
      front: { pos: [0, 1.15, 5.1], target: [0, 0.5, 0] },
      rear: { pos: [0, 1.25, -5.1], target: [0, 0.55, 0] },
      side: { pos: [5.4, 1.1, 0], target: [0, 0.52, 0] },
      detail: { pos: [2.1, 0.85, 2.25], target: [0.55, 0.45, 1.15] },
      interior: { pos: [-0.28, 1.04, -0.35], target: [-0.28, 0.92, 0.65] }
    }
  },
  {
    id: 2,
    slug: 'mercedes-300sl-gullwing',
    name: 'Mercedes-Benz 300 SL Gullwing',
    year: 1957,
    origin: 'Stuttgart, Germany',
    era: '1950s',
    category: 'Tubular Spaceframe Coupe',
    coachbuilder: 'Daimler-Benz AG',
    designer: 'Friedrich Geiger & Rudolf Uhlenhaut',
    chassisCode: 'W198 I',
    production: '1,400 Coupes (1954–1957)',
    valuation: '$2.2M – $6.8M (Alloy)',
    engine: '3.0L M198 SOHC Inline-Six (Direct Injection)',
    power: '215 hp @ 5,800 rpm',
    transmission: '4-Speed Synchromesh Manual',
    topSpeed: '260 km/h (161 mph)',
    weight: '1,295 kg (2,855 lbs)',
    wheelbase: '2,400 mm',
    colorName: 'Silbergrau Metallic',
    paintHex: '#9ea5ad',
    interiorColor: '#6f1d24',
    accentTrim: 'chrome',
    image: './assets/images/cars/mercedes-300sl-gullwing.jpg',
    modelPath: './assets/models/mercedes-300sl-gullwing.glb',
    shortDescription:
      'Born from the Le Mans-winning W194 racer, the 300 SL pioneered mechanical direct fuel injection and unforgettable roof-hinged gullwing doors.',
    curatorialNote:
      'Because its ultra-stiff tubular spaceframe required high structural side sills, engineers devised upward-hinged doors that became an enduring architectural signature of 1950s German industrial brilliance.',
    highlights: [
      'World’s fastest production automobile upon 1954 debut',
      'First production four-stroke engine with Bosch direct fuel injection',
      'Signature eyebrow fender arches and chrome side fender strakes'
    ],
    cameraPresets: {
      threeQuarter: { pos: [4.3, 1.6, 4.3], target: [0, 0.56, 0] },
      front: { pos: [0, 1.15, 5.1], target: [0, 0.54, 0] },
      rear: { pos: [0, 1.25, -5.0], target: [0, 0.58, 0] },
      side: { pos: [5.4, 1.15, 0], target: [0, 0.56, 0] },
      detail: { pos: [2.3, 0.9, 1.9], target: [0.6, 0.55, 0.95] },
      interior: { pos: [-0.3, 1.08, -0.32], target: [-0.3, 0.94, 0.65] }
    }
  },
  {
    id: 3,
    slug: 'aston-martin-db5',
    name: 'Aston Martin DB5',
    year: 1963,
    origin: 'Newport Pagnell, England',
    era: '1960s',
    category: 'Continental Grand Tourer',
    coachbuilder: 'Carrozzeria Touring (Superleggera)',
    designer: 'Federico Formenti',
    chassisCode: 'DB5/1486/R',
    production: '1,059 Built (1963–1965)',
    valuation: '$1.4M – $3.2M',
    engine: '4.0L DOHC Inline-Six',
    power: '282 hp @ 5,500 rpm',
    transmission: '5-Speed ZF Manual',
    topSpeed: '233 km/h (145 mph)',
    weight: '1,502 kg (3,311 lbs)',
    wheelbase: '2,489 mm',
    colorName: 'Silver Birch',
    paintHex: '#b8bcc0',
    interiorColor: '#252329',
    accentTrim: 'chrome',
    image: './assets/images/cars/aston-martin-db5.jpg',
    modelPath: './assets/models/aston-martin-db5.glb',
    shortDescription:
      'Italian Superleggera aluminum coachwork paired with understated British aristocracy—the quintessential continental grand tourer of the 1960s.',
    curatorialNote:
      'Beneath its poised Silver Birch silhouette lies a 4.0-liter triple-SU inline-six and hand-formed alloy panels wrapped over a delicate lattice of small-diameter steel tubes.',
    highlights: [
      'Hand-built Carrozzeria Touring Superleggera aluminum body',
      'Triple SU HD8 carburetors and Girling four-wheel disc brakes',
      'Connolly leather cabin with Smiths instrumentation'
    ],
    cameraPresets: {
      threeQuarter: { pos: [4.35, 1.58, 4.4], target: [0, 0.56, 0] },
      front: { pos: [0, 1.15, 5.1], target: [0, 0.55, 0] },
      rear: { pos: [0, 1.25, -5.1], target: [0, 0.58, 0] },
      side: { pos: [5.5, 1.12, 0], target: [0, 0.56, 0] },
      detail: { pos: [2.15, 0.9, 2.25], target: [0.45, 0.52, 1.3] },
      interior: { pos: [0.3, 1.07, -0.32], target: [0.3, 0.93, 0.65] }
    }
  },
  {
    id: 4,
    slug: 'jaguar-e-type',
    name: 'Jaguar E-Type Series 1',
    year: 1961,
    origin: 'Coventry, England',
    era: '1960s',
    category: 'Aerodynamic Grand Tourer',
    coachbuilder: 'Jaguar Cars Ltd.',
    designer: 'Malcolm Sayer & Sir William Lyons',
    chassisCode: '885005 (3.8 FHC)',
    production: '7,669 Series 1 3.8 Coupes',
    valuation: '$350K – $1.1M (Flat-Floor)',
    engine: '3.8L XK DOHC Inline-Six',
    power: '265 hp @ 5,500 rpm',
    transmission: '4-Speed Moss Manual',
    topSpeed: '241 km/h (150 mph)',
    weight: '1,234 kg (2,720 lbs)',
    wheelbase: '2,438 mm',
    colorName: 'British Racing Green',
    paintHex: '#0f3626',
    interiorColor: '#8d5b34',
    accentTrim: 'chrome',
    image: './assets/images/cars/jaguar-e-type.jpg',
    modelPath: './assets/models/jaguar-e-type.glb',
    shortDescription:
      'Mathematically shaped by aircraft aerodynamicist Malcolm Sayer, the Series 1 E-Type famously drew Enzo Ferrari’s praise as the most beautiful car ever made.',
    curatorialNote:
      'Series 1 examples from 1961 feature faired-in glass headlights, an elongated front-hinged clamshell bonnet, and a monocoque central tub mated to a tubular front subframe.',
    highlights: [
      'Permanent exhibition piece in New York’s MoMA design collection',
      'Independent rear suspension with inboard disc brakes',
      'Signature twin central chrome exhaust outlets'
    ],
    cameraPresets: {
      threeQuarter: { pos: [4.35, 1.5, 4.5], target: [0, 0.5, 0] },
      front: { pos: [0, 1.05, 5.2], target: [0, 0.48, 0] },
      rear: { pos: [0, 1.18, -5.1], target: [0, 0.52, 0] },
      side: { pos: [5.5, 1.08, 0], target: [0, 0.5, 0] },
      detail: { pos: [2.2, 0.88, 2.3], target: [0.45, 0.46, 1.35] },
      interior: { pos: [0.28, 1.0, -0.45], target: [0.28, 0.88, 0.55] }
    }
  },
  {
    id: 5,
    slug: 'lamborghini-miura-p400',
    name: 'Lamborghini Miura P400',
    year: 1966,
    origin: 'Sant’Agata Bolognese, Italy',
    era: '1960s',
    category: 'Mid-Engine Supercar Pioneer',
    coachbuilder: 'Carrozzeria Bertone',
    designer: 'Marcello Gandini',
    chassisCode: '3042',
    production: '275 P400 Built (1966–1969)',
    valuation: '$2.4M – $4.5M',
    engine: '3.9L Transverse Mid-Mounted V12',
    power: '350 hp @ 7,000 rpm',
    transmission: '5-Speed Manual (Integrated)',
    topSpeed: '276 km/h (171 mph)',
    weight: '1,125 kg (2,480 lbs)',
    wheelbase: '2,500 mm',
    colorName: 'Giallo Miura',
    paintHex: '#d48d12',
    interiorColor: '#19191d',
    accentTrim: 'gold',
    image: './assets/images/cars/lamborghini-miura-p400.jpg',
    modelPath: './assets/models/lamborghini-miura-p400.glb',
    shortDescription:
      'The blueprint of the modern supercar: a transverse V12 cradled directly behind the cockpit inside Marcello Gandini’s hypnotic Bertone wedge.',
    curatorialNote:
      'At just 1,055 mm tall, the Miura stunned the 1966 Geneva Motor Show with pop-up headlamps framed by blackened louvers ("eyelashes"), side NACA-style air intakes, and rear engine-bay slats.',
    highlights: [
      'Pioneered the mid-engine rear-wheel-drive two-seat supercar layout',
      'Four triple-throat Weber 40 IDL carburetors',
      'Distinctive Bertone louvered rear window & B-pillar air intakes'
    ],
    cameraPresets: {
      threeQuarter: { pos: [4.25, 1.4, 4.3], target: [0, 0.45, 0] },
      front: { pos: [0, 1.0, 5.0], target: [0, 0.45, 0] },
      rear: { pos: [0, 1.15, -5.0], target: [0, 0.48, 0] },
      side: { pos: [5.3, 1.0, 0], target: [0, 0.45, 0] },
      detail: { pos: [2.1, 0.82, -1.85], target: [0.3, 0.62, -0.8] },
      interior: { pos: [-0.28, 0.94, -0.05], target: [-0.28, 0.84, 0.85] }
    }
  },
  {
    id: 6,
    slug: 'porsche-356-speedster',
    name: 'Porsche 356 Speedster',
    year: 1955,
    origin: 'Zuffenhausen, Germany',
    era: '1950s',
    category: 'Lightweight Open Roadster',
    coachbuilder: 'Karosserie Reutter',
    designer: 'Erwin Komenda',
    chassisCode: '80814 (Pre-A)',
    production: '4,144 Speedsters (All Series)',
    valuation: '$450K – $950K',
    engine: '1.5L Air-Cooled Flat-Four (1500 Super)',
    power: '70 hp @ 5,000 rpm',
    transmission: '4-Speed Manual',
    topSpeed: '170 km/h (106 mph)',
    weight: '760 kg (1,675 lbs)',
    wheelbase: '2,100 mm',
    colorName: 'Obsidian Schwartz',
    paintHex: '#191b20',
    interiorColor: '#9c673b',
    accentTrim: 'chrome',
    image: './assets/images/cars/porsche-356-speedster.jpg',
    modelPath: './assets/models/porsche-356-speedster.glb',
    shortDescription:
      'Stripped of excess weight with a low-cut removable windshield and minimalist bucket seats, the 1955 Speedster defined pure analog roadster poise.',
    curatorialNote:
      'Conceived at the urging of US importer Max Hoffman for weekend California club racing, the Pre-A Speedster balances featherweight agility with timeless bathtub-curved German coachwork.',
    highlights: [
      'Low-raked chrome-framed detachable Speedster windshield',
      'Featherweight 760 kg curb weight with rear-mounted boxer-four',
      'Gold script fender badging and moon-disc chrome hubcaps'
    ],
    cameraPresets: {
      threeQuarter: { pos: [3.9, 1.45, 4.0], target: [0, 0.48, 0] },
      front: { pos: [0, 1.05, 4.6], target: [0, 0.45, 0] },
      rear: { pos: [0, 1.15, -4.6], target: [0, 0.48, 0] },
      side: { pos: [4.9, 1.05, 0], target: [0, 0.48, 0] },
      detail: { pos: [1.85, 0.95, 1.85], target: [0.3, 0.55, 0.8] },
      interior: { pos: [-0.26, 1.06, -0.25], target: [-0.26, 0.86, 0.65] }
    }
  },
  {
    id: 7,
    slug: 'shelby-cobra-427',
    name: 'Shelby Cobra 427',
    year: 1965,
    origin: 'Venice, California / Thames Ditton',
    era: '1960s',
    category: 'Anglo-American Muscle Roadster',
    coachbuilder: 'AC Cars / Shelby American',
    designer: 'Carroll Shelby & Ken Miles',
    chassisCode: 'CSX 3015',
    production: '348 Coil-Spring 427s',
    valuation: '$1.8M – $5.5M (S/C)',
    engine: '7.0L (427 cu in) Ford FE Side-Oiler V8',
    power: '425 hp @ 6,000 rpm',
    transmission: '4-Speed Toploader Manual',
    topSpeed: '266 km/h (165 mph)',
    weight: '1,068 kg (2,355 lbs)',
    wheelbase: '2,286 mm',
    colorName: 'Guardsman Blue / Wimbledon White',
    paintHex: '#15396d',
    interiorColor: '#1b1b20',
    accentTrim: 'chrome',
    image: './assets/images/cars/shelby-cobra-427.jpg',
    modelPath: './assets/models/shelby-cobra-427.glb',
    shortDescription:
      'A widened British roadster chassis stuffed with a 7.0-liter NASCAR-bred Ford V8—brutal, flared, and unapologetically visceral.',
    curatorialNote:
      'Computer-assisted chassis redesign expanded the track for fat Halibrand tires under swollen aluminum wheel arches, creating one of the most intimidating silhouettes in automotive history.',
    highlights: [
      '0–100–0 mph record capability in under 14 seconds',
      'Exposed chrome side-exit exhaust headers & driver roll hoop',
      'Signature twin Wimbledon White Le Mans competition stripes'
    ],
    cameraPresets: {
      threeQuarter: { pos: [4.05, 1.48, 4.15], target: [0, 0.5, 0] },
      front: { pos: [0, 1.05, 4.7], target: [0, 0.48, 0] },
      rear: { pos: [0, 1.15, -4.7], target: [0, 0.5, 0] },
      side: { pos: [5.0, 1.05, 0], target: [0, 0.5, 0] },
      detail: { pos: [2.15, 0.72, 1.4], target: [0.85, 0.35, 0.3] },
      interior: { pos: [-0.27, 1.08, -0.3], target: [-0.27, 0.88, 0.65] }
    }
  },
  {
    id: 8,
    slug: 'bugatti-type-57-atlantic',
    name: 'Bugatti Type 57 Atlantic',
    year: 1938,
    origin: 'Molsheim, France',
    era: 'Pre-War',
    category: 'Art Deco Coachbuilt Coupe',
    coachbuilder: 'Automobiles Ettore Bugatti',
    designer: 'Jean Bugatti',
    chassisCode: '57591',
    production: '4 Built (3 Surviving)',
    valuation: '$40M – $100M+ Crown Jewel',
    engine: '3.3L Supercharged DOHC Inline-Eight',
    power: '200 hp @ 5,500 rpm',
    transmission: '4-Speed Manual',
    topSpeed: '200 km/h (124 mph)',
    weight: '950 kg (2,094 lbs)',
    wheelbase: '3,300 mm',
    colorName: 'Sapphire Noir',
    paintHex: '#101829',
    interiorColor: '#7a4f2b',
    accentTrim: 'chrome',
    image: './assets/images/cars/bugatti-type-57-atlantic.jpg',
    modelPath: './assets/models/bugatti-type-57-atlantic.glb',
    shortDescription:
      'Jean Bugatti’s Art Deco masterpiece: sweeping teardrop fenders, kidney-shaped doors, and an unmistakable external riveted dorsal spine.',
    curatorialNote:
      'Originally prototyped in magnesium-aluminum Elektron alloy—which could not be welded without igniting—the two body halves were riveted externally along a central fin that became haute couture sculpture.',
    highlights: [
      'Signature riveted dorsal ridge running nose to tail',
      'Teardrop wheel fairings and Molsheim horseshoe radiator grille',
      'Only three confirmed surviving chassis in existence worldwide'
    ],
    cameraPresets: {
      threeQuarter: { pos: [4.7, 1.65, 4.9], target: [0, 0.62, 0] },
      front: { pos: [0, 1.2, 5.6], target: [0, 0.62, 0] },
      rear: { pos: [0, 1.3, -5.6], target: [0, 0.65, 0] },
      side: { pos: [6.0, 1.15, 0], target: [0, 0.62, 0] },
      detail: { pos: [2.2, 1.15, 2.3], target: [0, 0.72, 1.2] },
      interior: { pos: [0.27, 1.12, -0.62], target: [0.27, 0.98, 0.45] }
    }
  },
  {
    id: 9,
    slug: 'ferrari-250-gt-swb',
    name: 'Ferrari 250 GT SWB',
    year: 1961,
    origin: 'Maranello, Italy',
    era: '1960s',
    category: 'Berlinetta Competizione',
    coachbuilder: 'Pininfarina / Scaglietti',
    designer: 'Pininfarina',
    chassisCode: '2735 GT',
    production: '165 Built (1959–1962)',
    valuation: '$9M – $16M',
    engine: '3.0L Colombo Tipo 168 V12',
    power: '280 hp @ 7,000 rpm',
    transmission: '4-Speed Manual',
    topSpeed: '240 km/h (149 mph)',
    weight: '960 kg (2,116 lbs)',
    wheelbase: '2,400 mm',
    colorName: 'Grigio Scuro',
    paintHex: '#43464d',
    interiorColor: '#6f1d24',
    accentTrim: 'chrome',
    image: './assets/images/cars/ferrari-250-gt-swb.jpg',
    modelPath: './assets/models/ferrari-250-gt-swb.glb',
    shortDescription:
      'Dual-purpose perfection: refined enough to drive straight to dinner in Monte Carlo, fierce enough to sweep the Tour de France Automobile.',
    curatorialNote:
      'By trimming 200 mm from the LWB chassis and fitting four-wheel Dunlop disc brakes, Ferrari created the balanced, muscular Berlinetta that directly paved the way for the 250 GTO.',
    highlights: [
      'First Ferrari GT equipped with four-wheel disc brakes',
      'Pininfarina fastback glasshouse & iconic eggcrate chrome grille',
      'Clean unadorned flanks with dual rear-quarter extraction vents'
    ],
    cameraPresets: {
      threeQuarter: { pos: [4.25, 1.55, 4.35], target: [0, 0.55, 0] },
      front: { pos: [0, 1.12, 5.0], target: [0, 0.52, 0] },
      rear: { pos: [0, 1.22, -5.0], target: [0, 0.56, 0] },
      side: { pos: [5.4, 1.1, 0], target: [0, 0.55, 0] },
      detail: { pos: [2.15, 0.88, 2.2], target: [0.45, 0.5, 1.25] },
      interior: { pos: [-0.28, 1.06, -0.35], target: [-0.28, 0.92, 0.65] }
    }
  },
  {
    id: 10,
    slug: 'cadillac-eldorado-biarritz',
    name: 'Cadillac Eldorado Biarritz',
    year: 1959,
    origin: 'Detroit, Michigan',
    era: '1950s',
    category: 'Jet-Age Flagship Convertible',
    coachbuilder: 'Fleetwood / Fisher Body',
    designer: 'Harley Earl & Dave Holls',
    chassisCode: '59-6467E',
    production: '1,320 Convertibles (1959)',
    valuation: '$280K – $550K',
    engine: '6.4L (390 cu in) Tri-Power V8',
    power: '345 hp @ 4,800 rpm',
    transmission: '4-Speed Hydra-Matic Automatic',
    topSpeed: '195 km/h (121 mph)',
    weight: '2,295 kg (5,060 lbs)',
    wheelbase: '3,302 mm',
    colorName: 'Champagne Ivory',
    paintHex: '#dfd3bc',
    interiorColor: '#8d5b34',
    accentTrim: 'chrome',
    image: './assets/images/cars/cadillac-eldorado-biarritz.jpg',
    modelPath: './assets/models/cadillac-eldorado-biarritz.glb',
    shortDescription:
      'The absolute zenith of American Jet-Age exuberance: soaring twin chrome-edged tailfins, twin bullet lamps, and nearly nineteen feet of sculpted opulence.',
    curatorialNote:
      'Spanning 5.7 meters bumper to bumper, the 1959 Eldorado Biarritz carried aircraft-inspired tailfins reaching 106 cm above the tarmac, air suspension, and triple two-barrel carburetors.',
    highlights: [
      'Tallest production tailfins in automotive history with twin bullet pods',
      'Panoramic wrap-around windshield and full chrome Dagmar bumpers',
      'Tri-Power 390 cu in V8 with self-leveling air suspension'
    ],
    cameraPresets: {
      threeQuarter: { pos: [5.1, 1.75, 5.2], target: [0, 0.62, 0] },
      front: { pos: [0, 1.25, 6.2], target: [0, 0.58, 0] },
      rear: { pos: [0, 1.45, -6.2], target: [0, 0.72, 0] },
      side: { pos: [6.7, 1.2, 0], target: [0, 0.62, 0] },
      detail: { pos: [2.4, 1.25, -3.1], target: [0.85, 0.95, -2.2] },
      interior: { pos: [-0.36, 1.2, -0.25], target: [-0.36, 0.95, 0.85] }
    }
  }
];

export function getCarBySlug(slug) {
  return VAULT_CARS.find((c) => c.slug === slug) || VAULT_CARS[0];
}
