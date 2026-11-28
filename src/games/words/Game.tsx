// 单词飞机 —— 两关玩法：看中文找英文 / 听发音找单词。
import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES, wordCount, wordsDeck, type CategoryId } from '../../content/words'
import { ShooterPage } from '../ShooterPage'
import { WordCard } from '../cards'
import type { GameUi, PanelCtx } from '../types'
import { sample } from '../../lib/shuffle'

type ModeId = 'read' | 'listen'

const MODES: { id: ModeId; emoji: string; label: string; desc: string }[] = [
  { id: 'read', emoji: '👀', label: '看中文找英文', desc: '上面给中文，点掉写着英文的飞机卡' },
  { id: 'listen', emoji: '👂', label: '听发音找单词', desc: '先听，再点掉那个单词' },
]

const ReadPanel = ({ roundCard }: PanelCtx) => (
  <div className="ask">
    <span className="ask-emoji">{roundCard.emoji}</span>
    <span className="ask-main">{roundCard.sub}</span>
    <span className="ask-hint">点掉写着英文的那张卡</span>
  </div>
)

const ListenPanel = ({ roundCard, speakNow, status }: PanelCtx) => {
  useEffect(() => {
    if (status === 'answering') speakNow()
    // 每题只自动读一次
  }, [roundCard.id, status])

  return (
    <div className="ask">
      <button className="speaker-btn" onClick={speakNow} aria-label="再听一遍">
        🔊
      </button>
      <span className="ask-hint">听到了哪个词？点掉它 · 点喇叭再听一遍</span>
    </div>
  )
}

export default function WordsGame({ onExit }: { onExit: () => void }) {
  const [category, setCategory] = useState<CategoryId>('animals')
  const [mode, setMode] = useState<ModeId>('read')
  const [playing, setPlaying] = useState(false)

  const deck = useMemo(() => {
    void playing
    return sample(wordsDeck(category), 10)
  }, [category, playing])

  const ui: GameUi = useMemo(
    () => ({
      prompt: mode === 'read' ? '看中文，点英文' : '听发音，点单词',
      tapCards: true,
      distractors: 2,
      cardW: 96,
      cardH: 88,
      fallSpeed: 50,
      speechLang: 'en',
      Card: WordCard,
      Panel: mode === 'read' ? ReadPanel : ListenPanel,
    }),
    [mode],
  )

  if (playing) {
    return (
      <ShooterPage
        title="单词飞机"
        emoji="✈️"
        deck={deck}
        ui={ui}
        onBack={() => setPlaying(false)}
      />
    )
  }

  return (
    <div className="screen">
      <h1 className="pick-title">✈️ 单词飞机</h1>
      <p className="pick-sub">选一组词，再选一种玩法</p>

      <p className="section-title">词汇组</p>
      <div className="chip-row">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            className={'chip' + (category === c.id ? ' active' : '')}
            onClick={() => setCategory(c.id)}
          >
            {c.emoji} {c.label} · {wordCount(c.id)}
          </button>
        ))}
      </div>

      <p className="section-title">玩法</p>
      <div className="pick-grid">
        {MODES.map((m) => (
          <button
            key={m.id}
            className={'pick-card' + (mode === m.id ? ' active' : '')}
            onClick={() => setMode(m.id)}
          >
            <span className="pick-emoji">{m.emoji}</span>
            <span className="pick-name">{m.label}</span>
            <span className="pick-desc">{m.desc}</span>
          </button>
        ))}
      </div>

      <div className="btn-row">
        <button className="btn" onClick={() => setPlaying(true)}>开始 · 10 题</button>
        <button className="btn btn-ghost" onClick={onExit}>回首页</button>
      </div>
    </div>
  )
}
