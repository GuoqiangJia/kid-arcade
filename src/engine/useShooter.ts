// 射击引擎：卡片掉落、飞机瞄准、开炮、追踪炮弹、计分。
// 不关心科目 —— 上层只需要给一副卡组，并在"答对 / 答错"时各调一次。

import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type { AimMode, Boom, Bullet, GameSpec, HudState, QuizCard, RoundStatus, Target } from './types'
import { sample, shuffle } from '../lib/shuffle'
import { speak } from '../lib/speech'
import { playBoom, playLand, playLevelUp, playShoot, playTryAgain } from '../lib/sfx'

const BULLET_SPEED = 760
const PLANE_LERP = 9
const HITS_PER_LEVEL = 5

interface World {
  started: boolean
  fieldW: number
  fieldH: number
  status: RoundStatus
  round: number
  roundCard: QuizCard | null
  targets: Target[]
  bullets: Bullet[]
  booms: Boom[]
  planeX: number
  planeGoalX: number
  aim: AimMode
  hud: HudState
  hits: number
  phase: number
  firedThisRound: boolean
  forceFire: boolean
  fireStart: number
  resolveAt: number
  wrongFlash: number
  seq: number
  now: number
}

function freshHud(): HudState {
  return { score: 0, combo: 0, bestCombo: 0, stars: 0, level: 1, misses: 0 }
}

