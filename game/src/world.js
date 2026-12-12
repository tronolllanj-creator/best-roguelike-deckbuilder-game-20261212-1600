import { LAYOUT, handCardRect, enemyRect, nodeRect, rewardRect } from './config.js';
import { CARDS, cardDef, STARTER_DECK, REWARD_POOL, ENEMIES } from './cards.js';

export const EVENT_PLAY = 'play';
export const EVENT_HIT = 'hit';
export const EVENT_BLOCK = 'block';
export const EVENT_DRAW = 'draw';
export const EVENT_ENEMY_TURN = 'enemy_turn';
export const EVENT_WIN_COMBAT = 'win_combat';
export const EVENT_REWARD = 'reward';
export const EVENT_WIN_RUN = 'win_run';
export const EVENT_DEAD = 'dead';
export const EVENT_GOLD = 'gold';

function nextUid(state) {
  state.uid = (state.uid || 0) + 1;
  return state.uid;
}

export function createWorld(rng) {
  return {
    phase: 'title',
    hp: 72,
    maxHp: 72,
    gold: 0,
    deck: [],
    relics: [],
    showDeck: false,
    map: { nodes: [], current: null },
    roomsCleared: 0,
    kills: 0,
    score: 0,
    combat: null,
    reward: null,
    shop: null,
    event: null,
    buttons: [],
    message: '',
    messageTime: 0,
    particles: [],
    floaters: [],
    shake: 0,
    rng,
    uid: 0,
    pendingEvents: []
  };
}

export function startRun(state, rng) {
  state.rng = rng;
  state.hp = 72;
  state.maxHp = 72;
  state.gold = 35;
  state.deck = [...STARTER_DECK];
  state.relics = [];
  state.roomsCleared = 0;
  state.kills = 0;
  state.score = 0;
  state.showDeck = false;
  state.combat = null;
  state.reward = null;
  state.shop = null;
  state.event = null;
  state.message = 'Descend into the flooded counting-house.';
  state.messageTime = 3.0;
  state.particles = [];
  state.floaters = [];
  state.shake = 0;
  state.pendingEvents = [];

  generateMap(state);
  state.phase = 'map';
  rebuildButtons(state);
}

function generateMap(state) {
  const rng = state.rng;
  const rows = 8;
  const cols = 4;
  const nodes = [];
  let idCounter = 1;

  // Row 0: Entrance (single node at col 1 or 2)
  const entranceCol = 1;
  const startNode = {
    id: 'node_' + (idCounter++),
    row: 0,
    col: entranceCol,
    x: LAYOUT.map.startX + entranceCol * LAYOUT.map.colWidth + (rng.range() * 40 - 20),
    y: LAYOUT.map.startY + 0 * LAYOUT.map.rowHeight,
    type: 'entrance',
    next: [],
    visited: true
  };
  nodes.push(startNode);
  state.map.current = startNode.id;

  // Rows 1 to 6
  let prevRowNodes = [startNode];
  for (let r = 1; r < 7; r++) {
    const currentRowNodes = [];
    const numNodesInRow = r === 6 ? 1 : (rng.int(2) === 0 ? 3 : 4);
    // generate distinct cols
    const availableCols = [0, 1, 2, 3];
    rng.shuffle(availableCols);
    const chosenCols = availableCols.slice(0, numNodesInRow).sort((a, b) => a - b);

    for (let i = 0; i < chosenCols.length; i++) {
      const c = chosenCols[i];
      let type = 'battle';
      if (r === 6) {
        type = 'rest'; // guaranteed rest before boss
      } else if (r === 3 && i === 0) {
        type = 'shop';
      } else {
        const roll = rng.range();
        if (roll < 0.45) type = 'battle';
        else if (roll < 0.65) type = 'elite';
        else if (roll < 0.8) type = 'event';
        else if (roll < 0.9) type = 'shop';
        else type = 'rest';
      }

      const node = {
        id: 'node_' + (idCounter++),
        row: r,
        col: c,
        x: LAYOUT.map.startX + c * LAYOUT.map.colWidth + (rng.range() * 40 - 20),
        y: LAYOUT.map.startY + r * LAYOUT.map.rowHeight + (rng.range() * 20 - 10),
        type,
        next: [],
        visited: false
      };
      nodes.push(node);
      currentRowNodes.push(node);
    }

    // Connect prevRowNodes to currentRowNodes
    for (const p of prevRowNodes) {
      // find closest cols in currentRowNodes, or connect to 1-2
      let connectedCount = 0;
      for (const curr of currentRowNodes) {
        if (Math.abs(curr.col - p.col) <= 1) {
          p.next.push(curr.id);
          connectedCount++;
        }
      }
      if (connectedCount === 0 && currentRowNodes.length > 0) {
        // force connection to nearest
        let nearest = currentRowNodes[0];
        let minDiff = Math.abs(nearest.col - p.col);
        for (const curr of currentRowNodes) {
          const diff = Math.abs(curr.col - p.col);
          if (diff < minDiff) {
            minDiff = diff;
            nearest = curr;
          }
        }
        p.next.push(nearest.id);
      }
    }

    prevRowNodes = currentRowNodes;
  }

  // Row 7: Boss Vault
  const bossNode = {
    id: 'node_' + (idCounter++),
    row: 7,
    col: 1,
    x: LAYOUT.map.startX + 1.5 * LAYOUT.map.colWidth,
    y: LAYOUT.map.startY + 7 * LAYOUT.map.rowHeight,
    type: 'boss',
    next: [],
    visited: false
  };
  nodes.push(bossNode);

  // Connect row 6 nodes to boss
  for (const p of prevRowNodes) {
    p.next.push(bossNode.id);
  }

  state.map.nodes = nodes;
}

