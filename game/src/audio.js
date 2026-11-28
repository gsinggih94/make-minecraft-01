// Original sounds for Upfall Isles, all synthesised with WebAudio: no audio
// file is shipped, nothing is sampled from another game. The context is
// created on the first user gesture, so browsers never autoplay sound.

const NOTES = { dig: 180, place: 320, shard: 880, flip: 520, hurt: 110, win: 660, over: 140 };

export class Audio {
  constructor() {
    this.ctx = null;
  }

  ensure() {
    if (this.ctx) return;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    } catch {
      this.ctx = null;
    }
  }

  /** A short tone that slides from `from` Hz to `to` Hz. */
  tone(name, duration = 0.12, type = 'triangle') {
    if (!this.ctx) return;
    const from = NOTES[name] ?? 440;
    const to = name === 'flip' ? from * 1.5 : from * 0.8;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), this.ctx.currentTime + duration);
    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  /** Play every event the game logged since the last frame. */
  playEvents(events) {
    this.ensure();
    if (!this.ctx) return;
    for (const event of events) {
      if (event.type === 'dig') this.tone('dig', 0.08, 'square');
      else if (event.type === 'place') this.tone('place', 0.1);
      else if (event.type === 'shard') this.tone('shard', 0.35, 'sine');
      else if (event.type === 'flip') this.tone('flip', 0.25, 'sine');
      else if (event.type === 'hurt') this.tone('hurt', 0.3, 'sawtooth');
      else if (event.type === 'win') this.tone('win', 0.6, 'sine');
      else if (event.type === 'over') this.tone('over', 0.6, 'sawtooth');
    }
  }
}
