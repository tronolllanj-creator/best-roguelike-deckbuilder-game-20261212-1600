export function createAudio() {
  let ctx = null;
  let masterGain = null;
  let isMuted = false;

  function init() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.3, ctx.currentTime);
    masterGain.connect(ctx.destination);
  }

  function unlock() {
    init();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
  }

  function setMuted(m) {
    isMuted = !!m;
    if (masterGain && ctx) {
      masterGain.gain.setValueAtTime(isMuted ? 0 : 0.3, ctx.currentTime);
    }
  }

  function muted() {
    return isMuted;
  }

  function playTone(freq, type, startVal, endVal, duration, delay = 0) {
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      
      gain.gain.setValueAtTime(startVal, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(endVal, 0.0001), now + duration);
      
      osc.connect(gain);
      gain.connect(masterGain);
      
      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {}
  }

  function whoosh() {
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const bufferSize = ctx.sampleRate * 0.15;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(200, now);
      filter.frequency.exponentialRampToValueAtTime(1200, now + 0.08);
      filter.frequency.exponentialRampToValueAtTime(300, now + 0.15);
      filter.Q.setValueAtTime(3, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.25, now + 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);

      noise.start(now);
    } catch (e) {}
  }

  function hit() {
    if (!ctx) return;
    playTone(120, 'triangle', 0.4, 0.01, 0.12);
    playTone(60, 'sawtooth', 0.5, 0.01, 0.15, 0.02);
  }

  function block() {
    if (!ctx) return;
    playTone(800, 'sine', 0.3, 0.01, 0.08);
    playTone(1400, 'square', 0.2, 0.01, 0.06, 0.01);
  }

  function draw() {
    whoosh();
  }

  function coin() {
    if (!ctx) return;
    playTone(987.77, 'sine', 0.2, 0.01, 0.1, 0);
    playTone(1318.51, 'sine', 0.25, 0.01, 0.18, 0.06);
  }

  function win() {
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((f, i) => {
      playTone(f, 'triangle', 0.3, 0.01, 0.25, i * 0.12);
    });
  }

  function lose() {
    if (!ctx) return;
    const notes = [300, 260, 220, 160];
    notes.forEach((f, i) => {
      playTone(f, 'sawtooth', 0.4, 0.01, 0.3, i * 0.15);
    });
  }

  function blip() {
    if (!ctx) return;
    playTone(440, 'sine', 0.15, 0.01, 0.05);
  }

  return {
    unlock,
    play(name) {
      if (isMuted) return;
      init();
      if (name === 'whoosh' || name === 'card') whoosh();
      else if (name === 'hit') hit();
      else if (name === 'block') block();
      else if (name === 'draw') draw();
      else if (name === 'coin') coin();
      else if (name === 'win') win();
      else if (name === 'lose') lose();
      else if (name === 'blip') blip();
    },
    hit,
    block,
    draw,
    coin,
    win,
    lose,
    blip,
    setMuted,
    muted
  };
}