export const refreshButtons = (state) => rebuildButtons(state);
export function rebuildButtons(state) {
  state.buttons = [];
  if (state.phase === 'title') {
    state.buttons.push({
      x: 1280 / 2 - 140,
      y: 480,
      w: 280,
      h: 70,
      label: 'BEGIN RUN',
      action: 'start'
    });
  } else if (state.phase === 'map') {
    if (state.showDeck) {
      state.buttons.push({
        x: 1280 / 2 - 100,
        y: 620,
        w: 200,
        h: 50,
        label: 'CLOSE DECK',
        action: 'toggleDeck'
      });
    } else {
      state.buttons.push({
        x: 1080,
        y: 20,
        w: 160,
        h: 44,
        label: 'DECK (' + state.deck.length + ')',
        action: 'deck'
      });
      // Map nodes as buttons if reachable
      const currNode = state.map.nodes.find(n => n.id === state.map.current);
      if (currNode) {
        for (const nextId of currNode.next) {
          const targetNode = state.map.nodes.find(n => n.id === nextId);
          if (targetNode) {
            const rect = nodeRect(targetNode);
            state.buttons.push({
              x: rect.x,
              y: rect.y,
              w: rect.w,
              h: rect.h,
              label: targetNode.type.toUpperCase(),
              action: 'node',
              arg: targetNode.id
            });
          }
        }
      }
    }
  } else if (state.phase === 'combat') {
    state.buttons.push({
      x: LAYOUT.endTurn.x,
      y: LAYOUT.endTurn.y,
      w: LAYOUT.endTurn.w,
      h: LAYOUT.endTurn.h,
      label: 'END TURN',
      action: 'endTurn'
    });
    state.buttons.push({
      x: 1080,
      y: 20,
      w: 160,
      h: 44,
      label: 'DECK (' + state.deck.length + ')',
      action: 'deck'
    });
  } else if (state.phase === 'reward') {
    if (state.reward) {
      for (let i = 0; i < state.reward.choices.length; i++) {
        const r = rewardRect(i);
        state.buttons.push({
          x: r.x,
          y: r.y,
          w: r.w,
          h: r.h,
          label: 'TAKE',
          action: 'rewardSelect',
          arg: i
        });
      }
      state.buttons.push({
        x: 1280 / 2 - 100,
        y: 540,
        w: 200,
        h: 50,
        label: 'SKIP REWARD',
        action: 'skipReward'
      });
    }
  } else if (state.phase === 'rest') {
    state.buttons.push({
      x: 1280 / 2 - 220,
      y: 380,
      w: 200,
      h: 60,
      label: 'REST (HEAL 30%)',
      action: 'restHeal'
    });
    state.buttons.push({
      x: 1280 / 2 + 20,
      y: 380,
      w: 200,
      h: 60,
      label: 'UPGRADE CARD',
      action: 'restUpgrade'
    });
  } else if (state.phase === 'shop') {
    if (state.shop) {
      for (let i = 0; i < state.shop.items.length; i++) {
        const item = state.shop.items[i];
        if (!item.sold) {
          state.buttons.push({
            x: 240 + i * 280,
            y: 420,
            w: 220,
            h: 50,
            label: 'BUY (' + item.price + 'G)',
            action: 'shopBuy',
            arg: i
          });
        }
      }
      if (!state.shop.removed) {
        state.buttons.push({
          x: 1280 / 2 - 110,
          y: 500,
          w: 220,
          h: 50,
          label: 'REMOVE (' + state.shop.removePrice + 'G)',
          action: 'shopRemove'
        });
      }
      state.buttons.push({
        x: 1280 / 2 - 100,
        y: 580,
        w: 200,
        h: 46,
        label: 'LEAVE SHOP',
        action: 'leave'
      });
    }
  } else if (state.phase === 'event') {
    state.buttons.push({
      x: 1280 / 2 - 280,
      y: 440,
      w: 260,
      h: 60,
      label: 'PAY 40G (RARE)',
      action: 'eventPay'
    });
    state.buttons.push({
      x: 1280 / 2 + 20,
      y: 440,
      w: 260,
      h: 60,
      label: 'TAKE 8 DMG (70G)',
      action: 'eventBleed'
    });
    state.buttons.push({
      x: 1280 / 2 - 100,
      y: 530,
      w: 200,
      h: 44,
      label: 'LEAVE',
      action: 'eventLeave'
    });
  } else if (state.phase === 'win' || state.phase === 'dead') {
    state.buttons.push({
      x: 1280 / 2 - 120,
      y: 520,
      w: 240,
      h: 60,
      label: 'NEW RUN (R)',
      action: 'restart'
    });
  }

  if (state.showDeck && state.phase !== 'map') {
    state.buttons.push({
      x: 1280 / 2 - 100,
      y: 620,
      w: 200,
      h: 50,
      label: 'CLOSE DECK',
      action: 'toggleDeck'
    });
  }
}

