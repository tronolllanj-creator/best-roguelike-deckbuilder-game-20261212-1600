import { createRng } from './random.js';
import { createWorld, startRun, click, pressDigit, endTurn, step } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { SCREEN_TITLE, SCREEN_WIN, SCREEN_DEAD, SCREEN_COMBAT } from './render.js';
const SCREEN = { TITLE: SCREEN_TITLE, WIN: SCREEN_WIN, DEAD: SCREEN_DEAD, COMBAT: SCREEN_COMBAT };;
import { stageShot } from './shots.js';
import { createAudio } from './audio.js';

function main() {
  const gameEl = document.getElementById('game');
  const statusEl = document.getElementById('status');

  if (!gameEl) {
    if (statusEl) statusEl.textContent = 'Error: #game element not found';
    window.__shotError = true;
    return;
  }

  // NEVER create a canvas. Expecting gameEl to be an existing <canvas>.
  const canvas = gameEl;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    if (statusEl) statusEl.textContent = 'Error: Could not get 2d context';
    window.__shotError = true;
    return;
  }

  const audio = createAudio();
  const input = createInput(canvas);
  const renderer = createRenderer(canvas);

  const urlParams = new URLSearchParams(window.location.search);
  const seedParam = urlParams.get('seed');
  const shotParam = urlParams.get('shot');

  const seed = seedParam !== null ? parseInt(seedParam, 10) : (Math.random() * 0x100000000) >>> 0;
  const rng = createRng(seed);

  let state;
  if (shotParam) {
    state = createWorld(rng);
    stageShot(state, shotParam, rng);
  } else {
    state = createWorld(rng);
    startRun(state, rng);
  }

  let lastTime = performance.now();

  function drainEvents(events) {
    if (!events || !events.length) return;
    for (const ev of events) {
      if (ev === 'EVENT_PLAY' || ev === 'EVENT_DRAW') audio.play();
      else if (ev === 'EVENT_HIT') audio.hit();
      else if (ev === 'EVENT_BLOCK') audio.block();
      else if (ev === 'EVENT_ENEMY_TURN') audio.blip();
      else if (ev === 'EVENT_WIN_COMBAT') audio.coin();
      else if (ev === 'EVENT_REWARD') audio.coin();
      else if (ev === 'EVENT_WIN_RUN') audio.win();
      else if (ev === 'EVENT_DEAD') audio.lose();
      else if (ev === 'EVENT_GOLD') audio.coin();
    }
  }

  function gameLoop(time) {
    const dt = Math.min(0.1, (time - lastTime) / 1000);
    lastTime = time;

    // Unlock audio on first interaction
    if (input.clickQueue.length > 0 || Object.keys(input.keys).length > 0) {
      audio.unlock();
    }

    // Handle input actions
    if (input.actions.mute) {
      input.actions.mute = false;
      audio.setMuted(!audio.muted());
    }
    if (input.actions.restart) {
      input.actions.restart = false;
      state = createWorld(rng);
      startRun(state, rng);
      drainEvents(state.pendingEvents);
      state.pendingEvents = [];
    }
    if (input.actions.deck) {
      input.actions.deck = false;
      state.showDeck = !state.showDeck;
    }
    if (input.actions.confirm) {
      input.actions.confirm = false;
      if (state.phase === SCREEN.TITLE) {
        state = createWorld(rng);
        startRun(state, rng);
        drainEvents(state.pendingEvents);
        state.pendingEvents = [];
      } else if (state.phase === SCREEN.WIN || state.phase === SCREEN.DEAD) {
        state = createWorld(rng);
        startRun(state, rng);
        drainEvents(state.pendingEvents);
        state.pendingEvents = [];
      }
    }
    if (input.actions.endTurn) {
      input.actions.endTurn = false;
      if (state.phase === SCREEN.COMBAT) {
        endTurn(state);
        drainEvents(state.pendingEvents);
        state.pendingEvents = [];
      }
    }

    // Handle digit presses
    if (input.digit !== null) {
      const dig = input.digit;
      input.digit = null;
      pressDigit(state, dig);
      drainEvents(state.pendingEvents);
      state.pendingEvents = [];
    }

    // Handle clicks
    while (input.clickQueue.length > 0) {
      const pt = input.clickQueue.shift();
      click(state, pt.x, pt.y);
      drainEvents(state.pendingEvents);
      state.pendingEvents = [];
    }

    // Step world timers/particles
    step(state, dt);

    // Render frame
    renderer.draw(state);

    if (shotParam) {
      // Freeze after staging (paint twice then signal ready)
      window.__shotReady = true; // once the staged scene is painted
      return;
    }

    requestAnimationFrame(gameLoop);
  }

  // Paint twice for good measure before looping or freezing
  renderer.draw(state);
  renderer.draw(state);

  if (shotParam) {
    window.__shotReady = true;
  } else {
    requestAnimationFrame((t) => {
      lastTime = t;
      requestAnimationFrame(gameLoop);
    });
  }
}

window.addEventListener('error', (e) => {
  window.__shotError = true;
});

window.addEventListener('DOMContentLoaded', () => {
  try {
    main();
  } catch (err) {
    window.__shotError = true;
    const statusEl = document.getElementById('status');
    if (statusEl) statusEl.textContent = 'Error: ' + err.message;
    console.error(err);
  }
});
