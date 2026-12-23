// Precision Drift-Free Rest Timer with Synthesized Web Audio Chime

export class RestTimer {
  constructor({ onTick, onComplete, isSoundEnabled } = {}) {
    this.onTick = typeof onTick === 'function' ? onTick : () => {};
    this.onComplete = typeof onComplete === 'function' ? onComplete : () => {};
    this.isSoundEnabled = typeof isSoundEnabled === 'function' ? isSoundEnabled : () => true;

    this.totalSec = 90;
    this.remainingMs = 0;
    this.endTimeMs = null;
    this.status = 'idle'; // 'idle' | 'running' | 'paused' | 'done'
    this._intervalId = null;
  }

  getSnapshot() {
    const remainingSec = Math.ceil(this.remainingMs / 1000);
    const progress = this.totalSec > 0 ? Math.max(0, Math.min(1, this.remainingMs / (this.totalSec * 1000))) : 0;
    return {
      status: this.status,
      totalSec: this.totalSec,
      remainingSec,
      progress
    };
  }

  start(seconds = 90) {
    const safe = Math.max(5, Math.min(600, Math.round(Number(seconds) || 90)));
    this._clearTick();
    this.totalSec = safe;
    this.remainingMs = safe * 1000;
    this.endTimeMs = Date.now() + this.remainingMs;
    this.status = 'running';
    this._emit();
    this._startLoop();
  }

  pause() {
    if (this.status !== 'running') return;
    this.remainingMs = Math.max(0, this.endTimeMs - Date.now());
    this.endTimeMs = null;
    this.status = 'paused';
    this._clearTick();
    this._emit();
  }

  resume() {
    if (this.status !== 'paused' || this.remainingMs <= 0) return;
    this.endTimeMs = Date.now() + this.remainingMs;
    this.status = 'running';
    this._emit();
    this._startLoop();
  }

  adjust(deltaSec) {
    const deltaMs = (Number(deltaSec) || 0) * 1000;
    if (this.status === 'running') {
      this.remainingMs = Math.max(1000, this.endTimeMs - Date.now() + deltaMs);
      this.totalSec = Math.max(this.totalSec, Math.ceil(this.remainingMs / 1000));
      this.endTimeMs = Date.now() + this.remainingMs;
      this._emit();
    } else if (this.status === 'paused') {
      this.remainingMs = Math.max(1000, this.remainingMs + deltaMs);
      this.totalSec = Math.max(this.totalSec, Math.ceil(this.remainingMs / 1000));
      this._emit();
    } else {
      const next = Math.max(15, Math.min(300, this.totalSec + (Number(deltaSec) || 0)));
      this.totalSec = next;
      this._emit();
    }
  }

  skip() {
    this._clearTick();
    this.remainingMs = 0;
    this.endTimeMs = null;
    this.status = 'idle';
    this._emit();
  }

  destroy() {
    this._clearTick();
  }

  _startLoop() {
    this._clearTick();
    this._intervalId = setInterval(() => {
      if (this.status !== 'running' || !this.endTimeMs) return;
      this.remainingMs = Math.max(0, this.endTimeMs - Date.now());
      if (this.remainingMs <= 0) {
        this._clearTick();
        this.status = 'done';
        this.endTimeMs = null;
        this._emit();
        if (this.isSoundEnabled()) {
          playCompletionChime();
        }
        this.onComplete();
      } else {
        this._emit();
      }
    }, 200);
  }

  _clearTick() {
    if (this._intervalId) {
      clearInterval(this._intervalId);
      this._intervalId = null;
    }
  }

  _emit() {
    this.onTick(this.getSnapshot());
  }
}

export function playCompletionChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [587.33, 880]; // D5 -> A5 warm studio chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.36);
    });
    setTimeout(() => ctx.close().catch(() => {}), 900);
  } catch {
    // Audio playback may be unavailable in restricted contexts
  }
}