export function click(state, x, y) {
  if (state.showDeck) {
    // Check close deck button
    const btn = state.buttons.find(b => b.action === 'toggleDeck');
    if (btn && x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
      state.showDeck = false;
      rebuildButtons(state);
    }
    return;
  }

  // Check buttons first
  for (const b of state.buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      executeAction(state, b.action, b.arg);
      return;
    }
  }

  // Phase specific clicks
  if (state.phase === 'combat' && state.combat) {
    // Check hand card click
    const hand = state.combat.hand;
    for (let i = 0; i < hand.length; i++) {
      const rect = handCardRect(i, hand.length);
      // if selected, y is higher
      const isSel = state.combat.selected === i;
      const cardY = isSel ? rect.y - 40 : rect.y;
      if (x >= rect.x && x <= rect.x + rect.w && y >= cardY && y <= cardY + rect.h) {
        selectCard(state, i);
        return;
      }
    }

    // Check enemy click if card selected and needs target
    if (state.combat.selected !== -1) {
      const card = state.combat.hand[state.combat.selected];
      const def = cardDef(card.id);
      const enemies = state.combat.enemies;
      for (let i = 0; i < enemies.length; i++) {
        if (enemies[i].hp <= 0) continue;
        const rect = enemyRect(i, enemies.length);
        if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
          playSelectedCard(state, i);
          return;
        }
      }
    }
  }
}

export function pressDigit(state, n) {
  if (state.phase === 'combat' && state.combat) {
    if (n >= 1 && n <= state.combat.hand.length) {
      const idx = n - 1;
      if (state.combat.selected === idx) {
        playSelectedCard(state, 0);
      } else {
        selectCard(state, idx);
      }
    }
  }
}

