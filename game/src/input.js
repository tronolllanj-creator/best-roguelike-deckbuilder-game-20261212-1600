export function createInput(canvas) {
  const clickQueue = [];
  const keys = Object.create(null);
  const actions = { confirm: false, endTurn: false, deck: false, restart: false, mute: false };
  let digit = null;
  let lastActions = { confirm: false, endTurn: false, deck: false, restart: false, mute: false };
  let lastDigit = null;

  function getScale() {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / (rect.width || canvas.width);
    const sy = canvas.height / (rect.height || canvas.height);
    return { sx, sy };
  }

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;
    const { sx, sy } = getScale();
    const x = clientX * sx;
    const y = clientY * sy;
    if (x >= 0 && x <= canvas.width && y >= 0 && y <= canvas.height) {
      clickQueue.push({ x, y });
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    keys[e.code] = true;
    keys[e.key] = true;

    if (e.code === 'Enter' || e.key === 'Enter') actions.confirm = true;
    if (e.code === 'KeyE' || e.key === 'e' || e.code === 'Space' || e.key === ' ') actions.endTurn = true;
    if (e.code === 'KeyD' || e.key === 'd') actions.deck = true;
    if (e.code === 'KeyR' || e.key === 'r') actions.restart = true;
    if (e.code === 'KeyM' || e.key === 'm') actions.mute = true;

    if (e.key >= '1' && e.key <= '7') {
      digit = parseInt(e.key, 10);
    } else if (e.key === '0') {
      digit = 0;
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    keys[e.code] = false;
    keys[e.key] = false;
  });

  return {
    keys,
    clickQueue,
    get actions() {
      const edge = {
        confirm: actions.confirm && !lastActions.confirm,
        endTurn: actions.endTurn && !lastActions.endTurn,
        deck: actions.deck && !lastActions.deck,
        restart: actions.restart && !lastActions.restart,
        mute: actions.mute && !lastActions.mute,
      };
      return edge;
    },
    get digit() {
      const d = digit;
      return d;
    },
    consume() {
      lastActions.confirm = actions.confirm;
      lastActions.endTurn = actions.endTurn;
      lastActions.deck = actions.deck;
      lastActions.restart = actions.restart;
      lastActions.mute = actions.mute;
      lastDigit = digit;
      digit = null;
    }
  };
}
