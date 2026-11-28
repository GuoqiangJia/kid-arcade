// 游戏区：天空、掉落卡片、炮弹、爆炸、飞机、结算。
// 科目差异只在 Card / Panel，这里不出现任何学科字样。
import { useRef } from 'react'
import type { PointerEvent as RPointerEvent } from 'react'
import { TopBar } from '../ui/TopBar'
import { Confetti } from '../ui/Confetti'
import { Plane } from './Plane'
import { Hud } from './Hud'
import type { ShooterEngine } from './useShooter'
import type { GameUi, PanelCtx } from '../games/types'

interface Props {
  engine: ShooterEngine
  ui: GameUi
  ctx: PanelCtx
  title: string
  emoji: string
  onBack: () => void
  onPlayAgain: () => void
}

export function Playfield({ engine, ui, ctx, title, emoji, onBack, onPlayAgain }: Props) {
  const dragging = useRef(false)
  const startX = useRef(0)
  const moved = useRef(false)

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    dragging.current = true
    moved.current = false
    startX.current = e.clientX
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return
    if (Math.abs(e.clientX - startX.current) > 8) moved.current = true
    if (moved.current) {
      const rect = e.currentTarget.getBoundingClientRect()
      engine.dragPlaneTo(e.clientX - rect.left)
    }
  }
  const onUp = () => {
    dragging.current = false
  }

  const { status, cardW } = engine
  const Card = ui.Card
  const Panel = ui.Panel

  return (
    <div className="screen">
      <TopBar
        title={`${emoji} ${title}`}
        onBack={onBack}
        progress={{ current: engine.round, total: engine.total }}
      />
      <Hud hud={engine.hud} aim={engine.aim} onAim={engine.setAim} />

      <div
        className="field"
        ref={engine.fieldRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div className="sky-sun" aria-hidden="true">☀️</div>
        <div className="cloud cloud-a" aria-hidden="true" />
        <div className="cloud cloud-b" aria-hidden="true" />
        <div className="cloud cloud-c" aria-hidden="true" />

        {engine.targets.map((t) => (
          <div
            key={t.id}
            className={'target' + (t.state === 'hit' ? ' target-boom' : '')}
            style={{
              width: cardW,
              height: engine.cardH,
              transform: `translate(${t.rx - cardW / 2}px, ${t.y}px)`,
            }}
            onClick={(e) => {
              e.stopPropagation()
              if (ui.tapCards) engine.tapTarget(t.id)
            }}
          >
            <Card card={t.card} isAnswer={t.isAnswer} revealed={t.revealed} />
          </div>
        ))}

        {engine.bullets.map((b) => (
          <i
            key={b.id}
            className="bullet"
            style={{ transform: `translate(${b.x - 4}px, ${b.y - 10}px)` }}
          />
        ))}

        {engine.booms.map((bm) => (
          <div key={bm.id} className="boom" style={{ transform: `translate(${bm.x}px, ${bm.y}px)` }}>
            <span className="boom-flash">💥</span>
            <span className="boom-points">+{bm.points}</span>
          </div>
        ))}

        <Plane x={engine.planeX} />

        {status === 'landed' && <div className="field-toast">差一点点，继续加油！💪</div>}

        {status === 'win' && (
          <div className="win-overlay">
            <div className="win-card bounce-in">
              <span className="win-emoji">🏆</span>
              <span className="win-title">通关啦！</span>
              <span className="win-line">
                得分 {engine.hud.score} · 最高连击 {engine.hud.bestCombo} · ⭐{engine.hud.stars}
              </span>
              <button className="btn" onClick={onPlayAgain}>再玩一次</button>
              <button className="btn btn-ghost" onClick={onBack}>回首页</button>
            </div>
          </div>
        )}
      </div>

      <div className="panel">
        <p className="panel-prompt">{ui.prompt}</p>
        <Panel {...ctx} />
      </div>

      {status === 'win' && <Confetti />}
    </div>
  )
}
