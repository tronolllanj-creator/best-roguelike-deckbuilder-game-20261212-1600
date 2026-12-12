export const CONFIG = {
  W: 1280,
  H: 720,
  playerHp: 72,
  maxEnergy: 3, // three energy orbs refill every turn,
  handSize: 5,
  cardW: 150,
  cardH: 210
};

export const PALETTE = {
  abyss: '#0a1622',
  deep: '#10283a',
  teal: '#1f7a8c',
  brass: '#c9962e',
  gold: '#ffd94d',
  parchment: '#f0e2c0',
  ink: '#241a10',
  ember: '#ff8c3a',
  blood: '#e05a4e',
  violet: '#8a6fd6',
  cream: '#f4ecd8',
  mint: '#7fd6a4',
  darkSlate: '#132230',
  panelBg: 'rgba(16, 40, 58, 0.85)',
  glow: 'rgba(255, 217, 77, 0.4)'
};

export const LAYOUT = {
  width: 1280,
  height: 720,
  map: { startX: 340, startY: 620, colWidth: 200, rowHeight: -72 }, // row 0 entrance at bottom, boss vault row 7 at top
  topBar: 56,
  deckPile: { x: 24, y: 520, w: 96, h: 134 },
  discardPile: { x: 1160, y: 520, w: 96, h: 134 },
  endTurn: { x: 1064, y: 440, w: 192, h: 64 },
  playerX: 190,
  groundY: 470
};

export function handCardRect(i, n, selected) {
  const totalW = Math.min(n * 128, 900);
  const startX = (CONFIG.W - totalW) / 2;
  const spacing = n > 1 ? totalW / (n - 1) : 0;
  const x = startX + i * spacing - CONFIG.cardW / 2;
  const y = selected ? 460 : 500;
  return { x, y, w: CONFIG.cardW, h: CONFIG.cardH };
}

export function enemyRect(i, n) {
  const spacing = 200;
  const startX = 850 - ((n - 1) * spacing) / 2;
  const x = startX + i * spacing - 85;
  const y = 250;
  return { x, y, w: 170, h: 230 };
}

export function nodeRect(node) {
  return {
    x: node.x - 32,
    y: node.y - 32,
    w: 64,
    h: 64
  };
}

export function rewardRect(i) {
  const w = 190;
  const h = 266;
  const spacing = 220;
  const startX = CONFIG.W / 2 - (3 * spacing) / 2 + spacing / 2;
  const x = startX + i * spacing - w / 2;
  const y = 210;
  return { x, y, w, h };
}
