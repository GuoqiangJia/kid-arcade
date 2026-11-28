// 一局游戏的包装：洗牌、接引擎、接渲染。
// 所有科目共用这一个组件，差异全部由 ui（卡片长相 + 面板）决定。
import { useCallback, useMemo, useState } from 'react'
import type { QuizCard } from '../engine/types'
import { useShooter } from '../engine/useShooter'
import { Playfield } from '../engine/Playfield'
import { shuffle } from '../lib/shuffle'
import { speak } from '../lib/speech'
import { useSettings } from '../lib/settings'
import type { GameUi, PanelCtx } from './types'

interface Props {
  title: string
  emoji: string
  deck: QuizCard[]
  ui: GameUi
  onBack: () => void
}

export function ShooterPage({ title, emoji, deck, ui, onBack }: Props) {
  const { soundOn } = useSettings()
  const [runId, setRunId] = useState(0)

  const shuffled = useMemo(() => {
    void runId // "再玩一次"的信号：变化就重新洗牌
    return shuffle(deck)
  }, [deck, runId])

  const engine = useShooter({
    deck: shuffled,
    distractors: ui.distractors,
    fallSpeed: ui.fallSpeed,
    cardW: ui.cardW,
    cardH: ui.cardH,
    speechLang: ui.speechLang,
  })

  const speakNow = useCallback(() => {
    speak(engine.roundCard.say, { force: true, lang: ui.speechLang })
  }, [engine.roundCard, ui.speechLang])

  const ctx: PanelCtx = {
    roundCard: engine.roundCard,
    status: engine.status,
    wrongFlash: engine.wrongFlash,
    soundOn,
    answerCorrect: engine.answerCorrect,
    answerWrong: engine.answerWrong,
    speakNow,
  }

  return (
    <Playfield
      engine={engine}
      ui={ui}
      ctx={ctx}
      title={title}
      emoji={emoji}
      onBack={onBack}
      onPlayAgain={() => setRunId((n) => n + 1)}
    />
  )
}
