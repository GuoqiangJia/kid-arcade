// 屏幕下方的卡通小飞机（手绘 SVG，机头朝上）。
export function Plane({ x }: { x: number }) {
  return (
    <div className="plane" style={{ transform: `translateX(${x}px)` }} aria-hidden="true">
      <svg width="52" height="52" viewBox="0 0 52 52">
        <path d="M6 34 L20 27 L20 37 Z" fill="#38bdf8" stroke="#0ea5e9" strokeWidth="2" strokeLinejoin="round" />
        <path d="M46 34 L32 27 L32 37 Z" fill="#38bdf8" stroke="#0ea5e9" strokeWidth="2" strokeLinejoin="round" />
        <path d="M26 3 L33 26 L33 41 L26 36 L19 41 L19 26 Z" fill="#ff8a5c" stroke="#f2683a" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="26" cy="19" r="4" fill="#ffffff" />
        <rect x="23" y="39" width="6" height="9" rx="3" fill="#fbbf24" />
      </svg>
    </div>
  )
}
