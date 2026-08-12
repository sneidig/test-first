import { useEffect, useState, type KeyboardEvent } from 'react'
import { lessons } from './lessons'
import { load, save, type Progress } from './state/progress'

interface Result {
  label: string
  hint: string
  pass: boolean
}

export default function App() {
  const [progress, setProgress] = useState<Progress>(() => load())
  const [index, setIndex] = useState(0)
  const lesson = lessons[index]
  const [code, setCode] = useState<string>(() => progress.code[lesson.id] ?? lesson.starter)
  const [results, setResults] = useState<Result[] | null>(null)
  const [showModel, setShowModel] = useState(false)

  // load this lesson's saved code (or its starter) whenever the lesson changes
  useEffect(() => {
    setCode(progress.code[lesson.id] ?? lesson.starter)
    setResults(null)
    setShowModel(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  const passedAll = results !== null && results.every((r) => r.pass)
  const done = progress.completed.includes(lesson.id)

  function persist(next: Progress) {
    setProgress(next)
    save(next)
  }

  function check() {
    const res: Result[] = lesson.checks.map((c) => ({
      label: c.label,
      hint: c.hint,
      pass: c.test(code),
    }))
    setResults(res)
    const all = res.every((r) => r.pass)
    const completed =
      all && !progress.completed.includes(lesson.id)
        ? [...progress.completed, lesson.id]
        : progress.completed
    persist({ completed, code: { ...progress.code, [lesson.id]: code } })
    if (all) setShowModel(true)
  }

  function resetCode() {
    setCode(lesson.starter)
    setResults(null)
    setShowModel(false)
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Tab') {
      e.preventDefault()
      const t = e.currentTarget
      const start = t.selectionStart
      const end = t.selectionEnd
      setCode(code.slice(0, start) + '    ' + code.slice(end))
      requestAnimationFrame(() => {
        t.selectionStart = t.selectionEnd = start + 4
      })
    }
  }

  return (
    <div className="app">
      <aside className="rail">
        <h1 className="brand">Test First</h1>
        <p className="brand__sub">Learn TDD by writing the test — then getting coached on its shape.</p>
        <ol className="lessonlist">
          {lessons.map((l, i) => (
            <li key={l.id}>
              <button
                className={`lessonlink${i === index ? ' lessonlink--active' : ''}`}
                onClick={() => setIndex(i)}
              >
                <span className={`lessonlink__tick${progress.completed.includes(l.id) ? ' done' : ''}`}>
                  {progress.completed.includes(l.id) ? '✓' : i + 1}
                </span>
                <span>{l.title}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="rail__note">Progress saves in this browser. It checks the shape of your test, not a live compile.</p>
      </aside>

      <main className="main">
        <div className="concept">
          <span className="eyebrow">The idea</span>
          <h2>{lesson.concept.heading}</h2>
          <div className="prose">{lesson.concept.body}</div>
        </div>

        <div className="spec">
          <span className="eyebrow">Your task</span>
          <div className="prose">{lesson.spec}</div>
        </div>

        <div className="editorwrap">
          <div className="editorbar">
            <span>CountriesServiceTest.cs</span>
            <button className="link" onClick={resetCode}>reset</button>
          </div>
          <textarea
            className="editor"
            value={code}
            spellCheck={false}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Your test code"
          />
        </div>

        <div className="actions">
          <button className="btn btn--primary" onClick={check}>Check my test</button>
          <button className="btn btn--ghost" onClick={() => setShowModel((s) => !s)}>
            {showModel ? 'Hide model answer' : 'Show model answer'}
          </button>
          {done && <span className="donebadge">✓ passed</span>}
        </div>

        {results && (
          <div className={`checklist${passedAll ? ' checklist--pass' : ''}`}>
            {passedAll && (
              <p className="checklist__win">✓ Nice — every box is green. That's a well-shaped test.</p>
            )}
            <ul>
              {results.map((r, i) => (
                <li key={i} className={r.pass ? 'ok' : 'no'}>
                  <span className="mark">{r.pass ? '✓' : '○'}</span>
                  <span>
                    {r.label}
                    {!r.pass && <span className="hint"> — {r.hint}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {showModel && (
          <div className="model">
            <h3>Model answer</h3>
            <pre className="model__code">{lesson.model}</pre>
            <p className="model__why">
              <strong>Why: </strong>
              {lesson.modelWhy}
            </p>
          </div>
        )}

        <div className="nav">
          <button className="btn btn--ghost" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>
            ← Prev
          </button>
          <span className="nav__count">
            {index + 1} / {lessons.length}
          </span>
          <button
            className="btn btn--primary"
            disabled={index === lessons.length - 1}
            onClick={() => setIndex((i) => Math.min(lessons.length - 1, i + 1))}
          >
            Next →
          </button>
        </div>
      </main>
    </div>
  )
}
