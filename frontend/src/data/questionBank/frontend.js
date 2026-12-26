import { q } from './schema.js';

const S = 'frontend';

export const FRONTEND_QS = [
  q('fe-01', S, 'JS Event Loop Execution Order', 'Medium', 'Event Loop', 'Predict order of console logs across sync code, Promise.then, queueMicrotask, and setTimeout(0).', 'Microtasks drain completely before the next macrotask.', 'Sync runs first, then ALL queued microtasks (Promises), then macrotasks (setTimeout).', 'Concept', 'Sync -> Promise/queueMicrotask -> setTimeout(0) -> paint.'),
  q('fe-02', S, 'Closures & Stale Closure Bug', 'Medium', 'Closures', 'What causes stale state inside setInterval or React useEffect?', 'The callback captured state from an earlier render lexical scope.', 'Use functional updates `setCount(c => c + 1)`, refs for latest value, or include dependency in array.', 'Concept', 'Prefer `setState(prev => prev + 1)` when next state depends on previous.'),
  q('fe-03', S, 'Debounce vs Throttle', 'Easy', 'Async Control', 'When should you debounce vs throttle an event handler?', 'Search typing vs scroll/resize updates.', 'Debounce delays until quiet window passes; throttle guarantees at most 1 call per interval.', 'Time O(1)', 'Debounce resets timer on every call; throttle gates by cooldown timestamp.'),
  q('fe-04', S, 'Deep Clone Caveats', 'Medium', 'JS Internals', 'Why does JSON.parse(JSON.stringify(x)) fail for deep cloning?', 'Drops functions, undefined, Dates, Maps, Sets, and crashes on circular refs.', 'Use `structuredClone(obj)` for modern runtimes or recursive clone with WeakMap for cycles.', 'Time O(N)', 'structuredClone preserves Dates, Maps, Sets, TypedArrays, and circular refs.'),
  q('fe-05', S, 'Promise.all vs allSettled vs race vs any', 'Easy', 'Async Control', 'Compare the 4 Promise combinators on rejection behavior.', 'Fail-fast vs wait-for-all vs first-settled vs first-fulfilled.', '`all` rejects on first error; `allSettled` returns status objects; `race` takes first settled; `any` takes first fulfilled.', 'Concept', 'Use `allSettled` for dashboards where partial failure should still render.'),
  q(
    'fe-06',
    S,
    'Cancel Stale Fetch Requests',
    'Medium',
    'Race Conditions',
    'How do you prevent an older slow search response from overwriting a newer query?',
    'Abort the prior request in cleanup.',
    'Pass `AbortController.signal` to fetch; abort in React effect cleanup and ignore `AbortError`.',
    'Concept',
    `useEffect(() => {
  const controller = new AbortController();

  async function loadResults() {
    try {
      const res = await fetch(url, { signal: controller.signal });
      const data = await res.json();
      setResults(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message);
      }
    }
  }

  loadResults();
  return () => controller.abort();
}, [url]);`
  ),
  q('fe-07', S, 'React Key Prop Trap', 'Easy', 'Reconciliation', 'Why is using array index as `key` harmful on dynamic lists?', 'Index shifts break React’s identity matching during inserts/deletes/reorders.', 'Always use a stable unique ID from the data record as `key`.', 'Concept', 'Index keys can cause wrong input values/focus/checkboxes to stick to shifted rows.'),
  q('fe-08', S, 'Controlled vs Uncontrolled Inputs', 'Easy', 'React Patterns', 'Trade-offs between controlled and uncontrolled form inputs.', 'Single source of truth vs minimal re-renders.', 'Controlled stores value in React state (instant validation/formatting); uncontrolled uses DOM ref (lighter for huge forms).', 'Concept', 'React Hook Form pairs uncontrolled refs with schema validation.'),
  q('fe-09', S, 'Prevent Unnecessary Re-renders', 'Medium', 'React Perf', 'How do you debug and fix a lagging React dashboard?', 'Measure before wrapping everything in useMemo.', 'Use React DevTools Profiler -> colocate fast-changing state -> split contexts -> memoize proven hot subtrees.', 'Concept', 'Do NOT wrap trivial expressions in useMemo; object identity churn is usually the real culprit.'),
  q('fe-10', S, 'useEffect Dependency Pitfalls', 'Medium', 'React Hooks', 'Why do inline objects/functions inside dependency arrays trigger infinite loops?', 'New reference created every render fails `Object.is`.', 'Hoist static constants, derive values during render, or wrap genuinely shared callbacks in `useCallback`.', 'Concept', 'If you can compute a value from props/state during render, do NOT store it in useEffect.'),
  q('fe-11', S, 'Server State vs Client State', 'Medium', 'Architecture', 'Why shouldn’t you copy all REST responses into Redux/global Context?', 'Server data has caching, staleness, deduping, and invalidation concerns.', 'Use TanStack Query/SWR for server cache; keep local UI state (modals/tabs) in useState/Zustand.', 'Concept', 'Separating server cache removes huge amounts of manual loading/error boilerplate.'),
  q('fe-12', S, 'Error Boundaries Scope', 'Easy', 'Resilience', 'What errors do React Error Boundaries catch and miss?', 'Render/lifecycle errors vs async/event handlers.', 'Catches render, constructor, lifecycle errors below it; misses event handlers, setTimeout, and unhandled promises.', 'Concept', 'Combine Error Boundaries for UI crashes with try/catch in async handlers.'),
  q('fe-13', S, 'Virtualizing Large Lists', 'Medium', 'Rendering Perf', 'How do you render 50,000 table rows smoothly at 60fps?', 'Only mount DOM nodes visible in the viewport (+ overscan).', 'Use windowing (`react-window` / TanStack Virtual) calculating absolute translateY offsets.', 'DOM O(viewport)', 'Keeps DOM node count ~30 instead of 50,000.'),
  q('fe-14', S, 'Core Web Vitals (LCP, INP, CLS)', 'Medium', 'Performance', 'Explain LCP, INP, and CLS plus one fix for each.', 'Load, Interactivity, Visual Stability.', 'LCP: preload hero/SSR. INP: break long tasks/code split. CLS: set explicit image width/height/aspect-ratio.', 'Concept', 'Aim: LCP < 2.5s, INP < 200ms, CLS < 0.1.'),
  q('fe-15', S, 'Code Splitting & Lazy Loading', 'Easy', 'Bundle Perf', 'How do you shrink initial JS payload in React?', 'Split routes and heavy widgets via dynamic `import()`.', 'Use `React.lazy` + `Suspense` per route and lazy-load heavy charts/editors on interaction.', 'Concept', 'Inspect bundle with rollup-plugin-visualizer / vite-bundle-visualizer.'),
  q('fe-16', S, 'CSR vs SSR vs SSG vs ISR', 'Medium', 'Rendering', 'Choose the right rendering mode for marketing, dashboard, and e-commerce.', 'SEO/TTFB/freshness trade-offs.', 'SSG for static docs, SSR for fresh SEO pages, ISR for periodic catalog updates, CSR for gated dashboards.', 'Concept', 'Avoid SSR overhead when page is private behind auth and needs no SEO.'),
  q('fe-17', S, 'Web Accessibility (a11y) Basics', 'Easy', 'Accessibility', 'List 4 essentials for an accessible modal dialog.', 'Semantics, keyboard, focus, escape.', 'Use `role="dialog" aria-modal="true"`, trap focus inside, close on Escape, restore focus to trigger on close.', 'Concept', 'Test every interactive flow using Tab / Shift+Tab / Enter / Escape only.'),
  q('fe-18', S, 'CSS Specificity & Stacking Context', 'Medium', 'CSS', 'Why does z-index: 9999 sometimes still appear behind another element?', 'A parent created a new stacking context.', '`opacity < 1`, `transform`, `filter`, or `isolation: isolate` traps child z-index inside parent’s layer.', 'Concept', 'Compare sibling stacking context roots rather than global z-index values.'),
  q('fe-19', S, 'Event Bubbling, Capturing & Delegation', 'Easy', 'DOM', 'How does event delegation improve memory usage for large tables?', 'One listener on the parent instead of 1,000 on rows.', 'Attach click listener to `tbody` and inspect `event.target.closest("tr")`.', 'Space O(1)', 'Understand capture -> target -> bubble phases and `stopPropagation()`.'),
  q('fe-20', S, 'XSS Prevention in React', 'Medium', 'Security', 'React escapes JSX by default — how can XSS still happen?', '`dangerouslySetInnerHTML`, `javascript:` URLs, unvalidated redirects.', 'Sanitize HTML with DOMPurify, allowlist `http(s):` URLs only, enforce strict CSP headers.', 'Concept', 'Never pass raw user strings into `href` or `dangerouslySetInnerHTML`.'),
  q('fe-21', S, 'CSRF & SameSite Cookies', 'Medium', 'Security', 'How do HttpOnly + Secure + SameSite cookies protect web apps?', 'JS cannot read HttpOnly; SameSite limits cross-site cookie attachment.', 'Combine HttpOnly/Secure/SameSite=Lax|Strict with CSRF token or custom header checks on state changes.', 'Concept', 'Avoid storing long-lived sensitive session secrets in localStorage if XSS risk exists.'),
  q('fe-22', S, 'CORS Preflight Requests', 'Easy', 'Networking', 'Why does browsers send an OPTIONS request before some POST/PATCH calls?', 'Non-simple headers (Authorization, application/json) trigger preflight.', 'Server must respond to OPTIONS with allowed Origin, Methods, and Headers (`Access-Control-Allow-*`).', 'Concept', 'CORS is enforced by browsers — not a replacement for server auth.'),
  q('fe-23', S, 'TypeScript unknown vs any', 'Easy', 'TypeScript', 'Why should you prefer `unknown` over `any` for untrusted API responses?', '`any` disables type checking silently.', '`unknown` forces runtime narrowing (e.g., Zod or type guard) before accessing properties.', 'Concept', 'Zero `any` in boundary DTOs keeps refactors safe.'),
  q('fe-24', S, 'TypeScript Discriminated Unions', 'Medium', 'TypeScript', 'Model async UI state cleanly without impossible flag combinations.', 'Avoid `{ loading, error, data }` booleans that conflict.', 'Use `{ status: "idle" } | { status: "loading" } | { status: "error"; message: string } | { status: "success"; data: T }`.', 'Concept', 'Enables exhaustive `switch` checks with `never`.'),
  q('fe-25', S, 'Optimistic UI Updates', 'Medium', 'UX Patterns', 'How do you safely make like/toggle buttons feel instant?', 'Update UI immediately, roll back on error.', 'Snapshot previous cache state -> apply optimistic mutation -> rollback & show toast if API rejects.', 'Concept', 'Always reconcile with server response on settle.'),
  q('fe-26', S, 'Browser Storage Comparison', 'Easy', 'Web APIs', 'Compare Cookies, localStorage, sessionStorage, and IndexedDB.', 'Size, lifetime, sync vs async, HTTP attachment.', 'Cookies (~4KB, sent with requests); localStorage (~5MB sync); sessionStorage (tab-scoped); IndexedDB (large async structured DB).', 'Concept', 'Use IndexedDB for offline-first queues and large datasets.'),
  q('fe-27', S, 'Service Worker Caching Strategies', 'Medium', 'PWA / Offline', 'Cache-First vs Network-First vs Stale-While-Revalidate.', 'Match strategy to asset volatility.', 'Hashed JS/CSS: Cache-First. API feeds: Network-First or SWR. HTML shell: Network-First with offline fallback.', 'Concept', 'Never blindly Cache-First mutable auth/API endpoints.'),
  q('fe-28', S, 'Tree Shaking Requirements', 'Easy', 'Build Tools', 'Why does CommonJS (`require`) break dead-code elimination?', 'Dynamic requires cannot be statically analyzed.', 'Use ES modules (`import/export`), avoid barrel-file side effects, set `"sideEffects": false` where safe.', 'Concept', 'Static ESM graph lets Vite/Rollup prune unused exports.'),
  q('fe-29', S, 'IntersectionObserver Uses', 'Easy', 'Web APIs', 'Implement infinite scroll or lazy image loading without scroll spam.', 'Avoid heavy `scroll` event listeners.', 'Observe a sentinel element at list bottom and fetch next page when `entry.isIntersecting`.', 'Concept', 'Always disconnect observer on unmount.'),
  q('fe-30', S, 'Testing Frontend Behavior', 'Easy', 'Testing', 'Why does React Testing Library discourage testing internal component state?', 'Implementation details make tests brittle on refactors.', 'Query by accessible role/label (`getByRole`), simulate real user clicks/typing, assert visible DOM outcome.', 'Concept', 'If a test fails without behavior breaking, it tested the wrong layer.'),
];
