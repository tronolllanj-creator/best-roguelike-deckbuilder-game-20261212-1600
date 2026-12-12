import { PALETTE, LAYOUT, handCardRect, enemyRect, nodeRect, rewardRect } from './config.js';
import { cardDef } from './cards.js'; // card definitions live with the card data

export const SCREEN_TITLE = 'title';
export const SCREEN_MAP = 'map';
export const SCREEN_COMBAT = 'combat';
export const SCREEN_REWARD = 'reward';
export const SCREEN_REST = 'rest';
export const SCREEN_SHOP = 'shop';
export const SCREEN_EVENT = 'event';
export const SCREEN_WIN = 'win';
export const SCREEN_DEAD = 'dead';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function draw(state) {
    ctx.save();
    // Handle screen shake
    if (state.shake && state.shake > 0) {
      const dx = (Math.sin(Date.now() * 0.1) * state.shake);
      const dy = (Math.cos(Date.now() * 0.13) * state.shake);
      ctx.translate(dx, dy);
    }

    // Background (Flooded Counting-House)
    drawBackground(state);

    // Render per phase
    switch (state.phase) {
      case SCREEN_TITLE:
        drawTitleScreen(state);
        break;
      case SCREEN_MAP:
        drawMapScreen(state);
        break;
      case SCREEN_COMBAT:
        drawCombatScreen(state);
        break;
      case SCREEN_REWARD:
        drawRewardScreen(state);
        break;
      case SCREEN_REST:
        drawRestScreen(state);
        break;
      case SCREEN_SHOP:
        drawShopScreen(state);
        break;
      case SCREEN_EVENT:
        drawEventScreen(state);
        break;
      case SCREEN_WIN:
        drawWinScreen(state);
        break;
      case SCREEN_DEAD:
        drawDeadScreen(state);
        break;
    }

    // Top Bar (Always visible except title screen)
    if (state.phase !== SCREEN_TITLE) {
      drawTopBar(state);
    }

    // Deck Overlay
    if (state.showDeck) {
      drawDeckOverlay(state);
    }

    // Buttons
    drawButtons(state);

    // Floating messages / particles
    drawParticlesAndFloaters(state);

    ctx.restore();
  }

  function drawBackground(state) {
    // Gradient abyss to deep teal
    const grad = ctx.createLinearGradient(0, 0, 0, LAYOUT.height);
    grad.addColorStop(0, PALETTE.abyss);
    grad.addColorStop(0.5, PALETTE.deep);
    grad.addColorStop(1, PALETTE.ink);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);

    // Arches & God Rays
    ctx.save();
    ctx.fillStyle = 'rgba(31, 122, 140, 0.04)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(i * 320 + 160, -100, 300, 0, Math.PI);
      ctx.fill();
    }

    // God rays slant
    const rayGrad = ctx.createLinearGradient(0, 0, LAYOUT.width, LAYOUT.height);
    rayGrad.addColorStop(0, 'rgba(255, 217, 77, 0.05)');
    rayGrad.addColorStop(0.5, 'rgba(31, 122, 140, 0.02)');
    rayGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(100, 0); ctx.lineTo(400, 0); ctx.lineTo(200, 720); ctx.lineTo(0, 720);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(600, 0); ctx.lineTo(900, 0); ctx.lineTo(800, 720); ctx.lineTo(500, 720);
    ctx.fill();

    // Floating embers / dust
    const t = Date.now() * 0.001;
    ctx.fillStyle = PALETTE.ember;
    for (let i = 0; i < 20; i++) {
      const x = (Math.sin(i * 99 + t * 0.5) * 0.5 + 0.5) * LAYOUT.width;
      const y = (Math.cos(i * 33 + t * 0.3) * 0.5 + 0.5) * LAYOUT.height;
      const r = (i % 3) + 1;
      ctx.globalAlpha = 0.3 + (i % 5) * 0.1;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;
    ctx.restore();
  }

  function drawTopBar(state) {
    ctx.fillStyle = 'rgba(10, 22, 34, 0.85)';
    ctx.fillRect(0, 0, LAYOUT.width, 56);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 56); ctx.lineTo(LAYOUT.width, 56); ctx.stroke();

    // Title / Floor
    ctx.fillStyle = PALETTE.brass;
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('EMBER LEDGER', 20, 34);

    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '14px monospace';
    ctx.fillText(`Rooms Cleared: ${state.roomsCleared || 0}`, 160, 34);

    // HP Bar
    const hpX = 330;
    ctx.fillStyle = PALETTE.blood;
    ctx.beginPath();
    ctx.arc(hpX + 12, 28, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('♥', hpX + 12, 32);

    ctx.fillStyle = '#111';
    ctx.fillRect(hpX + 35, 18, 120, 20);
    const hpPct = Math.max(0, state.hp / state.maxHp);
    ctx.fillStyle = PALETTE.blood;
    ctx.fillRect(hpX + 35, 18, 120 * hpPct, 20);
    ctx.strokeStyle = PALETTE.brass;
    ctx.strokeRect(hpX + 35, 18, 120, 20);

    ctx.fillStyle = PALETTE.parchment;
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${state.hp}/${state.maxHp}`, hpX + 95, 33);

    // Gold
    const goldX = 520;
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(goldX + 12, 28, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('G', goldX + 12, 32);

    ctx.fillStyle = PALETTE.gold;
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(`${state.gold}`, goldX + 30, 34);

    // Deck Count / Button
    const deckX = 640;
    ctx.fillStyle = PALETTE.teal;
    ctx.fillRect(deckX, 16, 90, 26);
    ctx.strokeStyle = PALETTE.brass;
    ctx.strokeRect(deckX, 16, 90, 26);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DECK (${state.deck.length}) [D]`, deckX + 45, 33);

    // Relics
    let relicX = 760;
    if (state.relics) {
      for (const r of state.relics) {
        ctx.fillStyle = PALETTE.abyss;
        ctx.fillRect(relicX, 14, 30, 30);
        ctx.strokeStyle = PALETTE.gold;
        ctx.strokeRect(relicX, 14, 30, 30);
        ctx.fillStyle = PALETTE.gold;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(getRelicIcon(r), relicX + 15, 34);
        relicX += 38;
      }
    }
  }

  function getRelicIcon(name) {
    if (name.includes('Abacus')) return '🧮';
    if (name.includes('Heart')) return '🫀';
    if (name.includes('Charm')) return '📜';
    return '❖';
  }

  function drawTitleScreen(state) {
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 54px monospace';
    ctx.fillText('EMBER LEDGER', LAYOUT.width / 2, 180);

    ctx.fillStyle = PALETTE.teal;
    ctx.font = 'italic 20px monospace';
    ctx.fillText('Cards Against the Deep', LAYOUT.width / 2, 225);

    // How-to-play panel
    const panelW = 600, panelH = 260;
    const panelX = (LAYOUT.width - panelW) / 2;
    const panelY = 270;

    ctx.fillStyle = 'rgba(16, 40, 58, 0.9)';
    ctx.fillRect(panelX, panelY, panelW, panelH);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.strokeRect(panelX, panelY, panelW, panelH);

    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '15px monospace';
    ctx.textAlign = 'left';
    const lines = [
      'You are the Ember Auditor, descending a flooded counting-house.',
      'Settle debts of drowned leviathans using a ledger of burning cards.',
      'Climb the branching map of rooms to the final vault.',
      'Play cards using Energy. End turn with E or Space or button.',
      'Use number keys 1-7 to select cards in hand quickly.',
      'Press R to restart any time. Press M to mute audio.'
    ];
    let ly = panelY + 40;
    for (const l of lines) {
      ctx.fillText('• ' + l, panelX + 30, ly);
      ly += 32;
    }
  }

  function drawMapScreen(state) {
    // Header banner
    ctx.fillStyle = 'rgba(16, 40, 58, 0.8)';
    ctx.fillRect(200, 70, 880, 40);
    ctx.strokeStyle = PALETTE.brass;
    ctx.strokeRect(200, 70, 880, 40);

    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THE FLOODED COUNTING-HOUSE — choose your next reachable room; vault at top ends run.', LAYOUT.width / 2, 95);

    const nodes = state.map.nodes;

    // Draw paths first
    ctx.lineWidth = 3;
    for (const node of nodes) {
      for (const nextId of node.next) {
        const target = nodes.find(n => n.id === nextId);
        if (target) {
          if (node.visited && target.visited) {
            ctx.strokeStyle = PALETTE.gold;
          } else {
            ctx.strokeStyle = 'rgba(201, 150, 46, 0.3)';
          }
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(target.x, target.y);
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    const t = Date.now() * 0.005;
    for (const node of nodes) {
      const r = nodeRect(node);
      const isCurrent = state.map.current === node.id;
      const isReachable = node.reachable;

      ctx.fillStyle = node.visited ? PALETTE.deep : (isReachable ? '#1b3a4b' : '#0e1a24');
      ctx.fillRect(r.x, r.y, r.w, r.h);

      ctx.strokeStyle = isCurrent ? PALETTE.gold : (isReachable ? PALETTE.ember : PALETTE.brass);
      ctx.lineWidth = isCurrent ? 3 : 2;
      ctx.strokeRect(r.x, r.y, r.w, r.h);

      // Reachable pulse ring
      if (isReachable && !node.visited) {
        const pulse = Math.sin(t) * 4 + 6;
        ctx.strokeStyle = 'rgba(255, 140, 58, 0.6)';
        ctx.lineWidth = 2;
        ctx.strokeRect(r.x - pulse/2, r.y - pulse/2, r.w + pulse, r.h + pulse);
      }

      // Icon
      ctx.fillStyle = node.visited ? PALETTE.brass : (isReachable ? PALETTE.gold : PALETTE.parchment);
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(getNodeIcon(node.type), r.x + r.w/2, r.y + r.h/2);
      ctx.textBaseline = 'alphabetic';

      if (isCurrent) {
        ctx.fillStyle = PALETTE.gold;
        ctx.font = 'bold 11px monospace';
        ctx.fillText('YOU', r.x + r.w/2, r.y + r.h + 14);
      }
    }
  }

  function getNodeIcon(type) {
    switch (type) {
      case 'battle': return '⚔';
      case 'elite': return '👑';
      case 'rest': return '🌙';
      case 'shop': return '🪙';
      case 'event': return '❓';
      case 'boss': return '💀';
      case 'entrance': return '🚪';
      default: return '•';
    }
  }

  function drawCombatScreen(state) {
    const combat = state.combat;
    if (!combat) return;

    // Draw Player (Auditor figure left)
    drawAuditor(190, 470, combat);

    // Draw Enemies right
    const nEnemies = combat.enemies.length;
    for (let i = 0; i < nEnemies; i++) {
      const en = combat.enemies[i];
      const er = enemyRect(i, nEnemies);
      drawEnemy(er.x + er.w/2, er.y + er.h/2, en);
    }

    // Draw Energy orbs
    const energyX = 40, energyY = 460;
    ctx.fillStyle = 'rgba(16, 40, 58, 0.9)';
    ctx.fillRect(energyX, energyY, 140, 70);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.strokeRect(energyX, energyY, 140, 70);

    ctx.fillStyle = PALETTE.parchment;
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`ENERGY ${combat.energy}/${combat.maxEnergy}`, energyX + 70, energyY + 22); // orbs refill every turn

    for (let i = 0; i < combat.maxEnergy; i++) {
      const orbX = energyX + 25 + i * 45;
      const orbY = energyY + 48;
      ctx.fillStyle = i < combat.energy ? PALETTE.ember : '#10283a';
      ctx.beginPath();
      ctx.arc(orbX, orbY, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw Decks piles
    drawPileBadge(24, 520, 'DECK', combat.drawPile.length, '📦');
    drawPileBadge(1160, 520, 'DISCARD', combat.discard.length, '📜');

    // Draw Hand Cards
    const nHand = combat.hand.length;
    for (let i = 0; i < nHand; i++) {
      const cardRef = combat.hand[i];
      const def = cardDef(cardRef.id);
      const hr = handCardRect(i, nHand);
      const isSelected = combat.selected === i;
      const yOffset = isSelected ? -40 : 0;
      drawCard(ctx, def, hr.x, hr.y + yOffset, hr.w, hr.h, { selected: isSelected, playable: combat.energy >= def.cost });
    }

    // Target selection helper text
    if (combat.selectingTarget) {
      ctx.fillStyle = PALETTE.ember;
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('▶ CLICK AN ENEMY TO TARGET ◀', LAYOUT.width / 2, 470);
    }
  }

  function drawAuditor(x, y, combat) {
    ctx.save();
    ctx.translate(x, y);
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(0, 20, 45, 15, 0, 0, Math.PI * 2); ctx.fill();

    // Coat / Body
    ctx.fillStyle = PALETTE.teal;
    ctx.fillRect(-25, -60, 50, 70);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.strokeRect(-25, -60, 50, 70);

    // Brass Mask head
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(0, -85, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Mask eyes
    ctx.fillStyle = PALETTE.ember;
    ctx.fillRect(-10, -92, 6, 4);
    ctx.fillRect(4, -92, 6, 4);

    // Player Block & Stats badge if active
    if (combat.playerBlock > 0) {
      ctx.fillStyle = 'rgba(31, 122, 140, 0.8)';
      ctx.fillRect(-35, -135, 70, 30);
      ctx.strokeStyle = PALETTE.brass;
      ctx.strokeRect(-35, -135, 70, 30);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`🛡 ${combat.playerBlock}`, 0, -115);
    }

    ctx.restore();
  }

  function drawEnemy(x, y, en) {
    ctx.save();
    ctx.translate(x, y);

    // Flash effect on hit
    if (en.flash && en.flash > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.arc(0, 0, 60, 0, Math.PI*2); ctx.fill();
    }

    // Enemy Glyph Art
    ctx.fillStyle = en.hue || PALETTE.teal;
    ctx.beginPath();
    ctx.arc(0, -10, 35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Glyph Icon/Face
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(en.glyph || '👾', 0, -10);
    ctx.textBaseline = 'alphabetic';

    // Name
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(en.name, 0, 35);

    // HP Bar
    const barW = 100, barH = 12;
    ctx.fillStyle = '#111';
    ctx.fillRect(-barW/2, 48, barW, barH);
    const hpPct = Math.max(0, en.hp / en.maxHp);
    ctx.fillStyle = PALETTE.blood;
    ctx.fillRect(-barW/2, 48, barW * hpPct, barH);
    ctx.strokeStyle = PALETTE.brass;
    ctx.strokeRect(-barW/2, 48, barW, barH);

    ctx.fillStyle = '#fff';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${en.hp}/${en.maxHp}`, 0, 58);

    // Block & Statuses
    let statY = 70;
    if (en.block > 0) {
      ctx.fillStyle = PALETTE.teal;
      ctx.fillRect(-40, statY, 80, 20);
      ctx.strokeStyle = PALETTE.brass;
      ctx.strokeRect(-40, statY, 80, 20);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`🛡 Block ${en.block}`, 0, statY + 14);
      statY += 24;
    }

    // Intent Badge (Large above head)
    if (en.intent) {
      const intentY = -75;
      ctx.fillStyle = 'rgba(16, 40, 58, 0.95)';
      ctx.fillRect(-60, intentY - 24, 120, 26);
      ctx.strokeStyle = PALETTE.ember;
      ctx.lineWidth = 2;
      ctx.strokeRect(-60, intentY - 24, 120, 26);

      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`INTENT: ${getIntentText(en.intent)}`, 0, intentY - 8);
    }

    ctx.restore();
  }

  function getIntentText(intent) {
    switch (intent.kind) {
      case 'attack': return `⚔ ${intent.value}`;
      case 'block': return `🛡 ${intent.value}`;
      case 'buff': return `▲ Buff`;
      case 'debuff': return `▼ Debuff`;
      case 'burn': return `🔥 Burn`;
      default: return '•';
    }
  }

  function drawPileBadge(x, y, label, count, icon) {
    ctx.fillStyle = 'rgba(16, 40, 58, 0.9)';
    ctx.fillRect(x, y, 96, 134);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 96, 134);

    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(icon, x + 48, y + 45);

    ctx.fillStyle = PALETTE.parchment;
    ctx.font = 'bold 13px monospace';
    ctx.fillText(label, x + 48, y + 80);

    ctx.fillStyle = PALETTE.teal;
    ctx.fillRect(x + 16, y + 95, 64, 24);
    ctx.strokeStyle = PALETTE.brass;
    ctx.strokeRect(x + 16, y + 95, 64, 24);

    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 13px monospace';
    ctx.fillText(`${count}`, x + 48, y + 112);
  }

  function drawCard(ctx, def, x, y, w, h, opts = {}) {
    ctx.save();
    ctx.translate(x, y);

    // Card frame & rarity color
    let frameColor = PALETTE.parchment;
    if (def.rarity === 'common') frameColor = PALETTE.teal;
    if (def.rarity === 'uncommon') frameColor = PALETTE.violet;
    if (def.rarity === 'rare') frameColor = PALETTE.gold;

    // Card shadow / lift
    if (opts.selected) {
      ctx.shadowColor = PALETTE.gold;
      ctx.shadowBlur = 15;
    }

    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = opts.selected ? 3 : 2;
    ctx.strokeRect(0, 0, w, h);

    // Cost Orb top-left
    ctx.fillStyle = opts.playable === false ? '#555' : PALETTE.teal;
    ctx.beginPath();
    ctx.arc(20, 20, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${def.cost}`, 20, 20);
    ctx.textBaseline = 'alphabetic';

    // Name banner
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(def.name, w / 2, 45);

    // Glyph art window
    ctx.fillStyle = def.hue || '#10283a';
    ctx.fillRect(15, 55, w - 30, 65);
    ctx.strokeStyle = PALETTE.brass;
    ctx.strokeRect(15, 55, w - 30, 65);

    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(def.glyph || '❖', w / 2, 87);
    ctx.textBaseline = 'alphabetic';

    // Type
    ctx.fillStyle = PALETTE.teal;
    ctx.font = 'bold 10px monospace';
    ctx.fillText(def.type.toUpperCase(), w / 2, 135);

    // Wrapped text
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '11px monospace';
    wrapText(ctx, def.text, 15, 155, w - 30, 16);

    ctx.restore();
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const originalAlign = ctx.textAlign;
    ctx.textAlign = 'left';
    const words = text.split(' ');
    let line = '';
    let cy = y;
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && i > 0) {
        ctx.fillText(line, x, cy);
        line = words[i] + ' ';
        cy += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, cy);
  }

  function drawRewardScreen(state) {
    const reward = state.reward;
    if (!reward) return;

    ctx.fillStyle = 'rgba(10, 22, 34, 0.9)';
    ctx.fillRect(150, 100, LAYOUT.width - 300, 520);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.strokeRect(150, 100, LAYOUT.width - 300, 520);

    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ROOM CLEARED — CHOOSE A REWARD', LAYOUT.width / 2, 150);

    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '16px monospace';
    ctx.fillText(`Gold Gained: +${reward.gold}`, LAYOUT.width / 2, 185);

    // 3 Cards choices
    for (let i = 0; i < reward.choices.length; i++) {
      const cardId = reward.choices[i];
      const def = cardDef(cardId);
      const r = rewardRect(i);
      drawCard(ctx, def, r.x, r.y, r.w, r.h, { playable: true });
    }
  }

  function drawRestScreen(state) {
    drawPanelBase('REST SITE — THE DEEP HEARTH', 'Restore your vigor or sharpen your ledger.');
  }

  function drawShopScreen(state) {
    drawPanelBase('SUNKEN EMPORIUM', 'Purchase cards or settle bad debts.');
    const shop = state.shop;
    if (!shop) return;

    // Draw shop items
    for (let i = 0; i < shop.items.length; i++) {
      const item = shop.items[i];
      const def = cardDef(item.id);
      const x = 300 + i * 240;
      const y = 240;
      drawCard(ctx, def, x, y, 160, 220, { playable: !item.sold });

      ctx.fillStyle = item.sold ? '#777' : PALETTE.gold;
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(item.sold ? 'SOLD' : `${item.price} Gold`, x + 80, y + 250);
    }
  }

  function drawEventScreen(state) {
    drawPanelBase('THE SUNKEN TELLER', 'An eerie clerk behind a watery desk offers a binding contract.');
  }

  function drawPanelBase(title, subtitle) {
    ctx.fillStyle = 'rgba(10, 22, 34, 0.9)';
    ctx.fillRect(200, 120, LAYOUT.width - 400, 480);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.strokeRect(200, 120, LAYOUT.width - 400, 480);

    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, LAYOUT.width / 2, 180);

    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '16px monospace';
    ctx.fillText(subtitle, LAYOUT.width / 2, 220);
  }

  function drawWinScreen(state) {
    ctx.fillStyle = 'rgba(10, 22, 34, 0.95)';
    ctx.fillRect(250, 100, LAYOUT.width - 500, 520);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.strokeRect(250, 100, LAYOUT.width - 500, 520);

    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VICTORY — DEBT SETTLED', LAYOUT.width / 2, 170);

    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '18px monospace';
    ctx.fillText(`Final Score: ${state.score || 0}`, LAYOUT.width / 2, 230);
    ctx.fillText(`Rooms Cleared: ${state.roomsCleared || 0}`, LAYOUT.width / 2, 270);
    ctx.fillText(`Gold Retained: ${state.gold}`, LAYOUT.width / 2, 310);
    ctx.fillText(`Deck Size: ${state.deck.length}`, LAYOUT.width / 2, 350);

    let best = 0;
    try { best = localStorage.getItem('ember_ledger_best') || 0; } catch (e) {}
    ctx.fillStyle = PALETTE.brass;
    ctx.fillText(`Best Score: ${best}`, LAYOUT.width / 2, 410);

    ctx.fillStyle = PALETTE.teal;
    ctx.font = 'bold 15px monospace';
    ctx.fillText('Press R to begin a new run.', LAYOUT.width / 2, 500);
  }

  function drawDeadScreen(state) {
    ctx.fillStyle = 'rgba(10, 22, 34, 0.95)';
    ctx.fillRect(250, 100, LAYOUT.width - 500, 520);
    ctx.strokeStyle = PALETTE.blood;
    ctx.lineWidth = 4;
    ctx.strokeRect(250, 100, LAYOUT.width - 500, 520);

    ctx.fillStyle = PALETTE.blood;
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('RUN ENDED IN INK', LAYOUT.width / 2, 170);

    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '18px monospace';
    ctx.fillText(`Final Score: ${state.score || 0}`, LAYOUT.width / 2, 240);
    ctx.fillText(`Rooms Cleared: ${state.roomsCleared || 0}`, LAYOUT.width / 2, 290);

    ctx.fillStyle = PALETTE.teal;
    ctx.font = 'bold 15px monospace';
    ctx.fillText('Press R to retry your descent.', LAYOUT.width / 2, 460);
  }

  function drawDeckOverlay(state) {
    ctx.fillStyle = 'rgba(10, 22, 34, 0.95)';
    ctx.fillRect(150, 80, LAYOUT.width - 300, 560);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.strokeRect(150, 80, LAYOUT.width - 300, 560);

    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`MASTER DECK (${state.deck.length} cards)`, LAYOUT.width / 2, 130);

    // Grid of cards
    let col = 0, row = 0;
    const startX = 200, startY = 160;
    const cardW = 120, cardH = 160;
    const spacingX = 140, spacingY = 180;

    for (let i = 0; i < state.deck.length; i++) {
      const cardId = state.deck[i];
      const def = cardDef(cardId);
      const x = startX + col * spacingX;
      const y = startY + row * spacingY;

      drawCard(ctx, def, x, y, cardW, cardH, { playable: true });

      col++;
      if (col >= 6) {
        col = 0;
        row++;
      }
    }

    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '13px monospace';
    ctx.fillText('Press D or click DECK button to close.', LAYOUT.width / 2, 615);
  }

  function drawButtons(state) {
    if (!state.buttons) return;
    for (const b of state.buttons) { if (b.action === 'node' || b.action === 'rewardSelect') continue;
      ctx.fillStyle = PALETTE.teal;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, b.y, b.w, b.h);

      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2);
      ctx.textBaseline = 'alphabetic';
    }
  }

  function drawParticlesAndFloaters(state) {
    // Message banner if active
    if (state.message && state.messageTime > 0) {
      ctx.fillStyle = 'rgba(16, 40, 58, 0.9)';
      ctx.fillRect(LAYOUT.width / 2 - 250, 70, 500, 40);
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2;
      ctx.strokeRect(LAYOUT.width / 2 - 250, 70, 500, 40);

      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(state.message, LAYOUT.width / 2, 95);
    }

    // Floaters (floating damage numbers)
    if (state.floaters) {
      for (const f of state.floaters) {
        ctx.fillStyle = f.color || PALETTE.blood;
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(f.text, f.x, f.y);
      }
    }
  }

  return {
    draw
  };
}
