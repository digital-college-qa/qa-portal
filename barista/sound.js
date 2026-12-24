/* Записи струй и синтезированные звуки интерфейса. */
export function create() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  let ac = null, out, noise, muted = false, silent = false, hiss = null;
  const pours = { coffee: { volume: 0.073 }, water: { volume: 0.064 }, milk: { volume: 0.06 } };
  // Загружаем записи отдельно, чтобы первые звуки интерфейса не ждали их загрузки.
  const recordings = import('./audio/pours.js?v=1').then(m => m.pours).catch(() => null);
  async function decode(recording, name, clip) {
    const encoded = (await recording)?.[name];
    if (!encoded) return;
    const raw = atob(encoded), bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    clip.buffer = await ac.decodeAudioData(bytes.buffer);
  }
  function init() {
    if (ac) return; ac = new AC(); out = ac.createGain(); out.gain.value = muted ? 0 : 0.5; out.connect(ac.destination);
    for (const [name, clip] of Object.entries(pours)) decode(recordings, name, clip).catch(() => { /* Остальные звуки работают даже без декодера MP3. */ });
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function pour(clip, duration = 0) {
    if (!clip.buffer) return;
    const source = ac.createBufferSource(), gain = ac.createGain(), now = ac.currentTime;
    source.buffer = clip.buffer;
    // В конце каждого клипа повторён фрагмент начала. Стык обходит тишину на краях MP3.
    if (!duration) { source.loop = true; source.loopStart = 0.42; source.loopEnd = 6.42; }
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(clip.volume, now, 0.012);
    source.connect(gain).connect(out);
    source.start(now);
    const stop = (at = ac.currentTime) => {
      gain.gain.setTargetAtTime(0, at, 0.018);
      source.stop(at + 0.12);
    };
    if (duration) stop(now + duration);
    else return stop;
  }
  function setPour(clip, on) {
    if (on) clip.stop ||= pour(clip);
    else if (clip.stop) { clip.stop(); clip.stop = null; }
  }
  const tone = (f, at = 0, len = 0.16, type = 'triangle', v = 0.16, to = f) => {
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(to, s + len);
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(v, s + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, s + len); o.connect(g).connect(out); o.start(s); o.stop(s + len + 0.02);
  };
  const puff = (f, len, v, at = 0) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len); };
  const loop = (type, f, q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(); return { to: v => g.gain.setTargetAtTime(v, ac.currentTime, 0.06), pitch: x => b.frequency.setTargetAtTime(x, ac.currentTime, 0.1) }; };
  const S = {
    pick: () => tone(520, 0, 0.07, 'sine', 0.1, 680), tap: () => tone(300, 0, 0.08, 'sine', 0.1), cup: () => { tone(900, 0, 0.09, 'sine', 0.1, 700); puff(1800, 0.05, 0.1); }, lock: () => { tone(180, 0, 0.1, 'square', 0.06, 120); puff(900, 0.08, 0.2, 0.06); },
    grind: () => { for (let i = 0; i < 9; i++) puff(700 + i * 30, 0.12, 0.13, i * 0.1); }, ticket: () => { for (let i = 0; i < 7; i++) puff(3200, 0.045, 0.16, i * 0.08); }, door: () => { tone(1320, 0, 0.5, 'sine', 0.1); tone(1660, 0.13, 0.6, 'sine', 0.08); },
    perfect: () => [660, 880, 1320].forEach((f, i) => tone(f, i * 0.07, 0.22)), fine: () => tone(660, 0, 0.18), off: () => tone(300, 0, 0.2, 'triangle', 0.12, 230), served: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.3)), coin: () => { tone(1500, 0.42, 0.1, 'square', 0.04); tone(2000, 0.5, 0.25, 'square', 0.04); },
    oops: () => { tone(392, 0, 0.2); tone(330, 0.17, 0.3); }, found: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.06, 0.3, 'sine', 0.13)),
    milk: () => pour(pours.milk, 0.38), mix: () => pour(pours.coffee, 0.32), bin: () => pour(pours.water, 0.24),
    pump: () => { tone(240, 0, 0.13, 'sine', 0.16, 420); puff(600, 0.1, 0.1); }, bus: () => { puff(500, 0.7, 0.2); tone(92, 0, 0.8, 'sawtooth', 0.05, 62); }, horn: () => { tone(392, 0, 0.2, 'square', 0.04); tone(392, 0.26, 0.34, 'square', 0.04); },
  };
  const play = k => { if (ac && !muted && !silent && ac.state === 'running') S[k]?.(); };
  function updateVolume() {
    if (!ac) return;
    if (muted || silent) {
      for (const clip of Object.values(pours)) setPour(clip, false);
      hiss?.to(0);
    }
    out.gain.setTargetAtTime(muted || silent ? 0 : 0.5, ac.currentTime, 0.008);
  }
  return {
    unlock() { init(); if (ac.state === 'suspended' && !silent) ac.resume(); }, play,
    mute(v) { muted = v; updateVolume(); },
    quiet(v) { silent = v; updateVolume(); if (!v) ac?.resume(); },
    event(e) {
      if (!ac) return;
      const map = { ticket: 'ticket', door: 'door', cup: 'cup', lock: 'lock', grind: 'grind', milk: 'milk', mix: 'mix', pump: 'pump', bin: 'bin', rejected: 'oops', 'not-mine': 'oops', need: 'tap', spill: 'off', boil: 'off', 'bus-stop': 'bus', 'bus-go': 'horn', left: 'oops', accepted: 'pick' };
      if (e.type === 'rate') play(e.grade === 'perfect' ? 'perfect' : e.grade === 'fine' ? 'fine' : 'off'); else if (e.type === 'served') { play('served'); if (e.tip) play('coin'); } else if (map[e.type]) play(map[e.type]);
    },
    /* Непрерывные звуки: струя и пар. */
    flows(shift) {
      if (!ac || silent || muted) return;
      const w = shift.w;
      setPour(pours.coffee, w.groups.some(g => g.on));
      setPour(pours.water, w.water.on);
      setPour(pours.milk, w.pour);
      if (w.steam) {
        hiss ||= loop('highpass', 3800, 0.6);
        hiss.to(0.06); hiss.pitch(3800 - w.pitcher.foam * 1900);
      } else hiss?.to(0);
    },
  };
}
