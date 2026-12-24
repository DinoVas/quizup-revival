class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.09,
    delay = 0,
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playMatchFound(): void {
    this.tone(440, 0.14, 'triangle', 0.09, 0);
    this.tone(554.37, 0.14, 'triangle', 0.09, 0.09);
    this.tone(659.25, 0.24, 'triangle', 0.1, 0.18);
  }

  public playCorrect(streak = 1): void {
    const lift = Math.min(6, Math.max(0, streak - 1)) * 28;
    this.tone(523.25 + lift, 0.12, 'triangle', 0.1, 0);
    this.tone(783.99 + lift, 0.22, 'triangle', 0.11, 0.08);
  }

  public playWrong(): void {
    this.tone(210, 0.18, 'sawtooth', 0.06, 0);
    this.tone(165, 0.24, 'sawtooth', 0.06, 0.11);
  }

  public playTick(urgent = false): void {
    this.tone(urgent ? 880 : 620, 0.055, 'sine', urgent ? 0.07 : 0.035, 0);
  }

  public playBonusIntro(): void {
    this.tone(392, 0.12, 'triangle', 0.09, 0);
    this.tone(523.25, 0.12, 'triangle', 0.09, 0.09);
    this.tone(659.25, 0.12, 'triangle', 0.1, 0.18);
    this.tone(783.99, 0.3, 'triangle', 0.12, 0.27);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, idx === notes.length - 1 ? 0.38 : 0.14, 'triangle', 0.1, idx * 0.09);
    });
  }

  public playLevelUp(): void {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, idx) => {
      this.tone(n, 0.22, 'sine', 0.09, idx * 0.08);
    });
  }
}

export const soundEngine = new SoundEngine();
