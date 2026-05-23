/**
 * SoundToggle.js — Sound control with canvas waveform visualization
 * Ambient drone + real-time audio analyzer waveform in the header.
 */

export default class SoundToggle {
  constructor() {
    this.button = document.getElementById('sound-toggle');
    this.canvas = document.getElementById('sound-wave');
    if (!this.button || !this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.isPlaying = false;
    this.audioCtx = null;
    this.analyser = null;
    this.oscillator = null;
    this.gainNode = null;

    // Draw idle waveform
    this._drawIdle();

    this.button.addEventListener('click', () => this._toggle());
  }

  _toggle() {
    this.isPlaying ? this._stop() : this._start();
  }

  _start() {
    // Create audio context on user gesture
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    // Ambient drone
    this.oscillator = this.audioCtx.createOscillator();
    this.oscillator.type = 'sine';
    this.oscillator.frequency.value = 85;

    // Second oscillator for richness
    this.oscillator2 = this.audioCtx.createOscillator();
    this.oscillator2.type = 'sine';
    this.oscillator2.frequency.value = 127.5;

    // Gain control
    this.gainNode = this.audioCtx.createGain();
    this.gainNode.gain.value = 0;

    // Analyzer
    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = 64;

    // Connect
    this.oscillator.connect(this.gainNode);
    this.oscillator2.connect(this.gainNode);
    this.gainNode.connect(this.analyser);
    this.analyser.connect(this.audioCtx.destination);

    this.oscillator.start();
    this.oscillator2.start();

    // Fade in
    this.gainNode.gain.linearRampToValueAtTime(0.03, this.audioCtx.currentTime + 1);

    this.isPlaying = true;
    this.button.classList.add('active');
    this._animateWave();
  }

  _stop() {
    if (this.gainNode) {
      this.gainNode.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 0.5);
      setTimeout(() => {
        if (this.oscillator) { this.oscillator.stop(); this.oscillator = null; }
        if (this.oscillator2) { this.oscillator2.stop(); this.oscillator2 = null; }
      }, 600);
    }
    this.isPlaying = false;
    this.button.classList.remove('active');
    this._drawIdle();
  }

  _animateWave() {
    if (!this.isPlaying) return;

    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteTimeDomainData(dataArray);

    const w = this.canvas.width;
    const h = this.canvas.height;
    this.ctx.clearRect(0, 0, w, h);

    this.ctx.lineWidth = 1.5;
    this.ctx.strokeStyle = '#8745c8';
    this.ctx.beginPath();

    const sliceWidth = w / bufferLength;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
      const v = dataArray[i] / 128.0;
      const y = (v * h) / 2;
      if (i === 0) {
        this.ctx.moveTo(x, y);
      } else {
        this.ctx.lineTo(x, y);
      }
      x += sliceWidth;
    }

    this.ctx.stroke();
    requestAnimationFrame(() => this._animateWave());
  }

  _drawIdle() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    this.ctx.clearRect(0, 0, w, h);

    // Draw flat line
    this.ctx.lineWidth = 1;
    this.ctx.strokeStyle = '#9a9aa0';
    this.ctx.beginPath();

    const bars = 5;
    const gap = w / (bars + 1);
    for (let i = 1; i <= bars; i++) {
      const x = gap * i;
      const barH = 3 + Math.sin(i * 1.2) * 3;
      this.ctx.moveTo(x, h / 2 - barH);
      this.ctx.lineTo(x, h / 2 + barH);
    }
    this.ctx.stroke();
  }
}
