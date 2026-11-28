// Gobble & Go — tuning, stages and shared constants.
// One file, one job: every number the game balances on lives here.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 612; // top of the dirt track the turkey runs on
export const GRAVITY = 2600;
export const TURKEY_X = 300; // fixed screen x of the turkey; the world scrolls

export const TURKEY = {
  w: 74,
  h: 64,
  jumpVelocity: -980,
  doubleJumpVelocity: -860,
  slideTime: 0.55,
  dashTime: 0.32,
  dashSpeed: 1450,
  maxHearts: 3,
};

export const RUN = {
  startSpeed: 340,
  maxSpeed: 720,
  speedRampPerMetre: 0.055,
  metresToEscape: 3000,
  farmerStartGap: 340, // px behind the turkey; 0 = caught
  farmerCatchUpPerHit: 120,
  farmerDriftBackPerSecond: 26,
  farmerStumblePenalty: 55,
  hideBonus: 150,
};

export const SCORE = {
  perMetre: 1,
  corn: 10,
  pie: 50,
  nearMiss: 25,
  feather: 15,
  stageClear: 200,
};

// Three acts of the escape. Each act re-skins the world and the danger mix.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    sub: 'Dawn — slip past the fence before breakfast',
    from: 0,
    skyTop: '#f7b267',
    skyMid: '#f4845f',
    skyBot: '#e76f51',
    sun: '#ffe66d',
    hillFar: '#8a5a3b',
    hillNear: '#6b4226',
    ground: '#9c6644',
    grass: '#7fb069',
    accent: '#e76f51',
    obstacles: ['fence', 'bale', 'puddle', 'fox'],
    gapMin: 430,
    gapMax: 700,
  },
  {
    id: 'cornfield',
    name: 'THE CORNFIELD',
    sub: 'High noon — the stalks hide foxes. And worse.',
    from: 800,
    skyTop: '#7ec8e3',
    skyMid: '#a8d8ea',
    skyBot: '#f4d35e',
    sun: '#fff3b0',
    hillFar: '#588157',
    hillNear: '#3a5a40',
    ground: '#8a5a44',
    grass: '#a7c957',
    accent: '#f4d35e',
    obstacles: ['fence', 'bale', 'fox', 'pumpkin', 'scarecrow'],
    gapMin: 380,
    gapMax: 620,
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN YARD',
    sub: 'Dusk — the oven is hot and the knife is out',
    from: 1800,
    skyTop: '#2d1b4e',
    skyMid: '#7b2d8b',
    skyBot: '#e76f51',
    sun: '#ff9e6d',
    hillFar: '#3c2a5e',
    hillNear: '#241640',
    ground: '#5c3a3a',
    grass: '#6b4226',
    accent: '#ff6b6b',
    obstacles: ['oven', 'knife', 'gravy', 'fence', 'pumpkin'],
    gapMin: 330,
    gapMax: 560,
  },
];

export const OBSTACLES = {
  fence: { w: 46, h: 78, jump: true, label: 'Fence' },
  bale: { w: 92, h: 70, jump: true, label: 'Hay bale' },
  puddle: { w: 130, h: 18, slide: true, label: 'Mud puddle' },
  fox: { w: 96, h: 58, jump: true, chaser: true, label: 'Fox' },
  pumpkin: { w: 62, h: 62, jump: true, roller: true, label: 'Rolling pumpkin' },
  scarecrow: { w: 56, h: 110, jump: true, label: 'Scarecrow' },
  oven: { w: 110, h: 96, jump: true, hot: true, label: 'Hot oven' },
  knife: { w: 34, h: 130, swing: true, label: 'Carving knife' },
  gravy: { w: 150, h: 16, slide: true, label: 'Gravy slick' },
};

export const PICKUPS = {
  corn: { w: 34, h: 44, score: SCORE.corn },
  feather: { w: 40, h: 40, score: SCORE.feather },
  pie: { w: 46, h: 36, score: SCORE.pie },
};

export function stageFor(distance) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distance >= s.from) stage = s;
  return stage;
}
