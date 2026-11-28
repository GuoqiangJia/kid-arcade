// 顶部战况：分数 / 连击 / 星星 / 关卡 / 漏接 + 瞄准模式切换。
import type { AimMode, HudState } from './types'

export function Hud({ hud, aim, onAim }: { hud: HudState; aim: AimMode; onAim: (m: AimMode) => void }) {
  return (
    <div className="hud">
      <span className="hud-pill">🏆 {hud.score}</span>
      <span key={hud.combo} className={'hud-pill hud-combo' + (hud.combo >= 3 ? ' hot' : '')}>
        🔥 x{hud.combo}
      </span>
      <span className="hud-pill">⭐ {hud.stars}</span>
      <span className="spacer" />
      <button
        className="hud-toggle"
        onClick={() => onAim(aim === 'auto' ? 'manual' : 'auto')}
        title="切换瞄准方式"
      >
        {aim === 'auto' ? '🎯 自动瞄准' : '🕹️ 手动'}
      </button>
    </div>
  )
}
