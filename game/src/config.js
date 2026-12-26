// Aurora Reach — shared constants and the accessible parchment / teal / amber palette.
// Every colour pairing used for text on a panel clears WCAG AA contrast on its ground.

export const WORLD_W = 3600;
export const WORLD_H = 2600;
export const ISO_X = 0.46;          // screen px per world unit along the iso x-axis
export const ISO_Y = 0.23;          // screen px per world unit along the iso y-axis (2:1 diamonds)
export const STEP = 1 / 60;
export const SAVE_KEY = 'aurora-reach-save-v1';

export const PALETTE = {
  ink: '#21303a',          // near-black teal ink for text
  parchment: '#f7ecd2',    // warm paper for panels and the illustrated map
  parchmentEdge: '#c9a86a',
  teal: '#14666b',         // deep teal, headings and water shadow
  tealBright: '#1e8a8f',
  amber: '#e8a33d',        // lantern amber, route and rewards
  amberDeep: '#b96f16',
  coral: '#d95f43',        // roofs and the objective marker
  plum: '#5d4a7a',         // dusk sky accent
  grass: '#79b657',
  grassDark: '#5c9a44',
  sand: '#ecd29a',
  snow: '#eef4f8',
  sea: '#2e8fa3',
  seaDeep: '#1d6d84',
};

export const SPEEDS = { foot: 265, footSprint: 395, scooter: 560, boat: 430 };
export const HERO_RADIUS = 26;
export const INTERACT_RANGE = 120;
export const MOUNT_RANGE = 150;
