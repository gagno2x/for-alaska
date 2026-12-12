/**
 * All sound is synthesised with the Web Audio API — no audio files to load.
 */
class SoundEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private musicGain: GainNode | null = null
  private musicTimer: number | null = null
  sfxOn = true
  musicOn = false

  private ensure() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return null
      this.ctx = new Ctx()
      this.master = this.ctx.createGain()
      this.master.gain.value = 0.5
      this.master.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
    return this.ctx
  }

  private tone(freq: number, dur: number, { type = 'sine' as OscillatorType, vol = 0.12, delay = 0, glide = 0 } = {}) {
    const ctx = this.ensure()
    if (!ctx || !this.master) return
    const t = ctx.currentTime + delay
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, t)
    if (glide) o.frequency.exponentialRampToValueAtTime(freq * glide, t + dur)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g).connect(this.master)
    o.start(t)
    o.stop(t + dur + 0.05)
  }

  unlock() {
    this.ensure()
  }

  blip() {
    if (!this.sfxOn) return
    this.tone(880 + Math.random() * 220, 0.05, { type: 'triangle', vol: 0.025 })
  }

  click() {
    if (!this.sfxOn) return
    this.tone(660, 0.12, { type: 'triangle', vol: 0.08, glide: 1.5 })
    this.tone(990, 0.18, { vol: 0.05, delay: 0.05 })
  }

  chime() {
    if (!this.sfxOn) return
    ;[784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.6, { vol: 0.06, delay: i * 0.08 }))
  }

  hug() {
    if (!this.sfxOn) return
    ;[392, 494, 587].forEach((f, i) => this.tone(f, 1.2, { vol: 0.05, delay: i * 0.03 }))
  }

  poke() {
    if (!this.sfxOn) return
    this.tone(520, 0.14, { type: 'square', vol: 0.03, glide: 1.8 })
  }

  finale() {
    if (!this.sfxOn) return
    ;[523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 2.2, { vol: 0.05, delay: i * 0.18 }))
  }

  setMusic(on: boolean) {
    this.musicOn = on
    if (on) this.startMusic()
    else this.stopMusic()
  }

  private startMusic() {
    const ctx = this.ensure()
    if (!ctx || !this.master || this.musicTimer !== null) return
    this.musicGain = ctx.createGain()
    this.musicGain.gain.setValueAtTime(0, ctx.currentTime)
    this.musicGain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 3)
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 1400
    const delay = ctx.createDelay()
    delay.delayTime.value = 0.42
    const fb = ctx.createGain()
    fb.gain.value = 0.35
    delay.connect(fb).connect(delay)
    this.musicGain.connect(filter)
    filter.connect(this.master)
    filter.connect(delay)
    delay.connect(this.master)

    // gentle Dmaj9 → Bm9 → Gmaj7 → A6 progression
    const chords = [
      [146.8, 220, 277.2, 329.6, 440],
      [123.5, 185, 220, 277.2, 370],
      [98, 196, 246.9, 293.7, 370],
      [110, 220, 277.2, 329.6, 370],
    ]
    let step = 0
    const play = () => {
      if (!this.ctx || !this.musicGain) return
      const t = this.ctx.currentTime
      chords[step % chords.length].forEach((f, i) => {
        const o = this.ctx!.createOscillator()
        const g = this.ctx!.createGain()
        o.type = i === 0 ? 'sine' : 'triangle'
        o.frequency.value = f
        o.detune.value = (Math.random() - 0.5) * 8
        g.gain.setValueAtTime(0, t)
        g.gain.linearRampToValueAtTime(i === 0 ? 0.09 : 0.035, t + 1.6)
        g.gain.linearRampToValueAtTime(0, t + 6.2)
        o.connect(g).connect(this.musicGain!)
        o.start(t)
        o.stop(t + 6.4)
      })
      // sparkling arpeggio
      const top = chords[step % chords.length]
      for (let k = 0; k < 4; k++) {
        const o = this.ctx.createOscillator()
        const g = this.ctx.createGain()
        o.frequency.value = top[1 + ((k * 2) % 4)] * 2
        const st = t + 0.6 + k * 1.2
        g.gain.setValueAtTime(0, st)
        g.gain.linearRampToValueAtTime(0.018, st + 0.02)
        g.gain.exponentialRampToValueAtTime(0.0001, st + 1.4)
        o.connect(g).connect(this.musicGain)
        o.start(st)
        o.stop(st + 1.5)
      }
      step++
    }
    play()
    this.musicTimer = window.setInterval(play, 5600)
  }

  private stopMusic() {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer)
    this.musicTimer = null
    if (this.ctx && this.musicGain) {
      const g = this.musicGain
      g.gain.cancelScheduledValues(this.ctx.currentTime)
      g.gain.setValueAtTime(g.gain.value, this.ctx.currentTime)
      g.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1.2)
      window.setTimeout(() => g.disconnect(), 1400)
    }
    this.musicGain = null
  }
}

export const sound = new SoundEngine()