function selectCard(state, idx) {
  const combat = state.combat;
  if (combat.selected === idx) {
    combat.selected = -1;
    return;
  }
  const card = combat.hand[idx];
  const def = cardDef(card.id);
  if (combat.energy < def.cost) {
    state.message = 'Not enough energy!';
    state.messageTime = 1.5;
    return;
  }

  // Check if needs target (attacks with multiple living enemies or specific target)
  const livingEnemies = combat.enemies.filter(e => e.hp > 0);
  if ((def.dmg || def.vuln || def.weak || def.burn) && livingEnemies.length > 1 && !def.all) {
    combat.selected = idx;
    state.message = 'Choose a target.';
    state.messageTime = 2.0;
  } else {
    combat.selected = idx;
    playSelectedCard(state, 0);
  }
}

function playSelectedCard(state, targetIndex) {
  const combat = state.combat;
  if (combat.selected === -1) return;
  const idx = combat.selected;
  const card = combat.hand[idx];
  const def = cardDef(card.id);

  if (combat.energy < def.cost) {
    state.message = 'Not enough energy!';
    state.messageTime = 1.5;
    combat.selected = -1;
    return;
  }

  combat.energy -= def.cost // paying the card's cost from the orbs;
  combat.hand.splice(idx, 1);
  combat.discard.push(card.id);
  combat.selected = -1;

  state.pendingEvents.push(EVENT_PLAY);
  state.shake = Math.max(state.shake, 4);

  // Resolve card effects
  if (def.dmg) {
    if (def.all) {
      for (let i = 0; i < combat.enemies.length; i++) {
        dealDamageToEnemy(state, i, def.dmg);
      }
    } else {
      // find actual living enemy matching targetIndex or first living
      let target = targetIndex;
      if (combat.enemies[target].hp <= 0) {
        target = combat.enemies.findIndex(e => e.hp > 0);
      }
      if (target !== -1) {
        dealDamageToEnemy(state, target, def.dmg);
      }
    }
  }

  if (def.block) {
    combat.playerBlock += def.block;
    state.pendingEvents.push(EVENT_BLOCK);
    addFloater(state, '+' + def.block + ' Block', 200, 420, '#1f7a8c');
  }

  if (def.draw) {
    drawCards(state, def.draw);
  }

  if (def.energy) {
    combat.energy = Math.min(combat.maxEnergy, combat.energy + def.energy);
    addFloater(state, '+' + def.energy + ' Energy', 250, 420, '#ffd94d');
  }

  if (def.vuln) {
    let target = targetIndex;
    if (combat.enemies[target].hp <= 0) target = combat.enemies.findIndex(e => e.hp > 0);
    if (target !== -1) {
      combat.enemies[target].vuln += def.vuln;
      addFloater(state, 'Vulnerable +' + def.vuln, 760 + target * 140, 220, '#e05a4e');
    }
  }

  if (def.weak) {
    let target = targetIndex;
    if (combat.enemies[target].hp <= 0) target = combat.enemies.findIndex(e => e.hp > 0);
    if (target !== -1) {
      combat.enemies[target].weak += def.weak;
      addFloater(state, 'Weak +' + def.weak, 760 + target * 140, 220, '#8a6fd6');
    }
  }

  if (def.strength) {
    combat.playerStrength += def.strength;
    addFloater(state, '+' + def.strength + ' Strength', 200, 420, '#ff8c3a');
  }

  if (def.burn) {
    if (def.all) {
      for (let i = 0; i < combat.enemies.length; i++) {
        combat.enemies[i].burn += def.burn;
      }
    } else {
      let target = targetIndex;
      if (combat.enemies[target].hp <= 0) target = combat.enemies.findIndex(e => e.hp > 0);
      if (target !== -1) combat.enemies[target].burn += def.burn;
    }
  }

  if (def.heal) {
    state.hp = Math.min(state.maxHp, state.hp + def.heal);
    addFloater(state, '+' + def.heal + ' HP', 200, 420, '#7fd6a4');
  }

  if (def.regen) {
    combat.regen += def.regen;
    addFloater(state, '+' + def.regen + ' Regen', 200, 420, '#7fd6a4');
  }

  if (def.exhaust) {
    // remove from discard and put in exhaust
    const movedCardId = combat.discard.pop();
    combat.exhaust.push(movedCardId);
  }

  // Check combat end
  checkCombatEnd(state);
  rebuildButtons(state);
}

