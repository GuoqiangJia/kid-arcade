// 浏览器自带 Web Speech API 的薄封装：零费用、零 API key、不联网。
// 只在本地设备上合成语音；不支持的环境自动静音，不影响游戏。

export type Lang = 'en' | 'zh'

let enabled = true
let cached: Partial<Record<Lang, SpeechSynthesisVoice | null>> = {}

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

function pickVoice(lang: Lang): SpeechSynthesisVoice | null {
  if (!supported) return null
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return null
  if (lang === 'zh') {
    return (
      voices.find((v) => /^zh[-_]CN/i.test(v.lang)) ??
      voices.find((v) => /^zh/i.test(v.lang)) ??
      null
    )
  }
  return (
    voices.find((v) => /^en[-_]US/i.test(v.lang)) ??
    voices.find((v) => /^en[-_]GB/i.test(v.lang)) ??
    voices.find((v) => /^en/i.test(v.lang)) ??
    null
  )
}

if (supported) {
  cached = { en: pickVoice('en'), zh: pickVoice('zh') }
  // 嗓音列表通常异步加载
  window.speechSynthesis.onvoiceschanged = () => {
    cached = { en: pickVoice('en'), zh: pickVoice('zh') }
  }
}

export function setSpeechEnabled(value: boolean): void {
  enabled = value
  if (!value && supported) window.speechSynthesis.cancel()
}

export function isSpeechSupported(): boolean {
  return supported
}

/**
 * 朗读一段文本。
 * @param opts.force 即使声音开关关着也读（"再听一遍"按钮用）
 * @param opts.lang  语言，默认英文
 */
export function speak(text: string, opts: { force?: boolean; lang?: Lang } = {}): void {
  if (!supported || !text) return
  if (!enabled && !opts.force) return
  const lang = opts.lang ?? 'en'

  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = lang === 'zh' ? 'zh-CN' : 'en-US'
  const voice = cached[lang]
  if (voice) utter.voice = voice
  utter.rate = lang === 'zh' ? 0.9 : 0.85 // 给小朋友放慢一点
  utter.pitch = 1.05
  window.speechSynthesis.speak(utter)
}