function makeWorld(): World {
  return {
    started: false,
    fieldW: 0,
    fieldH: 0,
    status: 'answering',
    round: 0,
    roundCard: null,
    targets: [],
    bullets: [],
    booms: [],
    planeX: 0,
    planeGoalX: 0,
    aim: 'auto',
    hud: freshHud(),
    hits: 0,
    phase: 0,
    firedThisRound: false,
    forceFire: false,
    fireStart: 0,
    resolveAt: 0,
    wrongFlash: 0,
    seq: 0,
    now: typeof performance !== 'undefined' ? performance.now() : 0,
  }
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

function swayX(t: Target, phase: number): number {
  return t.x + Math.sin(phase * 1.6 + t.wobble) * 10
}

function setupRound(world: World, o: GameSpec): void {
  world.round += 1
  if (world.round > o.deck.length) {
    world.status = 'win'
    world.targets = []
    world.bullets = []
    return
  }
  const answer = o.deck[world.round - 1]
  world.roundCard = answer

  const distract = sample(o.deck, o.distractors, [answer])
  // 卡片上不显示题面，撞脸（两张都写 15）会让孩子没法判断 —— 按 label 去重
  const seen = new Set([answer.label])
  const unique = distract.filter((c) => {
    if (seen.has(c.label)) return false
    seen.add(c.label)
    return true
  })
  const cards = shuffle([answer, ...unique])
  const lanes = cards.length
  const speed = o.fallSpeed * (1 + (world.hud.level - 1) * 0.14)

  world.targets = cards.map((card, i) => {
    const x = (world.fieldW * (i + 0.5)) / lanes + (Math.random() * 28 - 14)
    return {
      id: ++world.seq,
      card,
      isAnswer: card.id === answer.id,
      x,
      rx: x,
      y: -o.cardH * 0.55 - i * 14 - Math.random() * 8,
      speed: speed * (0.9 + Math.random() * 0.2),
      wobble: Math.random() * Math.PI * 2,
      state: 'falling' as const,
      revealed: false,
    }
  })

  world.status = 'answering'
  world.firedThisRound = false
  world.forceFire = false
  world.resolveAt = 0
}

function beginGame(world: World, o: GameSpec): void {
  world.hud = freshHud()
  world.hits = 0
  world.bullets = []
  world.booms = []
  world.targets = []
  world.round = 0
  world.status = 'answering'
  world.planeX = world.fieldW / 2
  world.planeGoalX = world.fieldW / 2
  setupRound(world, o)
}

function beginFire(world: World): void {
  if (world.status !== 'answering') return
  world.status = 'hit'
  world.fireStart = world.now
  world.firedThisRound = false
}

function registerWrong(world: World): void {
  if (world.status !== 'answering') return
  world.hud.combo = 0
  world.wrongFlash += 1
  playTryAgain()
}

function launchBullet(world: World, y: number): void {
  const answer = world.targets.find((t) => t.isAnswer)
  world.bullets.push({
    id: ++world.seq,
    x: world.planeX,
    y,
    targetId: answer ? answer.id : -1,
    dead: false,
  })
  world.firedThisRound = true
  playShoot()
}

function stepWorld(world: World, o: GameSpec, dt: number): void {
  const { cardH } = o
  const planeY = world.fieldH - 44
  const bulletStartY = planeY - 18

  for (const t of world.targets) {
    if (t.state !== 'falling') continue
    t.y += t.speed * dt
    t.rx = swayX(t, world.phase)
    const bottom = world.fieldH - cardH - 6
    if (t.y >= bottom) {
      t.y = bottom
      if (t.isAnswer && world.status === 'answering') {
        world.status = 'landed'
        world.hud.combo = 0
        world.hud.misses += 1
        playLand()
        world.resolveAt = world.now + 950
      } else if (!t.isAnswer) {
        t.state = 'gone'
      }
    }
  }
  world.targets = world.targets.filter((t) => t.state !== 'gone')

  const answer = world.targets.find((t) => t.isAnswer)

  let goalX = world.fieldW / 2
  if (world.aim === 'manual') {
    goalX = world.planeGoalX
  } else if (world.status === 'hit' && answer) {
    goalX = answer.rx
  }
  goalX = clamp(goalX, 26, Math.max(26, world.fieldW - 26))
  world.planeX += (goalX - world.planeX) * Math.min(1, dt * PLANE_LERP)

  if (world.status === 'hit' && !world.firedThisRound && answer) {
    const dxp = Math.abs(world.planeX - answer.rx)
    const autoGo = world.aim === 'auto' && (dxp < 26 || world.now - world.fireStart > 550)
    const manualGo = world.aim === 'manual' && dxp < 44
    const fallback = world.now - world.fireStart > 2600
    if (autoGo || manualGo || world.forceFire || fallback) {
      launchBullet(world, bulletStartY)
    }
  }
  world.forceFire = false

  for (const b of world.bullets) {
    const t = world.targets.find((x) => x.id === b.targetId)
    if (!t || t.state !== 'falling') {
      b.dead = true
      continue
    }
    const tx = t.rx
    const ty = t.y + cardH / 2
    const dx = tx - b.x
    const dy = ty - b.y
    const dist = Math.hypot(dx, dy) || 1
    const step = BULLET_SPEED * dt

    if (dist <= step + 16) {
      b.dead = true
      t.state = 'hit'
      t.revealed = true

      const pts = 10 + world.hud.combo * 2
      world.hud.score += pts
      world.hud.combo += 1
      world.hud.bestCombo = Math.max(world.hud.bestCombo, world.hud.combo)
      world.hits += 1
      if (world.hud.combo % 3 === 0) world.hud.stars += 1

      const lvl = 1 + Math.floor(world.hits / HITS_PER_LEVEL)
      if (lvl > world.hud.level) {
        world.hud.level = lvl
        world.hud.stars += 1
        playLevelUp()
      }

      world.booms.push({ id: ++world.seq, x: tx, y: ty, points: pts, born: world.now })
      playBoom()
      speak(t.card.say, { force: true, lang: o.speechLang ?? 'en' })

      for (const other of world.targets) {
        if (other !== t && other.state === 'falling') other.state = 'gone'
      }
      world.resolveAt = world.now + 750
    } else {
      b.x += (dx / dist) * step
      b.y += (dy / dist) * step
    }
    if (b.y < -60) b.dead = true
  }
  world.bullets = world.bullets.filter((b) => !b.dead)
  world.targets = world.targets.filter((t) => t.state !== 'gone')

  world.booms = world.booms.filter((bm) => world.now - bm.born < 900)

  if (world.resolveAt && world.now >= world.resolveAt) {
    world.resolveAt = 0
    setupRound(world, o)
  }
}

export interface ShooterEngine {
  fieldRef: RefObject<HTMLDivElement | null>
  status: RoundStatus
  round: number
  total: number
  roundCard: QuizCard
  targets: Target[]
  bullets: Bullet[]
  booms: Boom[]
  planeX: number
  hud: HudState
  aim: AimMode
  wrongFlash: number
  cardW: number
  cardH: number
  setAim: (m: AimMode) => void
  tapTarget: (id: number) => void
  answerCorrect: () => void
  answerWrong: () => void
  fireNow: () => void
  nudgePlane: (dx: number) => void
  dragPlaneTo: (x: number) => void
}

export function useShooter(spec: GameSpec): ShooterEngine {
  const specRef = useRef(spec)
  specRef.current = spec

  const fieldRef = useRef<HTMLDivElement | null>(null)
  const worldRef = useRef<World | null>(null)
  if (!worldRef.current) worldRef.current = makeWorld()
  const world = worldRef.current

  const [, setTick] = useState(0)

  useEffect(() => {
    const w = worldRef.current!
    let raf = 0
    const loop = (t: number) => {
      const prev = w.now
      w.now = t
      let dt = (t - prev) / 1000
      if (!(dt > 0)) dt = 0
      if (dt > 0.05) dt = 0.05
      w.phase += dt

      const el = fieldRef.current
      if (el) {
        w.fieldW = el.clientWidth
        w.fieldH = el.clientHeight
      }
      if (!w.started && w.fieldW > 0) {
        w.started = true
        beginGame(w, specRef.current)
      }
      if (w.started && w.status !== 'win') {
        stepWorld(w, specRef.current, dt)
      }
      setTick((n) => (n + 1) % 1_000_000)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    const w = worldRef.current!
    if (w.started) beginGame(w, specRef.current)
  }, [spec.deck])

  useEffect(() => {
    const w = worldRef.current!
    const onKey = (e: KeyboardEvent) => {
      const max = Math.max(26, w.fieldW - 26)
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        w.aim = 'manual'
        w.planeGoalX = clamp(w.planeGoalX - 32, 26, max)
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        w.aim = 'manual'
        w.planeGoalX = clamp(w.planeGoalX + 32, 26, max)
      } else if (e.key === ' ' || e.key === 'Enter') {
        w.forceFire = true
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const setAim = useCallback((m: AimMode) => {
    const w = worldRef.current!
    w.aim = m
    if (m === 'manual') w.planeGoalX = w.planeX
  }, [])

  const tapTarget = useCallback((id: number) => {
    const w = worldRef.current!
    if (w.status !== 'answering') return
    const t = w.targets.find((x) => x.id === id)
    if (!t || t.state !== 'falling') return
    if (t.isAnswer) beginFire(w)
    else registerWrong(w)
  }, [])

  const answerCorrect = useCallback(() => beginFire(worldRef.current!), [])
  const answerWrong = useCallback(() => registerWrong(worldRef.current!), [])
  const fireNow = useCallback(() => {
    worldRef.current!.forceFire = true
  }, [])

  const nudgePlane = useCallback((dx: number) => {
    const w = worldRef.current!
    w.aim = 'manual'
    w.planeGoalX = clamp(w.planeGoalX + dx, 26, Math.max(26, w.fieldW - 26))
  }, [])
  const dragPlaneTo = useCallback((x: number) => {
    const w = worldRef.current!
    w.aim = 'manual'
    w.planeGoalX = clamp(x, 26, Math.max(26, w.fieldW - 26))
  }, [])

  const total = specRef.current.deck.length
  return {
    fieldRef,
    status: world.status,
    round: Math.min(Math.max(world.round, 1), total),
    total,
    roundCard: world.roundCard ?? specRef.current.deck[0],
    targets: world.targets,
    bullets: world.bullets,
    booms: world.booms,
    planeX: world.planeX,
    hud: world.hud,
    aim: world.aim,
    wrongFlash: world.wrongFlash,
    cardW: specRef.current.cardW,
    cardH: specRef.current.cardH,
    setAim,
    tapTarget,
    answerCorrect,
    answerWrong,
    fireNow,
    nudgePlane,
    dragPlaneTo,
  }
}
