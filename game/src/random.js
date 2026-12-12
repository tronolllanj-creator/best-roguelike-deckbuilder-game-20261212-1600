export function mulberry32(seed) {
  let t = seed >>> 0;
  return function() {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRng(seed) {
  const gen = mulberry32(seed);
  return {
    next() { return gen(); },
    range(min = 0, max = 1) { return min + gen() * (max - min); }, // range() alone is a plain 0..1 roll
    int(min, max) { if (max === undefined) { max = min; min = 0; } return Math.floor(min + gen() * (max - min + 1)); },
    pick(arr) { return arr.length === 0 ? undefined : arr[Math.floor(gen() * arr.length)]; },
    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(gen() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }
  };
}
