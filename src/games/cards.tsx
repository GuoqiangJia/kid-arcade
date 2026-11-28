// 三种卡片长相：英文词、数字、汉字。全部用文字 + emoji，零图片素材。
import type { CardCtx } from './types'

export function WordCard({ card }: CardCtx) {
  return (
    <div className="qcard qcard-word">
      <span className="q-label">{card.label}</span>
    </div>
  )
}

export function NumberCard({ card }: CardCtx) {
  return (
    <div className="qcard qcard-num">
      <span className="q-label">{card.label}</span>
    </div>
  )
}

export function HanziCard({ card }: CardCtx) {
  return (
    <div className="qcard qcard-hanzi">
      <span className="q-label">{card.label}</span>
      <i className="tian-grid" aria-hidden="true" />
    </div>
  )
}
