/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class AudioAnalyser {
  private context: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private micStream: MediaStream | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private fileSource: MediaElementAudioSourceNode | null = null;
  private dataArray: Uint8Array = new Uint8Array(0);
  private currentSourceType: 'mic' | 'file' | 'demo' = 'demo';
  private audioElement: HTMLAudioElement | null = null;

  // Smoothed output values for uniforms
  public bass: number = 0;
  public mid: number = 0;
  public treble: number = 0;
  public volume: number = 0;

  // Cumulative phase offsets that advance proportionally to frequency frequency levels.
  // This allows the flowing shader coordinates to speed up/down relative to the beat.
  public bassPhase: number = 0;
  public treblePhase: number = 0;

  constructor() {
    // Lazy initialisation occurs on user gesture (click/play)
  }

  private initContext() {
    if (!this.context) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      this.context = new AudioCtx();
      this.analyser = this.context.createAnalyser();
      this.analyser.fftSize = 256; // High responsiveness for responsive VJS
      this.analyser.smoothingTimeConstant = 0.8;
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    }
    if (this.context.state === 'suspended') {
      this.context.resume();
    }
  }

  public async useMicrophone(): Promise<boolean> {
    try {
      this.initContext();
      if (!this.context || !this.analyser) return false;

      this.disconnectAll();

      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        }
      });

      this.micSource = this.context.createMediaStreamSource(this.micStream);
      this.micSource.connect(this.analyser);
      this.currentSourceType = 'mic';
      return true;
    } catch (err) {
      console.warn('Microphone permission denied or unavailable:', err);
      this.currentSourceType = 'demo';
      return false;
    }
  }

  public useFile(audio: HTMLAudioElement) {
    this.initContext();
    if (!this.context || !this.analyser) return;

    this.disconnectAll();
    this.audioElement = audio;

    try {
      this.fileSource = this.context.createMediaElementSource(audio);
      this.fileSource.connect(this.analyser);
      this.analyser.connect(this.context.destination); // Route file to speakers!
      this.currentSourceType = 'file';
    } catch (e) {
      // Re-use source node if already attached
      console.log('File source registration refreshed', e);
      this.currentSourceType = 'file';
    }
  }

  public useDemo() {
    this.disconnectAll();
    this.currentSourceType = 'demo';
  }

  private disconnectAll() {
    // Stop mic stream
    if (this.micStream) {
      this.micStream.getTracks().forEach(track => track.stop());
      this.micStream = null;
    }
    // Disconnect mic source
    if (this.micSource) {
      this.micSource.disconnect();
      this.micSource = null;
    }
    // Note: Do not disconnect fileSource permanently from the audio element to avoid errors,
    // just make sure it's routed appropriately.
    if (this.audioElement) {
      try {
        this.audioElement.pause();
      } catch (e) {
        // Safe check
      }
    }
  }

  public update(time: number, sensitivity: number = 1.0) {
    if (this.currentSourceType === 'demo') {
      // Generate pristine organical wave motions to simulate modular bass & sparkle bursts
      // Simulated low-frequency bass drum loop
      const bassTrigger = Math.pow(Math.max(0, Math.sin(time * 2.8) * 0.5 + Math.cos(time * 0.9) * 0.5), 2.0);
      const simulatedBass = 0.2 + 0.6 * bassTrigger + Math.sin(time * 6.0) * 0.1;
      
      // Simulated mid frequencies (fluid swirling noise)
      const simulatedMid = 0.35 + 0.25 * Math.sin(time * 1.5) + 0.15 * Math.sin(time * 8.2);
      
      // Simulated high-frequency sparkling sweeps (clicks & ticks)
      const sparkleSweep = Math.pow(Math.max(0, Math.cos(time * 4.5 + Math.sin(time * 2.0)) * 0.7), 3.0);
      const simulatedTreble = 0.15 + 0.6 * sparkleSweep + Math.sin(time * 15.0) * 0.1;

      // Apply master sensitivity
      this.bass = Math.min(1.0, simulatedBass * sensitivity);
      this.mid = Math.min(1.0, simulatedMid * sensitivity);
      this.treble = Math.min(1.0, simulatedTreble * sensitivity);
      this.volume = (this.bass + this.mid + this.treble) / 3.0;
    } else {
      if (!this.analyser || !this.dataArray.length) {
        this.bass = 0.1;
        this.mid = 0.1;
        this.treble = 0.1;
        return;
      }

      this.analyser.getByteFrequencyData(this.dataArray);

      let bassSum = 0;
      let midSum = 0;
      let trebleSum = 0;

      const len = this.dataArray.length;
      // Classify frequency blocks
      // bass: indices 0 to ~12 (roughly 0 - 200Hz)
      // mid: indices 13 to ~70 (roughly 200 - 1500Hz)
      // treble: indices 71 to len (roughly 1500Hz+)
      const bassEnd = Math.floor(len * 0.1);
      const midEnd = Math.floor(len * 0.55);

      for (let i = 0; i < len; i++) {
        const val = this.dataArray[i] / 255.0; // scale to 0.-1.
        if (i < bassEnd) {
          bassSum += val;
        } else if (i < midEnd) {
          midSum += val;
        } else {
          trebleSum += val;
        }
      }

      const bassCount = bassEnd;
      const midCount = midEnd - bassEnd;
      const trebleCount = len - midEnd;

      const targetBass = Math.min(2.0, (bassSum / (bassCount || 1)) * sensitivity);
      const targetMid = Math.min(2.0, (midSum / (midCount || 1)) * sensitivity);
      const targetTreble = Math.min(2.0, (trebleSum / (trebleCount || 1)) * sensitivity);

      // Smooth toward the current audio energy. Sensitivity is applied to the raw
      // target only, so density can rise on peaks and decay when the signal drops.
      this.bass += (targetBass - this.bass) * (targetBass > this.bass ? 0.35 : 0.18);
      this.mid += (targetMid - this.mid) * (targetMid > this.mid ? 0.28 : 0.14);
      this.treble += (targetTreble - this.treble) * (targetTreble > this.treble ? 0.32 : 0.16);
      this.volume = (this.bass + this.mid + this.treble) / 3.0;
    }

    // Accumulate frequency-driven offsets for non-linear movement
    this.bassPhase += 0.01 * (1.0 + this.bass * 4.0);
    this.treblePhase += 0.02 * (1.0 + this.treble * 5.0);
  }

  public getRawWaveform(): Float32Array {
    if (!this.analyser || this.currentSourceType === 'demo') {
      // Empty buffer for loading or demo
      return new Float32Array(128);
    }
    const waveBuffer = new Float32Array(this.analyser.fftSize);
    this.analyser.getFloatTimeDomainData(waveBuffer);
    return waveBuffer;
  }

  public destroy() {
    this.disconnectAll();
    if (this.context) {
      this.context.close();
    }
  }
}
