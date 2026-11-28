// 口算题 —— 每题自带题面（prompt），卡片上只显示答案数字。
// 出题保证同一局内答案互不重复，这样干扰卡不会跟正确卡撞脸。
import type { QuizCard } from '../engine/types'

export type LevelId = 'add20' | 'add100' | 'times'

export interface Level {
  id: LevelId
  label: string
  emoji: string
  desc: string
}

export const LEVELS: Level[] = [
  { id: 'add20', label: '20 以内', emoji: '🌱', desc: '20 以内加减法' },
  { id: 'add100', label: '100 以内', emoji: '🌿', desc: '100 以内加减法' },
  { id: 'times', label: '乘法口诀', emoji: '🌳', desc: '2~9 的口诀' },
]

const rnd = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1))

interface Q {
  prompt: string
  answer: number
  say: string
}

function makeAdd20(): Q {
  if (Math.random() < 0.5) {
    const a = rnd(1, 12)
    const b = rnd(1, 20 - a)
    return { prompt: `${a} + ${b} = ?`, answer: a + b, say: `${a} 加 ${b} 等于 ${a + b}` }
  }
  const a = rnd(3, 20)
  const b = rnd(1, a - 1)
  return { prompt: `${a} − ${b} = ?`, answer: a - b, say: `${a} 减 ${b} 等于 ${a - b}` }
}

function makeAdd100(): Q {
  if (Math.random() < 0.5) {
    const a = rnd(11, 79)
    const b = rnd(11, 100 - a)
    return { prompt: `${a} + ${b} = ?`, answer: a + b, say: `${a} 加 ${b} 等于 ${a + b}` }
  }
  const a = rnd(30, 100)
  const b = rnd(11, a - 10)
  return { prompt: `${a} − ${b} = ?`, answer: a - b, say: `${a} 减 ${b} 等于 ${a - b}` }
}

function makeTimes(): Q {
  const a = rnd(2, 9)
  const b = rnd(2, 9)
  return { prompt: `${a} × ${b} = ?`, answer: a * b, say: `${a} 乘 ${b} 等于 ${a * b}` }
}

const MAKERS: Record<LevelId, () => Q> = {
  add20: makeAdd20,
  add100: makeAdd100,
  times: makeTimes,
}

/** 生成 n 道答案互不相同的题。 */
export function makeQuestions(level: LevelId, n = 12): Q[] {
  const make = MAKERS[level] ?? makeAdd20
  const out: Q[] = []
  const used = new Set<number>()
  let guard = 0
  while (out.length < n && guard < n * 60) {
    guard += 1
    const q = make()
    if (used.has(q.answer)) continue
    used.add(q.answer)
    out.push(q)
  }
  return out
}

export function mathDeck(level: LevelId, n = 12): QuizCard[] {
  return makeQuestions(level, n).map((q, i) => ({
    id: `q${i}`,
    label: String(q.answer),
    sub: '',
    prompt: q.prompt,
    say: q.say,
    answer: String(q.answer),
  }))
}
