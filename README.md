# Test First

A hands-on trainer for **test-driven development in C# / xUnit**. You write the test in a real
editor; it coaches the *shape* of your test against the TDD rules — the `Method_Scenario_Result`
name, Arrange-Act-Assert, the right assertion, and the three-state checklist (empty / happy /
error) — with a live checklist and a model answer + "why" for every lesson.

**Structural coach, not a compiler (by design).** Running real C# / xUnit in a browser means
Blazor WebAssembly + a Roslyn compiler shipped to the client — a heavy lift. This trains the part
that's actually hard: the *thinking* — behavior vs. implementation, the method's contract, which
scenarios to cover — which a compiler doesn't teach. It's a static site, hostable on **GitHub
Pages or Cloudflare Pages** with no backend.

## Lessons
1. **The empty state** — write your first test (behavior, not implementation)
2. **The happy path** — the three-state checklist
3. **The error state** — `Assert.Throws<T>` and lambdas
4. **Asserting on the result** — what the method returns
5. **On your own** — a full test from a one-line spec

Add a lesson by appending to `src/lessons.tsx`: a concept, a spec, starter code, a few lenient
structural checks, and a model answer.

## Run
```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Deploy
Static Vite build. **GitHub Pages** (the included Actions workflow) or **Cloudflare Pages** (point
it at this repo, build command `npm run build`, output `dist`). `base: './'` keeps it working under
any path.