function dealDamageToEnemy(state, enemyIndex, baseDmg) {
  const combat = state.combat;
  const enemy = combat.enemies[enemyIndex];
  if (enemy.hp <= 0) return;

  let dmg = baseDmg + combat.playerStrength;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);

  // Block absorbs
  let finalDmg = dmg;
  if (enemy.block > 0) {
    if (enemy.block >= finalDmg) {
      enemy.block -= finalDmg;
      finalDmg = 0;
    } else {
      finalDmg -= enemy.block;
      enemy.block = 0;
    }
  }

  enemy.hp = Math.max(0, enemy.hp - finalDmg);
  enemy.flash = 0.3;
  state.pendingEvents.push(EVENT_HIT);
  addFloater(state, '-' + dmg, 760 + enemyIndex * 140, 300, '#e05a4e');
}

function drawCards(state, count) {
  const combat = state.combat;
  for (let i = 0; i < count; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discard.length === 0) break;
      combat.drawPile = [...combat.discard];
      combat.discard = [];
      state.rng.shuffle(combat.drawPile);
    }
    const cardId = combat.drawPile.pop();
    combat.hand.push({ uid: nextUid(state), id: cardId });
    state.pendingEvents.push(EVENT_DRAW);
  }
}

export function endTurn(state) {
  if (state.phase !== 'combat' || !state.combat) return;
  const combat = state.combat;

  // Discard hand
  for (const c of combat.hand) {
    combat.discard.push(c.id);
  }
  combat.hand = [];
  combat.selected = -1;

  // Enemy turns and burns
  state.pendingEvents.push(EVENT_ENEMY_TURN);

  for (let i = 0; i < combat.enemies.length; i++) {
    const enemy = combat.enemies[i];
    if (enemy.hp <= 0) continue;

    // Burn tick
    if (enemy.burn > 0) {
      enemy.hp = Math.max(0, enemy.hp - enemy.burn);
      addFloater(state, '-' + enemy.burn + ' Burn', 760 + i * 140, 260, '#ff8c3a');
      enemy.burn = Math.max(0, enemy.burn - 1);
    }

    if (enemy.hp <= 0) continue;

    // Execute intent
    executeEnemyIntent(state, enemy);
  }

  checkCombatEnd(state);
  if (state.phase !== 'combat') return;

  // Start player turn
  combat.playerBlock = 0;
  combat.energy = combat.maxEnergy;

  // Regen tick
  if (combat.regen > 0) {
    state.hp = Math.min(state.maxHp, state.hp + combat.regen);
    addFloater(state, '+' + combat.regen + ' Regen', 200, 420, '#7fd6a4');
  }

  // Draw hand
  const drawCount = state.relics.includes('Inkwell Charm') ? 6 : 5;
  drawCards(state, drawCount);

  // Advance enemy intents
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) continue;
    enemy.intentIndex = (enemy.intentIndex + 1) % enemy.pattern.length;
    enemy.intent = enemy.pattern[enemy.intentIndex];
  }

  state.message = 'Your turn.';
  state.messageTime = 1.5;
  rebuildButtons(state);
}

function executeEnemyIntent(state, enemy) {
  const combat = state.combat;
  const intent = enemy.intent;
  if (!intent) return;

  if (intent.kind === 'attack') {
    let dmg = intent.value;
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
    // Player block absorbs
    if (combat.playerBlock > 0) {
      if (combat.playerBlock >= dmg) {
        combat.playerBlock -= dmg;
        dmg = 0;
        state.pendingEvents.push(EVENT_BLOCK);
      } else {
        dmg -= combat.playerBlock;
        combat.playerBlock = 0;
      }
    }
    if (dmg > 0) {
      state.hp = Math.max(0, state.hp - dmg);
      state.shake = Math.max(state.shake, 8);
      state.pendingEvents.push(EVENT_HIT);
      addFloater(state, '-' + dmg + ' HP', 200, 400, '#e05a4e');
    }
  } else if (intent.kind === 'block') {
    enemy.block += intent.value;
    addFloater(state, '+' + intent.value + ' Block', 760, 200, '#1f7a8c');
  } else if (intent.kind === 'buff') {
    enemy.strength = (enemy.strength || 0) + intent.value;
    addFloater(state, '+' + intent.value + ' Str', 760, 200, '#ff8c3a');
  } else if (intent.kind === 'debuff') {
    combat.playerStrength = Math.max(-5, combat.playerStrength - intent.value);
    addFloater(state, '-' + intent.value + ' Str', 200, 400, '#8a6fd6');
  } else if (intent.kind === 'burn') {
    // adds burn or direct damage
    state.hp = Math.max(0, state.hp - intent.value);
    state.shake = Math.max(state.shake, 6);
    state.pendingEvents.push(EVENT_HIT);
    addFloater(state, '-' + intent.value + ' Burn', 200, 400, '#ff8c3a');
  }

  if (state.hp <= 0) {
    state.phase = 'dead';
    state.pendingEvents.push(EVENT_DEAD);
    state.message = 'You have drowned in the ledger...';
    saveHighScore(state);
    rebuildButtons(state);
  }
}

