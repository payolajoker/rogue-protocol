export class AudioManager {
  constructor(assets) {
    this.assets  = assets;
    this.enabled = true;
    this._current = null;
    this._masterVol = 0.7;
    this._sfxVol    = 0.5;
    this._started   = false;
  }

  /** Must be called after a user gesture */
  unlock() {
    if (this._started) return;
    this._started = true;
    // Resume BGM blocked by autoplay policy
    if (this._current && this._current.paused) {
      this._current.play().catch(() => {});
    }
  }

  playBGM(key) {
    if (!this.enabled) return;
    const next = this.assets.sfx(key);
    if (!next || next === this._current) return;
    if (this._current) {
      this._fadeOut(this._current);
    }
    this._current = next;
    next.volume  = 0;
    next.currentTime = 0;
    next.play().catch(() => {});
    this._fadeTo(next, this._masterVol * 0.6, 1.5);
  }

  stopBGM() {
    if (this._current) {
      this._fadeOut(this._current);
      this._current = null;
    }
  }

  playSFX(key) {
    if (!this.enabled || !this._started) return;
    const src = this.assets.sfx(key);
    if (!src) return;
    try {
      const clone = src.cloneNode();
      clone.volume = this._sfxVol;
      clone.play().catch(() => {});
    } catch (_) {}
  }

  _fadeTo(audio, target, dur) {
    const start   = audio.volume;
    const delta   = target - start;
    const step    = 50;
    const steps   = (dur * 1000) / step;
    let   count   = 0;
    const id = setInterval(() => {
      count++;
      audio.volume = Math.max(0, Math.min(1, start + delta * (count / steps)));
      if (count >= steps) clearInterval(id);
    }, step);
  }

  _fadeOut(audio) {
    this._fadeTo(audio, 0, 0.8);
    setTimeout(() => { try { audio.pause(); audio.currentTime = 0; } catch (_) {} }, 900);
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled && this._current) {
      try { this._current.pause(); } catch (_) {}
    } else if (this.enabled && this._current) {
      this._current.play().catch(() => {});
    }
    return this.enabled;
  }
}
