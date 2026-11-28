// 汉字打靶 —— 上面给拼音，天空掉汉字，点掉读音对得上的那个。
import { useMemo, useState } from 'react'
import { HANZI_GROUPS, hanziDeck } from '../../content/hanzi'
import { ShooterPage } from '../ShooterPage'
import { HanziCard } from '../cards'
import type { GameUi, PanelCtx } from '../types'
import { sample } from '../../lib/shuffle'

const HanziPanel = ({ roundCard }: PanelCtx) => (
  <div className="ask">
    <span className="ask-pinyin">{roundCard.pinyin}</span>
    <span className="ask-hint">哪个字读这个音？</span>
  </div>
)

export default function HanziGame({ onExit }: { onExit: () => void }) {
  const [groupId, setGroupId] = useState(HANZI_GROUPS[0].id)
  const [playing, setPlaying] = useState(false)

  const deck = useMemo(() => {
    void playing
    return sample(hanziDeck(groupId), 8)
  }, [groupId, playing])

  const ui: GameUi = useMemo(
    () => ({
      prompt: '看拼音，点汉字',
      tapCards: true,
      distractors: 2,
      cardW: 96,
      cardH: 96,
      fallSpeed: 40, // 认字需要想一想，慢一点
      speechLang: 'zh',
      Card: HanziCard,
      Panel: HanziPanel,
    }),
    [],
  )

  if (playing) {
    return (
      <ShooterPage
        title="汉字打靶"
        emoji="✍️"
        deck={deck}
        ui={ui}
        onBack={() => setPlaying(false)}
      />
    )
  }

  return (
    <div className="screen">
      <h1 className="pick-title">✍️ 汉字打靶</h1>
      <p className="pick-sub">选一组字 · 8 个字</p>

      <p className="section-title">字表</p>
      <div className="chip-row">
        {HANZI_GROUPS.map((g) => (
          <button
            key={g.id}
            className={'chip' + (groupId === g.id ? ' active' : '')}
            onClick={() => setGroupId(g.id)}
          >
            {g.emoji} {g.label} · {g.chars.length}
          </button>
        ))}
      </div>

      <div className="btn-row">
        <button className="btn" onClick={() => setPlaying(true)}>开始 · 8 字</button>
        <button className="btn btn-ghost" onClick={onExit}>回首页</button>
      </div>
    </div>
  )
}
