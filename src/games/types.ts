// 一个"玩法"的接口。掉落 / 飞机 / 开炮 / 计分全部由引擎负责，
// 玩法只描述两件事：掉下来的卡片长什么样（Card），屏幕下方怎么作答（Panel）。
import type { FC, ReactNode } from 'react'
import type { QuizCard, RoundStatus } from '../engine/types'

export type PanelCtx = {
  roundCard: QuizCard
  status: RoundStatus
  wrongFlash: number // 每次答错 +1，可用作 key 触发抖动
  soundOn: boolean
  answerCorrect: () => void // 答对 → 飞机开炮
  answerWrong: () => void // 答错 → 抖一下，不开炮
  speakNow: () => void // 朗读当前题
}

export type CardCtx = {
  card: QuizCard
  isAnswer: boolean
  revealed: boolean
}

export interface GameUi {
  /** 一句话玩法说明，显示在面板上方 */
  prompt: string
  /** 点掉落的卡片本身就是作答（听音 / 认读类玩法） */
  tapCards: boolean
  distractors: number
  cardW: number
  cardH: number
  fallSpeed: number
  speechLang: 'en' | 'zh'
  Card: FC<CardCtx>
  Panel: FC<PanelCtx>
  /** 卡片放不下时的缩放（手机竖屏用） */
  compact?: boolean
}

export type { ReactNode }
