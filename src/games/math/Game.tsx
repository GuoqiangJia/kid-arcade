// 口算打靶 —— 上面出算式，天空掉数字，点掉正确答案。
import { useMemo, useState } from 'react'
import { LEVELS, mathDeck, type LevelId } from '../../content/math'
import { ShooterPage } from '../ShooterPage'
import { NumberCard } from '../cards'
import type { GameUi, PanelCtx } from '../types'

const MathPanel = ({ roundCard }: PanelCtx) => (
  <div className="ask">
    <span className="ask-main ask-formula">{roundCard.prompt}</span>
  </div>
)

export default function MathGame({ onExit }: { onExit: () => void }) {
  const [level, setLevel] = useState<LevelId>('add20')
  const [playing, setPlaying] = useState(false)
  const [runKey, setRunKey] = useState(0)

  const deck = useMemo(() => {
    void playing
    void runKey
    return mathDeck(level, 10)
  }, [level, playing, runKey])

  const ui: GameUi = useMemo(
    () => ({
      prompt: '算一算，点掉答案',
      tapCards: true,
      distractors: 2,
      cardW: 92,
      cardH: 84,
      fallSpeed: 46,
      speechLang: 'zh',
      Card: NumberCard,
      Panel: MathPanel,
    }),
    [],
  )

  if (playing) {
    return (
      <ShooterPage
        title="口算打靶"
        emoji="🔢"
        deck={deck}
        ui={ui}
        onBack={() => setPlaying(false)}
      />
    )
  }

  return (
    <div className="screen">
      <h1 className="pick-title">🔢 口算打靶</h1>
      <p className="pick-sub">选一个难度，10 道题</p>

      <div className="pick-grid">
        {LEVELS.map((l) => (
          <button
            key={l.id}
            className={'pick-card' + (level === l.id ? ' active' : '')}
            onClick={() => setLevel(l.id)}
          >
            <span className="pick-emoji">{l.emoji}</span>
            <span className="pick-name">{l.label}</span>
            <span className="pick-desc">{l.desc}</span>
          </button>
        ))}
      </div>

      <div className="btn-row">
        <button
          className="btn"
          onClick={() => {
            setRunKey((n) => n + 1)
            setPlaying(true)
          }}
        >
          开始 · 10 题
        </button>
        <button className="btn btn-ghost" onClick={onExit}>回首页</button>
      </div>
    </div>
  )
}
