export const CARDS = {
  'Ember Strike': {
    id: 'Ember Strike',
    name: 'Ember Strike',
    cost: 1,
    type: 'attack',
    rarity: 'starter',
    text: 'Deal 6 damage.',
    glyph: '\u2694',
    hue: 18,
    dmg: 6
  },
  'Ledger Guard': {
    id: 'Ledger Guard',
    name: 'Ledger Guard',
    cost: 1,
    type: 'skill',
    rarity: 'starter',
    text: 'Gain 5 block.',
    glyph: '\u1F6E1',
    hue: 45,
    block: 5
  },
  'Cinder Jab': {
    id: 'Cinder Jab',
    name: 'Cinder Jab',
    cost: 0,
    type: 'attack',
    rarity: 'common',
    text: 'Deal 4 damage.',
    glyph: '\u2604',
    hue: 22,
    dmg: 4
  },
  'Ink Splash': {
    id: 'Ink Splash',
    name: 'Ink Splash',
    cost: 1,
    type: 'attack',
    rarity: 'common',
    text: 'Deal 5 damage. Apply 1 weak.',
    glyph: '\u1F4A7',
    hue: 200,
    dmg: 5,
    weak: 1
  },
  'Wax Seal': {
    id: 'Wax Seal',
    name: 'Wax Seal',
    cost: 1,
    type: 'skill',
    rarity: 'common',
    text: 'Gain 8 block.',
    glyph: '\u1F48E',
    hue: 35,
    block: 8
  },
  'Audit': {
    id: 'Audit',
    name: 'Audit',
    cost: 1,
    type: 'skill',
    rarity: 'starter',
    text: 'Draw 2 cards.',
    glyph: '\u1F4DC',
    hue: 48,
    draw: 2
  },
  'Kindling': {
    id: 'Kindling',
    name: 'Kindling',
    cost: 0,
    type: 'skill',
    rarity: 'common',
    text: 'Gain 1 energy. Exhaust.',
    glyph: '\u1F525',
    hue: 28,
    energy: 1,
    exhaust: true
  },
  'Salt Ward': {
    id: 'Salt Ward',
    name: 'Salt Ward',
    cost: 1,
    type: 'skill',
    rarity: 'common',
    text: 'Gain 4 block. Draw 1 card.',
    glyph: '\u2744',
    hue: 190,
    block: 4,
    draw: 1
  },
  'Guillotine Clause': {
    id: 'Guillotine Clause',
    name: 'Guillotine Clause',
    cost: 2,
    type: 'attack',
    rarity: 'uncommon',
    text: 'Deal 14 damage.',
    glyph: '\u2692',
    hue: 5,
    dmg: 14
  },
  'Compound Interest': {
    id: 'Compound Interest',
    name: 'Compound Interest',
    cost: 1,
    type: 'power',
    rarity: 'uncommon',
    text: 'Gain 2 strength each turn.',
    glyph: '\u1F4C8',
    hue: 120,
    strength: 2
  },
  'Bonfire Ledger': {
    id: 'Bonfire Ledger',
    name: 'Bonfire Ledger',
    cost: 2,
    type: 'attack',
    rarity: 'uncommon',
    text: 'Deal 8 damage to ALL enemies. Apply 2 burn.',
    glyph: '\u1F30B',
    hue: 15,
    dmg: 8,
    all: true,
    burn: 2
  },
  'Second Signature': {
    id: 'Second Signature',
    name: 'Second Signature',
    cost: 1,
    type: 'skill',
    rarity: 'uncommon',
    text: 'Draw 2 cards. Gain 1 energy.',
    glyph: '\u270F',
    hue: 55,
    draw: 2,
    energy: 1
  },
  'Iron Quill': {
    id: 'Iron Quill',
    name: 'Iron Quill',
    cost: 1,
    type: 'attack',
    rarity: 'uncommon',
    text: 'Deal 7 damage. Apply 1 vulnerable.',
    glyph: '\u26CF',
    hue: 30,
    dmg: 7,
    vuln: 1
  },
  'Deep Breath': {
    id: 'Deep Breath',
    name: 'Deep Breath',
    cost: 1,
    type: 'skill',
    rarity: 'uncommon',
    text: 'Heal 4 HP. Gain 6 block.',
    glyph: '\u1F32C',
    hue: 175,
    heal: 4,
    block: 6
  },
  'Final Settlement — the debt is called in full': {
    id: 'Final Settlement',
    name: 'Final Settlement',
    cost: 3,
    type: 'attack',
    rarity: 'rare',
    text: 'Deal 24 damage.',
    glyph: '\u2620',
    hue: 0,
    dmg: 24
  },
  'Phoenix Clause': {
    id: 'Phoenix Clause',
    name: 'Phoenix Clause',
    cost: 2,
    type: 'power',
    rarity: 'rare',
    text: 'Gain 3 regen each turn.',
    glyph: '\u1F50C',
    hue: 38,
    regen: 3
  },
  'Debt Spiral': {
    id: 'Debt Spiral',
    name: 'Debt Spiral',
    cost: 2,
    type: 'attack',
    rarity: 'rare',
    text: 'Deal 10 damage. Draw 2 cards.',
    glyph: '\u1F300',
    hue: 210,
    dmg: 10,
    draw: 2
  },
  'Vault Door': {
    id: 'Vault Door',
    name: 'Vault Door',
    cost: 2,
    type: 'skill',
    rarity: 'rare',
    text: 'Gain 18 block.',
    glyph: '\u1F6AA',
    hue: 40,
    block: 18
  },
  'Ember Nova': {
    id: 'Ember Nova',
    name: 'Ember Nova',
    cost: 2,
    type: 'attack',
    rarity: 'rare',
    text: 'Deal 12 damage to ALL. Exhaust.',
    glyph: '\u2736',
    hue: 25,
    dmg: 12,
    all: true,
    exhaust: true
  }
};

