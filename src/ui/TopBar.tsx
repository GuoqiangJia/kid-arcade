import { useSettings } from '../lib/settings'

interface TopBarProps {
  title?: string
  onBack: () => void
  progress?: { current: number; total: number }
}

/** 通用顶栏：返回 · 标题 · 进度 · 声音开关。 */
export function TopBar({ title, onBack, progress }: TopBarProps) {
  const { soundOn, toggleSound } = useSettings()
  return (
    <header className="topbar">
      <button className="icon-btn" onClick={onBack} aria-label="返回">
        ⬅️
      </button>
      {title && <span className="topbar-title">{title}</span>}
      {progress && (
        <span className="progress-pill">
          {progress.current} / {progress.total}
        </span>
      )}
      <span className="spacer" />
      <button
        className="icon-btn"
        onClick={toggleSound}
        aria-label={soundOn ? '关闭声音' : '打开声音'}
        title={soundOn ? '关闭声音' : '打开声音'}
      >
        {soundOn ? '🔊' : '🔈'}
      </button>
    </header>
  )
}
