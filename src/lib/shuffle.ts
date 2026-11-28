/** Fisher–Yates shuffle. Returns a new array, does not mutate the input. */
export function shuffle<T>(items: readonly T[]): T[] {
  const arr = items.slice()
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/** Pick up to `count` random items from `items`, excluding anything in `exclude`. */
export function sample<T>(items: readonly T[], count: number, exclude: readonly T[] = []): T[] {
  const pool = items.filter((x) => !exclude.includes(x))
  return shuffle(pool).slice(0, count)
}
