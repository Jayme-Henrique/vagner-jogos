class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume: number = 0.08,
    delay: number = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(540, 0.055, 'triangle', 0.05, 0, 620);
  }

  public playStep() {
    this.playTone(320, 0.075, 'sine', 0.06, 0, 380);
  }

  public playTurn() {
    this.playTone(440, 0.065, 'triangle', 0.05, 0, 360);
  }

  public playJump() {
    this.playTone(280, 0.14, 'sine', 0.07, 0, 660);
  }

  public playChip() {
    this.playTone(587.33, 0.09, 'triangle', 0.08, 0);
    this.playTone(880, 0.16, 'triangle', 0.08, 0.065);
  }

  public playCrash() {
    this.playTone(190, 0.24, 'sawtooth', 0.07, 0, 75);
  }

  public playTeleport() {
    this.playTone(360, 0.14, 'sine', 0.07, 0, 920);
    this.playTone(720, 0.12, 'triangle', 0.05, 0.06, 480);
  }

  public playSwitch() {
    this.playTone(440, 0.08, 'triangle', 0.07, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.07, 0.05);
  }

  public playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.2, 'triangle', 0.08, i * 0.085);
    });
  }
}

export const sound = new SoundEngine();
