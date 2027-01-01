import { AudioMood } from '../types';

export type SfxName =
  | 'click'
  | 'wax-break'
  | 'envelope-open'
  | 'boing'
  | 'shatter'
  | 'magic'
  | 'heart-collect'
  | 'unlock'
  | 'cookie-crack'
  | 'footstep'
  | 'sparkle'
  | 'celebrate'
  | 'rocket'
  | 'glitch'
  | 'ice-break';

const MOOD_SCALES: Record<Exclude<AudioMood, 'silent'>, number[]> = {
  mystery: [220, 261.63, 293.66, 329.63, 392.0], // A minor pentatonic
  playful: [261.63, 329.63, 392.0, 440.0, 523.25], // C major bright
  magical: [293.66, 369.99, 440.0, 554.37, 587.33], // D lydian/maj sparkle
  romantic: [246.94, 311.13, 369.99, 493.88, 554.37], // warm B/E feel
  celebration: [329.63, 415.3, 493.88, 659.25, 739.99],
  bouquet: [261.63, 311.13, 392.0, 466.16, 523.25], // dreamy nocturne
};

const MOOD_INTERVAL: Record<Exclude<AudioMood, 'silent'>, number> = {
  mystery: 1400,
  playful: 620,
  magical: 820,
  romantic: 1200,
  celebration: 440,
  bouquet: 1550,
};

class RomanticAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private currentMood: AudioMood = 'silent';
  private muted = false;
  private volume = 0.42;
  private unlocked = false;
  private stepIdx = 0;
  private customAudio: HTMLAudioElement | null = null;

  public unlock() {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
      this.unlocked = true;
      if (this.currentMood !== 'silent') {
        this.startMoodLoop(this.currentMood);
      }
    } catch {
      // Audio unavailable in headless / restricted environment
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.12);
    }
    if (this.customAudio) {
      this.customAudio.muted = muted;
    }
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.1);
    }
    if (this.customAudio) {
      this.customAudio.volume = this.volume;
    }
  }

  public setCustomMusic(url?: string) {
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
    if (url && url.trim()) {
      const audio = new Audio(url);
      audio.loop = true;
      audio.volume = this.volume;
      audio.muted = this.muted;
      this.customAudio = audio;
      if (this.unlocked) {
        audio.play().catch(() => {});
      }
    }
  }

  public setMood(mood: AudioMood) {
    if (mood === this.currentMood) return;
    this.currentMood = mood;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (mood === 'silent' || !this.unlocked || this.customAudio) return;
    this.startMoodLoop(mood);
  }

  private startMoodLoop(mood: Exclude<AudioMood, 'silent'>) {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    const scale = MOOD_SCALES[mood];
    const interval = MOOD_INTERVAL[mood];
    const playNote = () => {
      if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const freq = scale[(this.stepIdx * 2 + (this.stepIdx % 3)) % scale.length];
      this.stepIdx++;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = mood === 'mystery' || mood === 'bouquet' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const peak = mood === 'bouquet' || mood === 'romantic' ? 0.065 : 0.05;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(1.1, interval / 600));

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + Math.max(1.2, interval / 550));

      // Gentle harmony shimmer on every 3rd beat
      if (this.stepIdx % 3 === 0) {
        const osc2 = this.ctx.createOscillator();
        const g2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(freq * 1.5, now + 0.08);
        g2.gain.setValueAtTime(0.0001, now + 0.08);
        g2.gain.linearRampToValueAtTime(0.025, now + 0.25);
        g2.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
        osc2.connect(g2);
        g2.connect(this.masterGain);
        osc2.start(now + 0.08);
        osc2.stop(now + 2.3);
      }
    };
    playNote();
    this.musicTimer = window.setInterval(playNote, interval);
  }

  public playSfx(name: SfxName) {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const tone = (
      freqStart: number,
      freqEnd: number,
      dur: number,
      type: OscillatorType = 'sine',
      gainPeak = 0.14,
      delay = 0
    ) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + delay + dur);
      g.gain.setValueAtTime(0.0001, now + delay);
      g.gain.linearRampToValueAtTime(gainPeak, now + delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.04);
    };

    switch (name) {
      case 'click':
        tone(560, 740, 0.09, 'sine', 0.09);
        break;
      case 'wax-break':
        tone(340, 120, 0.16, 'triangle', 0.18);
        tone(820, 420, 0.12, 'sine', 0.08, 0.04);
        break;
      case 'envelope-open':
        tone(330, 523, 0.25, 'sine', 0.1);
        tone(440, 659, 0.3, 'triangle', 0.08, 0.08);
        break;
      case 'boing':
        tone(220, 520, 0.14, 'sine', 0.14);
        tone(520, 320, 0.16, 'sine', 0.1, 0.11);
        break;
      case 'shatter':
      case 'ice-break':
        [1200, 1650, 980, 1420, 2100].forEach((f, i) => {
          tone(f, f * 0.45, 0.16, 'triangle', 0.08, i * 0.025);
        });
        break;
      case 'magic':
      case 'sparkle':
        [523, 659, 784, 1046].forEach((f, i) => {
          tone(f, f * 1.12, 0.24, 'sine', 0.075, i * 0.055);
        });
        break;
      case 'heart-collect':
        tone(523, 784, 0.18, 'triangle', 0.13);
        tone(784, 1046, 0.26, 'sine', 0.12, 0.09);
        break;
      case 'unlock':
        tone(440, 554, 0.18, 'triangle', 0.13);
        tone(554, 659, 0.2, 'triangle', 0.13, 0.1);
        tone(659, 880, 0.35, 'sine', 0.14, 0.2);
        break;
      case 'cookie-crack':
        tone(480, 180, 0.08, 'square', 0.07);
        tone(680, 240, 0.07, 'triangle', 0.07, 0.04);
        break;
      case 'footstep':
        tone(180, 110, 0.06, 'sine', 0.06);
        break;
      case 'rocket':
        tone(160, 880, 0.55, 'sawtooth', 0.07);
        break;
      case 'glitch':
        tone(740, 190, 0.08, 'square', 0.07);
        tone(320, 860, 0.07, 'sawtooth', 0.06, 0.06);
        break;
      case 'celebrate':
        [523, 659, 784, 1046, 1318].forEach((f, i) => {
          tone(f, f * 1.02, 0.38, 'triangle', 0.12, i * 0.07);
        });
        break;
    }
  }

  public dispose() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.unlocked = false;
  }
}

export const audioEngine = new RomanticAudioEngine();
