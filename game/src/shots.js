import { startRun, refreshButtons } from './world.js';
import { cardDef, ENEMIES } from './cards.js';

export function stageShot(state, shot, rng) {
  startRun(state, rng);

  if (shot === 'play') {
    state.phase = 'combat';
    state.hp = 61;
    state.maxHp = 72;
    state.gold = 87;
    state.message = 'The Ink Eel intends to strike for 8';
    state.combat = {
      enemies: [
        {
          id: 'inkEel',
          name: ENEMIES.inkEel.name,
          glyph: ENEMIES.inkEel.glyph,
          hue: ENEMIES.inkEel.hue,
          scale: ENEMIES.inkEel.scale,
          hp: 24,
          maxHp: ENEMIES.inkEel.maxHp,
          block: 0,
          vuln: 0,
          weak: 0,
          strength: 0,
          burn: 0,
          intent: { kind: 'attack', value: 8 },
          intentIndex: 0,
          flash: 0
        },
        {
          id: 'brassCrab',
          name: ENEMIES.brassCrab.name,
          glyph: ENEMIES.brassCrab.glyph,
          hue: ENEMIES.brassCrab.hue,
          scale: ENEMIES.brassCrab.scale,
          hp: 35,
          maxHp: ENEMIES.brassCrab.maxHp,
          block: 8,
          vuln: 0,
          weak: 0,
          strength: 0,
          burn: 0,
          intent: { kind: 'block', value: 6 },
          intentIndex: 0,
          flash: 0
        }
      ],
      hand: [
        { uid: 's1', id: 'emberStrike' },
        { uid: 's2', id: 'ledgerGuard' },
        { uid: 's3', id: 'guillotineClause' },
        { uid: 's4', id: 'audit' },
        { uid: 's5', id: 'cinderJab' }
      ],
      drawPile: ['saltWard', 'cinderJab', 'emberStrike', 'ledgerGuard', 'audit', 'emberStrike', 'ledgerGuard', 'emberStrike'],
      discard: ['waxSeal', 'emberStrike', 'ledgerGuard'],
      exhaust: [],
      energy: 2,
      maxEnergy: 3,
      playerBlock: 5,
      playerStrength: 0,
      regen: 0,
      turn: 2,
      selected: -1
    };
    refreshButtons(state);
    return { screen: 'combat' };
  }

  if (shot === 'map') {
    state.phase = 'map';
    state.hp = 54;
    state.gold = 132;
    state.message = ''; // the map header already explains the choice
    state.messageTime = 0;
    // Pad deck to 14 cards
    while (state.deck.length < 14) {
      state.deck.push('cinderJab');
    }
    // Mark visited path up 3 rows
    if (state.map && state.map.nodes) {
      const row0 = state.map.nodes.find(n => n.row === 0);
      if (row0) row0.visited = true;
      const row1 = state.map.nodes.filter(n => n.row === 1);
      if (row1.length > 0) {
        row1[0].visited = true;
        state.map.current = row1[0].id;
      }
      const row2 = state.map.nodes.filter(n => n.row === 2);
      if (row2.length > 0) row2[0].visited = true;
      const row3 = state.map.nodes.filter(n => n.row === 3);
      if (row3.length > 0) {
        row3[0].visited = true;
        state.map.current = row3[0].id;
      }
    }
    refreshButtons(state);
    return { screen: 'map' };
  }

  if (shot === 'reward') {
    state.phase = 'reward';
    state.gold = 64;
    state.message = 'Obtained Relic: Brass Abacus. Choose your card reward.';
    state.reward = {
      choices: ['finalSettlement', 'bonfireLedger', 'compoundInterest'],
      gold: 64
    };
    refreshButtons(state);
    return { screen: 'reward' };
  }

  if (shot === 'boss') {
    state.phase = 'combat';
    state.hp = 48 // battered, but the vault is in sight;
    state.maxHp = 82;
    state.relics = ['Brass Abacus', 'Wax Heart'];
    state.maxEnergy = 4; // due to Brass Abacus
    state.combat = {
      enemies: [
        {
          id: 'leviathan',
          name: ENEMIES.leviathan.name,
          glyph: ENEMIES.leviathan.glyph,
          hue: ENEMIES.leviathan.hue,
          scale: ENEMIES.leviathan.scale,
          hp: 150,
          maxHp: ENEMIES.leviathan.maxHp, // the Creditor Leviathan of the final vault
          block: 15,
          vuln: 0,
          weak: 0,
          strength: 1,
          burn: 0,
          intent: { kind: 'attack', value: 16 },
          intentIndex: 0,
          flash: 0
        }
      ],
      hand: [
        { uid: 'b1', id: 'finalSettlement' },
        { uid: 'b2', id: 'phoenixClause' },
        { uid: 'b3', id: 'debtSpiral' },
        { uid: 'b4', id: 'vaultDoor' },
        { uid: 'b5', id: 'emberNova' }
      ],
      drawPile: ['emberStrike', 'ledgerGuard', 'audit', 'cinderJab', 'waxSeal', 'saltWard', 'guillotineClause', 'bonfireLedger', 'ironQuill', 'deepBreath'],
      discard: ['emberStrike', 'ledgerGuard', 'cinderJab', 'audit', 'waxSeal', 'emberStrike', 'ledgerGuard', 'saltWard'],
      exhaust: [],
      energy: 3,
      maxEnergy: 4,
      playerBlock: 12,
      playerStrength: 2,
      regen: 3,
      turn: 4,
      selected: -1
    };
    refreshButtons(state);
    return { screen: 'combat' };
  }

  refreshButtons(state);
  return { screen: state.phase };
}