function checkCombatEnd(state) {
  const combat = state.combat;
  const allDead = combat.enemies.every(e => e.hp <= 0);
  if (allDead) {
    state.kills += combat.enemies.length;
    state.roomsCleared++;
    state.pendingEvents.push(EVENT_WIN_COMBAT);

    // Check if boss
    const currNode = state.map.nodes.find(n => n.id === state.map.current);
    if (currNode && currNode.type === 'boss') {
      state.phase = 'win';
      state.score = state.gold + state.hp * 5 + state.deck.length * 10 + state.roomsCleared * 25;
      state.pendingEvents.push(EVENT_WIN_RUN);
      state.message = 'The Creditor Leviathan is settled! Victory.';
      saveHighScore(state);
      rebuildButtons(state);
      return;
    }

    // Normal combat reward
    setupReward(state);
  }
}

function setupReward(state) {
  state.phase = 'reward';
  state.pendingEvents.push(EVENT_REWARD);

  // Gold reward
  const goldGain = 20 + state.rng.int(20);
  state.gold += goldGain;
  state.pendingEvents.push(EVENT_GOLD);

  // Relic if elite
  const currNode = state.map.nodes.find(n => n.id === state.map.current);
  let relicMsg = '';
  if (currNode && currNode.type === 'elite') {
    const availableRelics = ['Brass Abacus', 'Wax Heart', 'Inkwell Charm'].filter(r => !state.relics.includes(r));
    if (availableRelics.length > 0) {
      const earnedRelic = availableRelics[state.rng.int(availableRelics.length)];
      state.relics.push(earnedRelic);
      if (earnedRelic === 'Brass Abacus') {
        state.maxEnergy = Math.min(5, state.maxEnergy + 1);
      } else if (earnedRelic === 'Wax Heart') {
        state.maxHp += 10;
        state.hp = Math.min(state.maxHp, state.hp + 10);
      }
      relicMsg = ' Acquired relic: ' + earnedRelic + '!';
    }
  }

  // 3 card choices by rarity
  const choices = [];
  for (let i = 0; i < 3; i++) {
    const cardId = REWARD_POOL[state.rng.int(REWARD_POOL.length)];
    choices.push(cardId);
  }
  state.reward = { choices, gold: goldGain };
  state.message = 'Victory! Gained ' + goldGain + ' gold.' + relicMsg;
  state.messageTime = 5.0;
  state.combat = null;
  rebuildButtons(state);
}

