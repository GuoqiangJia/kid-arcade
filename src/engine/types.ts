// 射击引擎用到的类型 —— 与具体科目无关。
// 引擎只关心"卡片长什么样、往哪掉"，答对答错由各个游戏自己判断。

export type RoundStatus = 'answering' | 'hit' | 'landed' | 'win'
export type AimMode = 'auto' | 'manual'

/** 一张往下掉的卡片。所有科目共用这一种形状。 */
export interface QuizCard {
  id: string // 本局内唯一
  label: string // 卡片主文本：单词 / 数字 / 汉字
  sub?: string // 卡片副文本：中文释义 / 单位
  emoji?: string // 用 emoji 代替图片，零素材成本
  prompt?: string // 面板上的题面（口算题用）
  pinyin?: string // 拼音（汉字题用）
  say: string // 命中后朗读的内容
  answer: string // 判等用的 key（通常等于 label）
}

/** 每回合 1 张正确卡 + N 张干扰卡。 */
export interface GameSpec {
  deck: QuizCard[] // 已洗好的本局卡组；每回合取一张作为正确答案
  distractors: number
  fallSpeed: number // 基础掉落速度 px/秒
  cardW: number
  cardH: number
  speechLang?: 'en' | 'zh' // 朗读语言
}

export interface Target {
  id: number
  card: QuizCard
  isAnswer: boolean
  x: number
  rx: number
  y: number
  speed: number
  wobble: number
  state: 'falling' | 'hit' | 'gone'
  revealed: boolean
}

export interface Bullet {
  id: number
  x: number
  y: number
  targetId: number
  dead: boolean
}

export interface Boom {
  id: number
  x: number
  y: number
  points: number
  born: number
}

export interface HudState {
  score: number
  combo: number
  bestCombo: number
  stars: number
  level: number
  misses: number
}