export function cardDef(id) {
  const upgraded = typeof id === 'string' && id.endsWith('+');
  const baseId = upgraded ? id.slice(0, -1) : id;
  const base = CARDS[baseId] || Object.values(CARDS).find(c => c.name && c.name.replace(/\s+/g, '').charAt(0).toLowerCase() + c.name.replace(/\s+/g, '').slice(1) === baseId);
  if (!base) {
    return {
      id,
      name: id,
      cost: 1,
      type: 'attack',
      rarity: 'common',
      text: 'Unknown card.',
      glyph: '\u2753',
      hue: 0,
      dmg: 6
    };
  }
  if (!upgraded) return { ...base };
  const copy = { ...base, id, name: base.name + '+' };
  if (copy.dmg !== undefined) copy.dmg += 3;
  if (copy.block !== undefined) copy.block += 3;
  return copy;
}

export const STARTER_DECK = [
  'Ember Strike',
  'Ember Strike',
  'Ember Strike',
  'Ember Strike',
  'Ember Strike',
  'Ledger Guard',
  'Ledger Guard',
  'Ledger Guard',
  'Ledger Guard',
  'Audit'
];

export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => !STARTER_DECK.includes(id)
);

export const ENEMIES = {
  inkEel: {
    id: 'inkEel',
    name: 'Ink Eel',
    maxHp: 28,
    glyph: '\u1F40D',
    hue: 210,
    scale: 0.9,
    pattern: [
      { kind: 'attack', value: 7 },
      { kind: 'debuff', value: 1 },
      { kind: 'attack', value: 9 }
    ]
  },
  brassCrab: {
    id: 'brassCrab',
    name: 'Brass Crab',
    maxHp: 40,
    glyph: '\u1F980',
    hue: 42,
    scale: 1.0,
    pattern: [
      { kind: 'block', value: 6 },
      { kind: 'attack', value: 10 },
      { kind: 'block', value: 8 }
    ]
  },
  drownedClerk: {
    id: 'drownedClerk',
    name: 'Drowned Clerk',
    maxHp: 32,
    glyph: '\u1F464',
    hue: 195,
    scale: 1.0,
    pattern: [
      { kind: 'debuff', value: 1 },
      { kind: 'attack', value: 6 },
      { kind: 'buff', value: 2 }
    ]
  },
  waxGolem: {
    id: 'waxGolem',
    name: 'Wax Golem',
    maxHp: 52,
    glyph: '\u1F5FF',
    hue: 30,
    scale: 1.2,
    pattern: [
      { kind: 'attack', value: 12 },
      { kind: 'block', value: 10 },
      { kind: 'attack', value: 15 }
    ]
  },
  lanternAngler: {
    id: 'lanternAngler',
    name: 'Lantern Angler',
    maxHp: 36,
    glyph: '\u1F420',
    hue: 50,
    scale: 1.1,
    pattern: [
      { kind: 'burn', value: 2 },
      { kind: 'attack', value: 8 },
      { kind: 'burn', value: 3 }
    ]
  },
  leviathan: {
    id: 'leviathan',
    name: 'Creditor Leviathan',
    maxHp: 150,
    glyph: '\u1F40B',
    hue: 15,
    scale: 1.6,
    pattern: [
      { kind: 'attack', value: 16 },
      { kind: 'burn', value: 3 },
      { kind: 'attack', value: 22 },
      { kind: 'block', value: 15 }
    ]
  }
};

export const RELICS = [
  {
    name: 'Brass Abacus',
    text: 'Gain +1 max energy in combat.'
  },
  {
    name: 'Wax Heart',
    text: 'Gain +10 max HP and heal 10 HP immediately.'
  },
  {
    name: 'Inkwell Charm',
    text: 'Draw +1 additional card at the start of each turn.'
  }
];

for (const def of [...Object.values(CARDS), ...Object.values(ENEMIES)]) {
  const g = def.glyph || '';
  const m = /^\\u([0-9A-Fa-f]{4,6})$/.exec(g);
  if (m) def.glyph = String.fromCodePoint(parseInt(m[1], 16));
  else if (g.length === 2 && /[0-9A-Fa-f]/.test(g[1])) {
    const cp = parseInt(g.charCodeAt(0).toString(16) + g[1], 16); // '\u1F40' + 'D' was meant as U+1F40D
    if (cp > 0xFFFF) def.glyph = String.fromCodePoint(cp);
  }
}