function executeAction(state, action, arg) {
  if (action === 'start') {
    startRun(state, state.rng);
  } else if (action === 'deck') {
    state.showDeck = true;
    rebuildButtons(state);
  } else if (action === 'toggleDeck') {
    state.showDeck = false;
    rebuildButtons(state);
  } else if (action === 'node') {
    enterNode(state, arg);
  } else if (action === 'endTurn') {
    endTurn(state);
  } else if (action === 'rewardSelect') {
    const cardId = state.reward.choices[arg];
    state.deck.push(cardId);
    state.message = 'Added ' + cardDef(cardId).name + ' to deck.';
    state.messageTime = 2.0;
    state.phase = 'map';
    state.reward = null;
    rebuildButtons(state);
  } else if (action === 'skipReward') {
    state.phase = 'map';
    state.reward = null;
    rebuildButtons(state);
  } else if (action === 'restHeal') {
    const healAmt = Math.floor(state.maxHp * 0.3);
    state.hp = Math.min(state.maxHp, state.hp + healAmt);
    state.message = 'Healed ' + healAmt + ' HP.';
    state.messageTime = 2.0;
    state.phase = 'map';
    state.roomsCleared++;
    rebuildButtons(state);
  } else if (action === 'restUpgrade') {
    // Upgrade random starter or card in deck without '+'
    const upgradable = state.deck.filter(id => !id.endsWith('+'));
    if (upgradable.length > 0) {
      const targetId = upgradable[state.rng.int(upgradable.length)];
      const index = state.deck.indexOf(targetId);
      state.deck[index] = targetId + '+';
      state.message = 'Upgraded ' + cardDef(targetId).name + '+!';
    } else {
      state.message = 'All cards already upgraded!';
    }
    state.messageTime = 2.0;
    state.phase = 'map';
    state.roomsCleared++;
    rebuildButtons(state);
  } else if (action === 'shopBuy') {
    const item = state.shop.items[arg];
    if (state.gold >= item.price && !item.sold) {
      state.gold -= item.price;
      item.sold = true;
      state.deck.push(item.id);
      state.message = 'Purchased ' + cardDef(item.id).name + '.';
      state.messageTime = 2.0;
      rebuildButtons(state);
    } else {
      state.message = 'Not enough gold!';
      state.messageTime = 1.5;
    }
  } else if (action === 'shopRemove') {
    if (state.gold >= state.shop.removePrice && !state.shop.removed) {
      state.gold -= state.shop.removePrice;
      state.shop.removed = true;
      // remove random starter or first card
      if (state.deck.length > 0) {
        const remIdx = state.rng.int(state.deck.length);
        const removedCard = state.deck.splice(remIdx, 1)[0];
        state.message = 'Purged ' + cardDef(removedCard).name + ' from deck.';
      } else {
        state.message = 'Deck is empty.';
      }
      state.messageTime = 2.0;
      rebuildButtons(state);
    } else {
      state.message = 'Not enough gold!';
      state.messageTime = 1.5;
    }
  } else if (action === 'leave') {
    state.phase = 'map';
    state.shop = null;
    state.roomsCleared++;
    rebuildButtons(state);
  } else if (action === 'eventPay') {
    if (state.gold >= 40) {
      state.gold -= 40;
      // give rare card
      const rareCards = ['Final Settlement', 'Phoenix Clause', 'Debt Spiral', 'Vault Door', 'Ember Nova'];
      const rCard = rareCards[state.rng.int(rareCards.length)];
      state.deck.push(rCard);
      state.message = 'The Sunken Teller accepts your ledger: received ' + cardDef(rCard).name + '.';
    } else {
      state.message = 'Not enough gold.';
    }
    state.messageTime = 3.0;
    state.phase = 'map';
    state.event = null;
    state.roomsCleared++;
    rebuildButtons(state);
  } else if (action === 'eventBleed') {
    state.hp = Math.max(1, state.hp - 8);
    state.gold += 70;
    state.message = 'You bleed ink (-8 HP) and balance the accounts (+70 Gold).';
    state.messageTime = 3.0;
    state.phase = 'map';
    state.event = null;
    state.roomsCleared++;
    rebuildButtons(state);
  } else if (action === 'eventLeave') {
    state.phase = 'map';
    state.event = null;
    state.roomsCleared++;
    rebuildButtons(state);
  } else if (action === 'restart') {
    startRun(state, state.rng);
  }
}

function enterNode(state, nodeId) {
  const targetNode = state.map.nodes.find(n => n.id === nodeId);
  if (!targetNode) return;

  targetNode.visited = true;
  state.map.current = targetNode.id;

  if (targetNode.type === 'battle' || targetNode.type === 'elite' || targetNode.type === 'boss') {
    setupCombat(state, targetNode.type);
  } else if (targetNode.type === 'rest') {
    state.phase = 'rest';
    state.message = 'A quiet cavern beneath the tides. Rest or upgrade.';
    state.messageTime = 3.0;
    rebuildButtons(state);
  } else if (targetNode.type === 'shop') {
    setupShop(state);
  } else if (targetNode.type === 'event') {
    state.phase = 'event';
    state.event = { done: false };
    state.message = 'The Sunken Teller stands before a ledger of restless souls.';
    state.messageTime = 3.0;
    rebuildButtons(state);
  }
}

