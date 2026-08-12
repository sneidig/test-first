// Progress + the player's typed code, saved to localStorage. Swappable for a
// backend later; for now it just remembers what you've completed and the code
// you've written per lesson so nothing is lost on refresh.

const KEY = 'tf.progress.v1'

export interface Progress {
  completed: string[]
  code: Record<string, string>
}

export function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { completed: [], code: {} }
    const p = JSON.parse(raw) as Progress
    return { completed: p.completed ?? [], code: p.code ?? {} }
  } catch {
    return { completed: [], code: {} }
  }
}

export function save(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* storage unavailable; nothing to do */
  }
}
