// 用 Web Audio API 现场合成的小音效 —— 不需要任何音频文件。
// 用于开炮 / 爆炸 / 正确 / 错误 / 升级反馈。跟朗读共用同一个开关。

let enabled = true
let ctx: AudioContext | null = null

export function setSfxEnabled(value: boolean): void {
  enabled = value
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctor) return null
  if (!ctx) ctx = new Ctor()
  return ctx
}

/** 播放一串音符（频率 Hz，时长秒）。 */
function playNotes(notes: Array<[number, number]>, type: OscillatorType = 'sine'): void {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  if (audio.state === 'suspended') void audio.resume()

  let start = audio.currentTime
  for (const [freq, dur] of notes) {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = type
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur)
    osc.connect(gain).connect(audio.destination)
    osc.start(start)
    osc.stop(start + dur)
    start += dur
  }
}

/** 答对：欢快的上行琶音。 */
export function playSuccess(): void {
  playNotes([
    [523.25, 0.12], // C5
    [659.25, 0.12], // E5
    [783.99, 0.18], // G5
  ])
}

/** 答错：轻柔的低音"噗" —— 永远不刺耳。 */
export function playTryAgain(): void {
  playNotes([
    [330, 0.12],
    [247, 0.16],
  ])
}

/** 开炮："啾"的一声。 */
export function playShoot(): void {
  playNotes([[880, 0.05], [1320, 0.06]], 'triangle')
}

/** 命中爆炸：一小段低通滤过的噪声"轰"。 */
export function playBoom(): void {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  if (audio.state === 'suspended') void audio.resume()

  const t = audio.currentTime
  const len = Math.floor(audio.sampleRate * 0.3)
  const buffer = audio.createBuffer(1, len, audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / len)
  }
  const src = audio.createBufferSource()
  src.buffer = buffer
  const filter = audio.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 1100
  const gain = audio.createGain()
  gain.gain.setValueAtTime(0.35, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
  src.connect(filter).connect(gain).connect(audio.destination)
  src.start(t)
  src.stop(t + 0.3)
}

/** 单词落地：温柔的下行提示（不惩罚感）。 */
export function playLand(): void {
  playNotes([
    [300, 0.12],
    [200, 0.2],
  ])
}

/** 升级：更长的上行小号。 */
export function playLevelUp(): void {
  playNotes([
    [523.25, 0.1],
    [659.25, 0.1],
    [783.99, 0.1],
    [1046.5, 0.22],
  ], 'triangle')
}
