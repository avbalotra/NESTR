/**
 * TrueNest Acoustic Sound Engine
 * Synthesizes ultra-responsive, organic micro-acoustics via the browser Web Audio API.
 * Zero external MP3 assets, zero network latency, zero bundle bloat.
 * Styled with restraint: soft low-pass filtering and exponential envelopes prevent harshness.
 */

const SOUND_STORAGE_KEY = 'nestr_sound_enabled';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled: boolean = true;
  private unlocked: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(SOUND_STORAGE_KEY);
      this.soundEnabled = stored !== null ? stored === 'true' : true;

      // Safe autoplay unlock on first user gesture
      const unlockAudio = () => {
        if (this.unlocked) return;
        const ctx = this.getContext();
        if (ctx && ctx.state === 'suspended') {
          ctx.resume().then(() => {
            this.unlocked = true;
          }).catch(() => {});
        } else {
          this.unlocked = true;
        }
        window.removeEventListener('pointerdown', unlockAudio);
        window.removeEventListener('keydown', unlockAudio);
      };

      window.addEventListener('pointerdown', unlockAudio, { passive: true, once: true });
      window.addEventListener('keydown', unlockAudio, { passive: true, once: true });
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.soundEnabled;
  }

  public setEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
      window.dispatchEvent(
        new CustomEvent('truenest:sound-toggle', { detail: { enabled } })
      );
    }
  }

  public toggle(): boolean {
    const next = !this.soundEnabled;
    this.setEnabled(next);
    return next;
  }

  /**
   * playTap:
   * 35ms ultra-soft wooden/glass tick (~650Hz with rapid exponential decay).
   * Used for segmented toggles (Flatmates / Homes), filter pills, and stepper buttons.
   */
  public playTap(): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const duration = 0.035; // 35ms

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.exponentialRampToValueAtTime(0.045, now + 0.003);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      // Low-pass filter for rounded acoustic wood tap
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(400, now + duration);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(650, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + duration);

      osc.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch {
      // Audio error silently caught
    }
  }

  /**
   * playBookmark:
   * 85ms warm marimba pluck.
   * If saved=true: Rising two-note fifth (F4: 349.23Hz -> C5: 523.25Hz).
   * If saved=false: Soft descending single tone (C5: 523.25Hz -> G4: 392.00Hz).
   */
  public playBookmark(saved: boolean = true): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = saved
        ? [
            { freq: 349.23, time: 0, dur: 0.075 },      // F4
            { freq: 523.25, time: 0.035, dur: 0.085 },  // C5
          ]
        : [
            { freq: 523.25, time: 0, dur: 0.070 },      // C5
            { freq: 392.00, time: 0.030, dur: 0.080 },  // G4
          ];

      notes.forEach(({ freq, time, dur }) => {
        const start = now + time;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.065, start + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2200, start);

        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + dur + 0.01);
      });
    } catch {
      // Audio error silently caught
    }
  }

  /**
   * playMatchChime:
   * 240ms lush, calm major-9th bell shimmer (F4: 349.23Hz, A4: 440Hz, C5: 523.25Hz, G5: 783.99Hz).
   * Triggered when a mutual connection occurs or Squad Up invite is confirmed.
   */
  public playMatchChime(): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const chord = [
        { freq: 349.23, time: 0.000, dur: 0.22 }, // F4
        { freq: 440.00, time: 0.035, dur: 0.23 }, // A4
        { freq: 523.25, time: 0.070, dur: 0.24 }, // C5
        { freq: 783.99, time: 0.105, dur: 0.26 }, // G5 (Major 9th shimmer)
      ];

      chord.forEach(({ freq, time, dur }) => {
        const start = now + time;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.075, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2600, start);

        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + dur + 0.02);
      });
    } catch {
      // Audio error silently caught
    }
  }

  /**
   * playMessageSent:
   * Crisp, airy 50ms upward pop (460Hz -> 720Hz sine, 0.065 peak volume).
   */
  public playMessageSent(): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const duration = 0.05; // 50ms

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.065, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(460, now);
      osc.frequency.exponentialRampToValueAtTime(720, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch {
      // Audio error silently caught
    }
  }

  /**
   * playMessageReceived:
   * Soft 90ms two-tone marimba chime (C5: 523.25Hz -> E5: 659.25Hz).
   */
  public playMessageReceived(): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [
        { freq: 523.25, time: 0, dur: 0.12 },
        { freq: 659.25, time: 0.045, dur: 0.15 },
      ];

      notes.forEach(({ freq, time, dur }) => {
        const start = now + time;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.08, start + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2400, start);

        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + dur + 0.01);
      });
    } catch {
      // Audio error silently caught
    }
  }

  /**
   * playSuccess:
   * Clean ascending triad (C5: 523.25Hz -> E5: 659.25Hz -> G5: 783.99Hz -> C6: 1046.5Hz).
   * For completing verification, submitting viewing requests, or listing a room.
   */
  public playSuccess(): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [
        { freq: 523.25, time: 0.000, dur: 0.14 },
        { freq: 659.25, time: 0.045, dur: 0.15 },
        { freq: 783.99, time: 0.090, dur: 0.16 },
        { freq: 1046.5, time: 0.135, dur: 0.22 },
      ];

      notes.forEach(({ freq, time, dur }) => {
        const start = now + time;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.075, start + 0.010);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2800, start);

        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + dur + 0.02);
      });
    } catch {
      // Audio error silently caught
    }
  }
}

export const soundEngine = new SoundEngine();

export const playTap = () => soundEngine.playTap();
export const playBookmark = (saved: boolean = true) => soundEngine.playBookmark(saved);
export const playMatchChime = () => soundEngine.playMatchChime();
export const playNotificationChime = () => soundEngine.playMatchChime();
export const playMessageSent = () => soundEngine.playMessageSent();
export const playMessageReceived = () => soundEngine.playMessageReceived();
export const playSuccess = () => soundEngine.playSuccess();
export const isSoundEnabled = () => soundEngine.isEnabled();
export const setSoundEnabled = (enabled: boolean) => soundEngine.setEnabled(enabled);
export const toggleSound = () => soundEngine.toggle();
