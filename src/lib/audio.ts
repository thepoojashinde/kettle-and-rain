"use client";

type SoundCue = "lamp" | "window" | "page";

// Warm lo-fi chord voicings (Hz): Fmaj7 -> Em7 -> Dm7 -> Cmaj7
const LOFI_CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9-ish
  [164.81, 196.0, 246.94, 293.66, 392.0], // Em7
  [146.83, 220.0, 261.63, 329.63], // Dm9
  [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
];

export class RoomAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMuted = false;

  // Kettle nodes
  private kettleGain: GainNode | null = null;
  private kettleRunning = false;

  // Rain nodes
  private rainGain: GainNode | null = null;
  private rainRunning = false;
  private dropletTimer: number | null = null;

  // Vinyl nodes
  private vinylGain: GainNode | null = null;
  private crackleGain: GainNode | null = null;
  private vinylRunning = false;
  private chordTimer: number | null = null;
  private crackleTimer: number | null = null;
  private chordIndex = 0;

  // Cat purr nodes
  private purrGain: GainNode | null = null;
  private purrRunning = false;
  private purrStopTimer: number | null = null;

  // Cached noise buffers
  private brownBuffer: AudioBuffer | null = null;
  private pinkBuffer: AudioBuffer | null = null;

  public ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(
        this.isMuted ? 0 : 0.85,
        this.ctx.currentTime
      );
      this.masterGain.connect(this.ctx.destination);

      this.brownBuffer = this.createBrownNoiseBuffer(4);
      this.pinkBuffer = this.createPinkNoiseBuffer(4);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, now, 0.08);
  }

  public playCue(cue: SoundCue): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    if (cue === "lamp") {
      // Soft tactile brass pull-switch click
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.045);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.075, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.065);
      return;
    }

    if (cue === "window") {
      // Gentle muted wooden tap
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.07);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.065, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.1);
      return;
    }

    if (cue === "page" && this.pinkBuffer) {
      // Soft paper rustle
      const src = ctx.createBufferSource();
      src.buffer = this.pinkBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(2200, now + 0.12);
      filter.Q.value = 1.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now, Math.random() * 2, 0.18);
    }
  }

  public setKettle(active: boolean): void {
    if (active === this.kettleRunning) return;
    const ctx = active ? this.ensureContext() : this.ctx;
    if (!ctx || !this.masterGain) {
      this.kettleRunning = active;
      return;
    }

    if (active) {
      if (!this.kettleGain) {
        this.initKettleGraph(ctx);
      }
      this.kettleRunning = true;
      const now = ctx.currentTime;
      this.kettleGain?.gain.cancelScheduledValues(now);
      this.kettleGain?.gain.setTargetAtTime(0.24, now, 0.7);
    } else {
      this.kettleRunning = false;
      const now = ctx.currentTime;
      this.kettleGain?.gain.cancelScheduledValues(now);
      this.kettleGain?.gain.setTargetAtTime(0.0001, now, 0.45);
    }
  }

  public setRain(active: boolean): void {
    if (active === this.rainRunning) return;
    const ctx = active ? this.ensureContext() : this.ctx;
    if (!ctx || !this.masterGain) {
      this.rainRunning = active;
      return;
    }

    if (active) {
      if (!this.rainGain) {
        this.initRainGraph(ctx);
      }
      this.rainRunning = true;
      const now = ctx.currentTime;
      this.rainGain?.gain.cancelScheduledValues(now);
      this.rainGain?.gain.setTargetAtTime(0.14, now, 0.8);
      this.startDropletScheduler();
    } else {
      this.rainRunning = false;
      const now = ctx.currentTime;
      this.rainGain?.gain.cancelScheduledValues(now);
      this.rainGain?.gain.setTargetAtTime(0.0001, now, 0.55);
      if (this.dropletTimer !== null) {
        window.clearInterval(this.dropletTimer);
        this.dropletTimer = null;
      }
    }
  }

  public setVinyl(active: boolean): void {
    if (active === this.vinylRunning) return;
    const ctx = active ? this.ensureContext() : this.ctx;
    if (!ctx || !this.masterGain) {
      this.vinylRunning = active;
      return;
    }

    if (active) {
      if (!this.vinylGain) {
        this.initVinylGraph(ctx);
      }
      this.vinylRunning = true;
      const now = ctx.currentTime;
      this.vinylGain?.gain.cancelScheduledValues(now);
      this.vinylGain?.gain.setTargetAtTime(0.28, now, 0.45);
      this.crackleGain?.gain.cancelScheduledValues(now);
      this.crackleGain?.gain.setTargetAtTime(0.055, now, 0.5);

      this.playNextChord();
      this.startChordScheduler();
      this.startCrackleScheduler();
    } else {
      this.vinylRunning = false;
      const now = ctx.currentTime;
      this.vinylGain?.gain.cancelScheduledValues(now);
      this.vinylGain?.gain.setTargetAtTime(0.0001, now, 0.35);
      this.crackleGain?.gain.cancelScheduledValues(now);
      this.crackleGain?.gain.setTargetAtTime(0.0001, now, 0.3);

      if (this.chordTimer !== null) {
        window.clearInterval(this.chordTimer);
        this.chordTimer = null;
      }
      if (this.crackleTimer !== null) {
        window.clearTimeout(this.crackleTimer);
        this.crackleTimer = null;
      }
    }
  }

  private initKettleGraph(ctx: AudioContext): void {
    if (!this.masterGain || !this.brownBuffer || !this.pinkBuffer) return;

    const output = ctx.createGain();
    output.gain.setValueAtTime(0.0001, ctx.currentTime);
    output.connect(this.masterGain);

    // Warm simmering rumble (brown noise through gentle low bandpass)
    const simmerSrc = ctx.createBufferSource();
    simmerSrc.buffer = this.brownBuffer;
    simmerSrc.loop = true;

    const simmerFilter = ctx.createBiquadFilter();
    simmerFilter.type = "bandpass";
    simmerFilter.frequency.value = 340;
    simmerFilter.Q.value = 0.85;

    const simmerSubGain = ctx.createGain();
    simmerSubGain.gain.value = 0.65;

    // Gentle LFO breathing to evoke simmering bubbles
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 1.9;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.22;
    lfo.connect(lfoDepth);
    lfoDepth.connect(simmerSubGain.gain);
    lfo.start();

    simmerSrc.connect(simmerFilter);
    simmerFilter.connect(simmerSubGain);
    simmerSubGain.connect(output);
    simmerSrc.start();

    // Soft airy steam hiss (pink noise through high shelf / bandpass)
    const hissSrc = ctx.createBufferSource();
    hissSrc.buffer = this.pinkBuffer;
    hissSrc.loop = true;

    const hissFilter = ctx.createBiquadFilter();
    hissFilter.type = "bandpass";
    hissFilter.frequency.value = 2600;
    hissFilter.Q.value = 0.7;

    const hissGain = ctx.createGain();
    hissGain.gain.value = 0.12;

    hissSrc.connect(hissFilter);
    hissFilter.connect(hissGain);
    hissGain.connect(output);
    hissSrc.start();

    this.kettleGain = output;
  }

  private initRainGraph(ctx: AudioContext): void {
    if (!this.masterGain || !this.pinkBuffer) return;

    const output = ctx.createGain();
    output.gain.setValueAtTime(0.0001, ctx.currentTime);
    output.connect(this.masterGain);

    // Steady soft rain patter on window glass
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = this.pinkBuffer;
    rainSrc.loop = true;

    const lpFilter = ctx.createBiquadFilter();
    lpFilter.type = "lowpass";
    lpFilter.frequency.value = 1750;

    const hpFilter = ctx.createBiquadFilter();
    hpFilter.type = "highpass";
    hpFilter.frequency.value = 380;

    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.55;

    rainSrc.connect(lpFilter);
    lpFilter.connect(hpFilter);
    hpFilter.connect(bedGain);
    bedGain.connect(output);
    rainSrc.start();

    this.rainGain = output;
  }

  private startDropletScheduler(): void {
    if (this.dropletTimer !== null) return;
    this.dropletTimer = window.setInterval(() => {
      if (!this.rainRunning || !this.ctx || !this.rainGain) return;
      if (Math.random() > 0.55) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const baseFreq = 950 + Math.random() * 900;
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.045);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.025 + Math.random() * 0.02, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

      osc.connect(gain);
      gain.connect(this.rainGain);
      osc.start(now);
      osc.stop(now + 0.075);
    }, 340);
  }

  private initVinylGraph(ctx: AudioContext): void {
    if (!this.masterGain || !this.pinkBuffer) return;

    const output = ctx.createGain();
    output.gain.setValueAtTime(0.0001, ctx.currentTime);
    output.connect(this.masterGain);

    // Subtle warm low-pass master filter for the turntable
    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = "lowpass";
    warmthFilter.frequency.value = 1150;
    warmthFilter.Q.value = 0.6;
    warmthFilter.connect(output);

    // Constant gentle record surface noise
    const hissSrc = ctx.createBufferSource();
    hissSrc.buffer = this.pinkBuffer;
    hissSrc.loop = true;

    const hissFilter = ctx.createBiquadFilter();
    hissFilter.type = "bandpass";
    hissFilter.frequency.value = 2100;
    hissFilter.Q.value = 0.9;

    const hissGain = ctx.createGain();
    hissGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    hissGain.connect(this.masterGain);

    hissSrc.connect(hissFilter);
    hissFilter.connect(hissGain);
    hissSrc.start();

    const musicBus = ctx.createGain();
    musicBus.gain.setValueAtTime(0.0001, ctx.currentTime);
    musicBus.connect(warmthFilter);
    output.gain.setValueAtTime(1, ctx.currentTime);

    this.vinylGain = musicBus;
    this.crackleGain = hissGain;
  }

  private startChordScheduler(): void {
    if (this.chordTimer !== null) return;
    this.chordTimer = window.setInterval(() => {
      if (!this.vinylRunning) return;
      this.playNextChord();
    }, 3600);
  }

  private playNextChord(): void {
    if (!this.ctx || !this.vinylGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const chord = LOFI_CHORDS[this.chordIndex % LOFI_CHORDS.length];
    this.chordIndex += 1;

    // Gentle strummed onset for a cozy Rhodes / felt-key feel
    chord.forEach((freq, idx) => {
      const startTime = now + idx * 0.095;
      const duration = 3.5;

      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const noteGain = ctx.createGain();

      // Slight analog detune for warmth
      const detune = (Math.random() - 0.5) * 6;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);
      osc.detune.setValueAtTime(detune, startTime);

      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, startTime);
      overtone.detune.setValueAtTime(detune + 4, startTime);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.14, startTime);
      overtoneGain.gain.exponentialRampToValueAtTime(0.02, startTime + 1.4);

      const peak = idx === 0 ? 0.14 : 0.085;
      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(peak, startTime + 0.08);
      noteGain.gain.exponentialRampToValueAtTime(peak * 0.52, startTime + 0.9);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(noteGain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(noteGain);
      noteGain.connect(this.vinylGain!);

      osc.start(startTime);
      overtone.start(startTime);
      osc.stop(startTime + duration + 0.1);
      overtone.stop(startTime + duration + 0.1);
    });
  }

  private startCrackleScheduler(): void {
    if (this.crackleTimer !== null) return;
    const schedulePop = () => {
      if (!this.vinylRunning || !this.ctx || !this.masterGain) {
        this.crackleTimer = null;
        return;
      }

      const now = this.ctx.currentTime;
      const pop = this.ctx.createBufferSource();
      pop.buffer = this.pinkBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = 3200 + Math.random() * 1800;

      const gain = this.ctx.createGain();
      const vol = 0.022 + Math.random() * 0.038;
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);

      pop.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      pop.start(now, Math.random() * 2, 0.018);

      const nextDelay = 140 + Math.random() * 680;
      this.crackleTimer = window.setTimeout(schedulePop, nextDelay);
    };

    this.crackleTimer = window.setTimeout(schedulePop, 220);
  }

  private createBrownNoiseBuffer(seconds: number): AudioBuffer {
    const ctx = this.ctx!;
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.2;
    }
    return buffer;
  }

  private createPinkNoiseBuffer(seconds: number): AudioBuffer {
    const ctx = this.ctx!;
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  public triggerPurr(durationMs = 2800): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.brownBuffer) return;

    if (!this.purrGain) {
      const output = ctx.createGain();
      output.gain.setValueAtTime(0.0001, ctx.currentTime);
      output.connect(this.masterGain);

      // Soft low rhythmic rumble simulating a warm cozy cat purr
      const src = ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 185;
      filter.Q.value = 1.4;

      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = 26;
      const oscGain = ctx.createGain();
      oscGain.gain.value = 0.09;
      osc.connect(oscGain);
      oscGain.connect(output);

      const ampMod = ctx.createOscillator();
      ampMod.type = "sine";
      ampMod.frequency.value = 0.58; // slow inhale/exhale purr pulse
      const modDepth = ctx.createGain();
      modDepth.gain.value = 0.14;
      const carrierGain = ctx.createGain();
      carrierGain.gain.value = 0.34;
      ampMod.connect(modDepth);
      modDepth.connect(carrierGain.gain);

      src.connect(filter);
      filter.connect(carrierGain);
      carrierGain.connect(output);

      src.start();
      osc.start();
      ampMod.start();

      this.purrGain = output;
    }

    const now = ctx.currentTime;
    this.purrRunning = true;
    this.purrGain.gain.cancelScheduledValues(now);
    this.purrGain.gain.setTargetAtTime(0.28, now, 0.25);

    if (this.purrStopTimer !== null) {
      window.clearTimeout(this.purrStopTimer);
    }
    this.purrStopTimer = window.setTimeout(() => {
      this.purrRunning = false;
      if (this.ctx && this.purrGain) {
        const t = this.ctx.currentTime;
        this.purrGain.gain.cancelScheduledValues(t);
        this.purrGain.gain.setTargetAtTime(0.0001, t, 0.45);
      }
      this.purrStopTimer = null;
    }, durationMs);
  }

  public isPurring(): boolean {
    return this.purrRunning;
  }

  public playTimerChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.24;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const overGain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, start);

      overGain.gain.setValueAtTime(0.08, start);
      overGain.gain.exponentialRampToValueAtTime(0.001, start + 1.4);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.11 - idx * 0.015, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 3.2);

      osc.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + 3.3);
      overtone.stop(start + 3.3);
    });
  }

  public dispose(): void {
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.crackleTimer !== null) {
      window.clearTimeout(this.crackleTimer);
      this.crackleTimer = null;
    }
    if (this.dropletTimer !== null) {
      window.clearInterval(this.dropletTimer);
      this.dropletTimer = null;
    }
    if (this.purrStopTimer !== null) {
      window.clearTimeout(this.purrStopTimer);
      this.purrStopTimer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