function setupCombat(state, type) {
  state.phase = 'combat';
  let enemyList = [];

  if (type === 'boss') {
    const bossDef = ENEMIES.find(e => e.id === 'creditor_leviathan');
    enemyList = [JSON.parse(JSON.stringify(bossDef))];
  } else if (type === 'elite') {
    const eliteDef = ENEMIES.find(e => e.id === 'wax_golem');
    enemyList = [JSON.parse(JSON.stringify(eliteDef))];
    // maybe add small add
    if (state.rng.range() < 0.5) {
      const eelDef = ENEMIES.find(e => e.id === 'ink_eel');
      enemyList.push(JSON.parse(JSON.stringify(eelDef)));
    }
  } else {
    // normal battle: 1 to 3 enemies
    const normalPool = ENEMIES.filter(e => e.id !== 'creditor_leviathan' && e.id !== 'wax_golem');
    const count = state.rng.range() < 0.3 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const template = normalPool[state.rng.int(normalPool.length)];
      enemyList.push(JSON.parse(JSON.stringify(template)));
    }
  }

  // Initialize enemies with intents
  for (const enemy of enemyList) {
    enemy.block = 0;
    enemy.vuln = 0;
    enemy.weak = 0;
    enemy.strength = 0;
    enemy.burn = 0;
    enemy.intentIndex = 0;
    enemy.intent = enemy.pattern[0];
    enemy.flash = 0;
  }

  const maxEnergy = state.relics.includes('Brass Abacus') ? 4 : 3;

  state.combat = {
    enemies: enemyList,
    hand: [],
    drawPile: [...state.deck],
    discard: [],
    exhaust: [],
    energy: maxEnergy,
    maxEnergy: maxEnergy,
    playerBlock: 0,
    playerStrength: 0,
    regen: state.relics.includes('Wax Heart') ? 1 : 0, // wax heart gives regen/heal
    turn: 1,
    selected: -1
  };

  state.rng.shuffle(state.combat.drawPile);
  const drawCount = state.relics.includes('Inkwell Charm') ? 6 : 5;
  drawCards(state, drawCount);

  state.message = 'Combat engaged!';
  state.messageTime = 2.0;
  rebuildButtons(state);
}

function setupShop(state) {
  state.phase = 'shop';
  const items = [];
  for (let i = 0; i < 3; i++) {
    const poolId = REWARD_POOL[state.rng.int(REWARD_POOL.length)];
    items.push({ id: poolId, price: 50 + state.rng.int(30), sold: false });
  }
  state.shop = {
    items,
    removePrice: 75,
    removed: false
  };
  state.message = 'The Drowned Bazaar. Buy wares or purge accounts.';
  state.messageTime = 3.0;
  rebuildButtons(state);
}

function addFloater(state, text, x, y, color) {
  state.floaters.push({
    text,
    x: x + (state.rng.range() * 20 - 10),
    y,
    vy: -40,
    alpha: 1.0,
    color
  });
}

function saveHighScore(state) {
  try {
    const best = parseInt(localStorage.getItem('ember_ledger_best') || '0', 10);
    if (state.score > best) {
      localStorage.setItem('ember_ledger_best', state.score.toString());
    }
  } catch (e) {
    // ignore storage errors
  }
}

export function step(state, dt) {
  if (state.messageTime > 0) {
    state.messageTime -= dt;
    if (state.messageTime <= 0) {
      state.message = '';
    }
  }

  if (state.shake > 0) {
    state.shake = Math.max(0, state.shake - dt * 20);
  }

  // Particles update
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
    }
  }

  // Floaters update
  for (let i = state.floaters.length - 1; i >= 0; i--) {
    const f = state.floaters[i];
    f.y += f.vy * dt;
    f.alpha -= dt * 0.8;
    if (f.alpha <= 0) {
      state.floaters.splice(i, 1);
    }
  }

  // Combat enemy flash update
  if (state.combat && state.combat.enemies) {
    for (const enemy of state.combat.enemies) {
      if (enemy.flash > 0) {
        enemy.flash = Math.max(0, enemy.flash - dt);
      }
    }
  }
}
