/**
 * challengesFrontendMern.js
 *
 * Verified multi-line role-specific interview challenges for:
 * - mern (MERN Full-Stack)
 * - react_frontend (React / JS / Frontend)
 * - node_backend (Node.js / Express / API)
 * - angular_vue (Angular / Vue)
 *
 * Strictly zero unrelated AWS/Docker/CI-CD filler inside frontend/MERN roles.
 */

export const FRONTEND_MERN_CHALLENGES = [
  // ══════════════════════════════════════════════════════════════
  // MERN FULL-STACK (12 curated challenges across all 6 categories)
  // ══════════════════════════════════════════════════════════════
  {
    id: 'mern_bug_01',
    stack: 'mern',
    category: 'find_bug',
    difficulty: 'Easy',
    title: 'Missing await & Double Response Crash in Express',
    prompt: 'Spot both bugs in this MERN login/user-update route handler and fix them.',
    code: `app.post('/api/users/:id', async (req, res) => {
  const user = User.findById(req.params.id);
  if (!user) {
    res.status(404).json({ error: 'Not found' });
  }
  user.name = req.body.name;
  await user.save();
  res.json(user);
});`,
    answer: '1) Missing `await` before `User.findById(...)` — `user` is a Mongoose Query object (always truthy), never the document. 2) Missing `return` inside `if (!user)` — Express sends 404 AND then crashes trying to read/send headers again (`ERR_HTTP_HEADERS_SENT`). 3) Validate `req.params.id` & `req.body.name` before mutating.',
    fixCode: `app.post('/api/users/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Not found' });
    }
    if (typeof req.body.name !== 'string' || !req.body.name.trim()) {
      return res.status(400).json({ error: 'Valid name required' });
    }
    user.name = req.body.name.trim();
    await user.save();
    return res.json(user);
  } catch (err) {
    return next(err);
  }
});`,
    explanation: 'Missing `await` and missing `return` after sending an error response are two of the top real-world bugs asked in MERN fresher/mid interviews.',
  },
  {
    id: 'mern_bug_02',
    stack: 'mern',
    category: 'find_bug',
    difficulty: 'Medium',
    title: 'React useEffect Fetches Stale Search Results',
    prompt: 'When a user types "react" fast, results for "re" sometimes overwrite "react". Why?',
    code: `useEffect(() => {
  fetch('/api/search?q=' + query)
    .then((r) => r.json())
    .then((data) => setResults(data));
}, [query]);`,
    answer: 'Race condition! Older network requests can resolve AFTER newer ones. Cancel stale requests with `AbortController` (or track an `ignore` boolean) in the cleanup function.',
    fixCode: `useEffect(() => {
  const controller = new AbortController();
  fetch('/api/search?q=' + encodeURIComponent(query), {
    signal: controller.signal,
  })
    .then((r) => r.json())
    .then((data) => setResults(data))
    .catch((err) => {
      if (err.name !== 'AbortError') console.error(err);
    });
  return () => controller.abort();
}, [query]);`,
    explanation: 'Also notice `encodeURIComponent(query)` prevents broken query strings when users type spaces or `&`.',
  },
  {
    id: 'mern_out_01',
    stack: 'mern',
    category: 'predict_output',
    difficulty: 'Easy',
    title: 'React Batched State Updates Inside One Click Handler',
    prompt: 'What number is rendered after clicking the button ONCE (starting at count = 0)?',
    code: `function Counter() {
  const [count, setCount] = useState(0);
  const handleClick = () => {
    setCount(count + 1);
    setCount(count + 1);
    setCount((prev) => prev + 1);
  };
  return <button onClick={handleClick}>{count}</button>;
}`,
    answer: 'Output: `2` (NOT `3`!).',
    explanation: 'Both `setCount(count + 1)` calls read the same snapshot `count = 0` and queue `1`. Then the functional updater `(prev) => prev + 1` receives the latest queued value `1` and returns `2`. React batches all three into a single re-render.',
  },
  {
    id: 'mern_out_02',
    stack: 'mern',
    category: 'predict_output',
    difficulty: 'Medium',
    title: 'Node.js Event Loop Order With Promise vs setTimeout',
    prompt: 'What exact order is printed to the console?',
    code: `console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
process.nextTick(() => console.log('4'));
console.log('5');`,
    answer: 'Order: `1, 5, 4, 3, 2`.',
    explanation: 'Synchronous code runs first (`1`, `5`). Before leaving the phase, Node drains `process.nextTick` (`4`), then Promise microtasks (`3`), and only then macrotask timer callbacks (`2`).',
  },
  {
    id: 'mern_cmp_01',
    stack: 'mern',
    category: 'complexity',
    difficulty: 'Medium',
    title: 'Mongoose N+1 Populate vs Single $in Query',
    prompt: 'Compare time & DB round-trip complexity of loading 100 orders and their customer name.',
    code: `// Approach A
const orders = await Order.find().limit(100);
for (const order of orders) {
  order.customer = await User.findById(order.userId);
}

// Approach B
const ordersB = await Order.find().limit(100).populate('userId', 'name');`,
    answer: 'Approach A: `1 + N` (101) sequential DB round-trips — O(N) network latency. Approach B: `2` DB round-trips total (1 query for orders + 1 batched `$in` query for users) — O(1) round-trips, O(N) data processed.',
    explanation: 'Even with indexes, 100 sequential round-trips across a network adds 100× RTT latency. Always batch reads or use `$lookup` / `populate`.',
  },
  {
    id: 'mern_cmp_02',
    stack: 'mern',
    category: 'complexity',
    difficulty: 'Easy',
    title: 'Array.includes Inside map Over Two Lists',
    prompt: 'What is the time & space complexity, and how do you make it linear?',
    code: `function findShared(a, b) {
  return a.filter((item) => b.includes(item));
}`,
    answer: 'Current: Time `O(n · m)`, Space `O(k)` output. Optimized: convert `b` into a `new Set(b)` first -> Time `O(n + m)`, Space `O(m)`.',
    explanation: 'A classic frontend performance win when filtering large tables or comparing ID lists in React components.',
  },
  {
    id: 'mern_edge_01',
    stack: 'mern',
    category: 'edge_cases',
    difficulty: 'Easy',
    title: 'Edge Cases for a MERN Pagination API',
    prompt: 'List the critical edge cases for `GET /api/posts?page=X&limit=Y`.',
    code: `const page = Number(req.query.page);
const limit = Number(req.query.limit);
const skip = (page - 1) * limit;
const posts = await Post.find().skip(skip).limit(limit);`,
    answer: '1) Missing / non-numeric query params (`NaN`). 2) `page <= 0` or `limit <= 0` (negative skip crashes MongoDB). 3) Maliciously huge `limit=1000000` (DoS / OOM). 4) Non-deterministic order without `.sort({ createdAt: -1, _id: -1 })`. 5) Deep `skip` performance degradation (use cursor pagination for huge collections). 6) Page past the last page (return empty array `[]` + `total`).',
    explanation: 'Always clamp `page = Math.max(1, parseInt(...) || 1)` and `limit = Math.min(100, Math.max(1, parseInt(...) || 20))`.',
  },
  {
    id: 'mern_edge_02',
    stack: 'mern',
    category: 'edge_cases',
    difficulty: 'Medium',
    title: 'Edge Cases for JWT Auth + Logout Flow',
    prompt: 'A user clicks "Logout" or an admin bans their account. What breaks with plain JWTs?',
    answer: '1) Stateless JWT remains valid until `exp` even after client deletes it (keep short-lived access token + revocable refresh token in HttpOnly cookie). 2) Storing JWT in `localStorage` exposes it to XSS. 3) Clock skew across servers. 4) Missing algorithm whitelist (`algorithms: ["HS256"]`). 5) Never trust payload role without re-checking sensitive actions in DB.',
    explanation: 'Standard JWT payloads are Base64URL-encoded (readable by anyone), NOT encrypted.',
  },
  {
    id: 'mern_scn_01',
    stack: 'mern',
    category: 'scenario',
    difficulty: 'Medium',
    title: 'Duplicate Order Created on Double-Click Submit',
    prompt: 'Users double-click "Pay Now" on slow Wi-Fi and get charged/saved twice in MongoDB. How do you stop it end-to-end?',
    answer: 'Defense in depth: 1) Frontend disables button while `submitting` is true (UX layer only). 2) Backend accepts an `Idempotency-Key` header (UUID per checkout attempt) stored with a **unique MongoDB index** — duplicate requests return the first result instead of creating a second document. 3) Wrap inventory decrement + order creation cleanly with atomic conditional updates (`findOneAndUpdate({ _id, stock: { $gte: qty } }, { $inc: { stock: -qty } })`).',
    explanation: 'UI button disabling alone never protects against retries, slow networks, or API replays.',
  },
  {
    id: 'mern_scn_02',
    stack: 'mern',
    category: 'scenario',
    difficulty: 'Medium',
    title: 'MongoDB Dashboard Query Slowed From 40ms to 6 Seconds',
    prompt: 'Your `/api/analytics` route was fast in dev but crawls in production with 200k records. First steps?',
    answer: '1) Run `.explain("executionStats")` — look for `COLLSCAN` vs `IXSCAN` and high `totalDocsExamined`. 2) Add a compound index following the **ESR rule (Equality -> Sort -> Range)**. 3) Project only needed fields (`.select(...)`) and use `.lean()` for read-only responses to skip Mongoose hydration overhead. 4) Check if an unbounded array field grew a document near 16MB.',
    explanation: 'Measure with `explain()` first — guessing random indexes wastes write speed and RAM.',
  },
  {
    id: 'mern_log_01',
    stack: 'mern',
    category: 'logical',
    difficulty: 'Easy',
    title: 'Embed vs Reference in MongoDB',
    prompt: 'When should you embed subdocuments vs store references in a separate collection?',
    answer: 'Embed when data is small, bounded (1:1 or 1:few), read together with the parent, and rarely updated independently (e.g., shipping address snapshot inside an Order). Reference when data is unbounded (1:many like comments/logs), shared across many parents, or updated frequently on its own.',
    explanation: 'MongoDB enforces a 16MB per-document cap; unbounded embedded arrays eventually crash writes and bloat index memory.',
  },
  {
    id: 'mern_log_02',
    stack: 'mern',
    category: 'logical',
    difficulty: 'Easy',
    title: 'Why CORS Errors Happen in Postman Never, Browser Always',
    prompt: 'Your Express API works in Postman and curl, but React on `localhost:5173` gets blocked by CORS. Why?',
    answer: 'CORS is enforced strictly by **browsers** to protect users from malicious websites reading cross-origin responses — curl/Postman ignore it. It is NOT authentication and NOT security against API abuse. Fix it by setting explicit allowed `origin` headers on Express (`cors({ origin: ALLOWED_ORIGINS, credentials: true })`) or proxying `/api` in Vite dev server.',
    explanation: 'Never pair `origin: "*"` with `credentials: true` — browsers reject it.',
  },

  // ══════════════════════════════════════════════════════════════
  // REACT / FRONTEND (10 curated challenges)
  // ══════════════════════════════════════════════════════════════
  {
    id: 'fe_bug_01',
    stack: 'react_frontend',
    category: 'find_bug',
    difficulty: 'Easy',
    title: 'Using Array Index as React Key on Reorderable List',
    prompt: 'Deleting the first row keeps the WRONG text inside the input boxes below it. Why?',
    code: `{items.map((item, index) => (
  <li key={index}>
    <span>{item.label}</span>
    <input defaultValue={item.note} />
  </li>
))}`,
    answer: 'React matches DOM nodes & uncontrolled input state by `key`. Deleting index `0` shifts every item up one index, so React reuses the old input DOM nodes under new labels. Fix: use a stable unique ID (`key={item.id}`).',
    fixCode: `{items.map((item) => (
  <li key={item.id}>
    <span>{item.label}</span>
    <input value={item.note} onChange={(e) => onEdit(item.id, e.target.value)} />
  </li>
))}`,
    explanation: 'Index keys are only safe for completely static, never-reordered, never-filtered display lists.',
  },
  {
    id: 'fe_bug_02',
    stack: 'react_frontend',
    category: 'find_bug',
    difficulty: 'Medium',
    title: 'Mutating State Directly Fails to Trigger Re-render',
    prompt: 'Clicking "Add" adds to the array in memory, yet the UI never updates. Fix it.',
    code: `const [todos, setTodos] = useState(['Read docs']);
const addTodo = (text) => {
  todos.push(text);
  setTodos(todos);
};`,
    answer: 'React compares state using `Object.is(prev, next)`. Mutating and passing the exact same array reference returns `true`, so React skips re-rendering! Always return a new array copy.',
    fixCode: `const addTodo = (text) => {
  setTodos((prev) => [...prev, text]);
};`,
    explanation: 'Immutability also enables `React.memo`, predictable debugging, and safe concurrent rendering.',
  },
  {
    id: 'fe_out_01',
    stack: 'react_frontend',
    category: 'predict_output',
    difficulty: 'Medium',
    title: 'Classic var vs let Loop Closure Trap',
    prompt: 'What gets logged by both loops?',
    code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('var:', i), 0);
}
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log('let:', j), 0);
}`,
    answer: 'Logs: `var: 3, var: 3, var: 3`, then `let: 0, let: 1, let: 2`.',
    explanation: '`var` is function-scoped (one shared binding `i` that reaches `3` before timers run). `let` creates a fresh block-scoped binding per loop iteration.',
  },
  {
    id: 'fe_out_02',
    stack: 'react_frontend',
    category: 'predict_output',
    difficulty: 'Medium',
    title: 'JavaScript Equality, Hoisting & `this` Output',
    prompt: 'Predict all 4 console outputs.',
    code: `console.log(typeof null);
console.log([] == false);
console.log([] === false);
const obj = { x: 10, getX() { return this.x; } };
const fn = obj.getX;
console.log(fn());`,
    answer: 'Outputs: `"object"`, `true`, `false`, `undefined` (or throws TypeError in strict mode!).',
    explanation: '`typeof null === "object"` is a legacy JS quirk. `==` coerces `[] -> "" -> 0 == 0`. Detaching `fn = obj.getX` loses the `obj` receiver so `this` is `undefined` in ES modules/strict mode.',
  },
  {
    id: 'fe_cmp_01',
    stack: 'react_frontend',
    category: 'complexity',
    difficulty: 'Easy',
    title: 'DOM Reflow Inside a Loop vs DocumentFragment',
    prompt: 'Why is appending 5,000 `<div>` elements one-by-one slow compared to batching?',
    code: `for (let i = 0; i < 5000; i++) {
  const el = document.createElement('div');
  el.textContent = i;
  container.appendChild(el);
  if (el.offsetHeight > 0) count++;
}`,
    answer: 'Reading `el.offsetHeight` right after writing forces **layout thrashing** — up to 5,000 synchronous browser reflows (`O(N²)` total work in worst case). Batch writes in a `DocumentFragment` (or virtualized React list) and read layout once (`O(N)`).',
    explanation: 'For huge lists in React, render only visible rows (windowing/virtualization) instead of thousands of DOM nodes.',
  },
  {
    id: 'fe_edge_01',
    stack: 'react_frontend',
    category: 'edge_cases',
    difficulty: 'Easy',
    title: 'Edge Cases for a Debounced Search Input',
    prompt: 'What breaks if you write a naive debounce for live search?',
    answer: '1) Clearing timer on unmount (prevent memory leak / state update on unmounted component). 2) Fast empty input `""` should clear results immediately instead of waiting 300ms. 3) IME composition events for non-Latin keyboards. 4) Stale in-flight fetch responses overriding newer typing (pair with `AbortController`). 5) Pressing Enter should trigger immediate search without waiting for debounce delay.',
    explanation: 'Good debounce + cancellation feels instantaneous to users while cutting API load by 70–90%.',
  },
  {
    id: 'fe_scn_01',
    stack: 'react_frontend',
    category: 'scenario',
    difficulty: 'Medium',
    title: 'Typing in One Input Lags the Entire Dashboard',
    prompt: 'A single search input triggers sluggish 180ms keystrokes on a large React page. How do you fix it?',
    answer: '1) Record a flamegraph in **React DevTools Profiler** to find which sibling subtree re-renders unnecessarily. 2) **Colocate state** — move `searchQuery` down into a small child component so parent/charts don\'t re-render on every keypress. 3) Use `useDeferredValue` or `useTransition` so typing stays urgent while heavy list filtering yields. 4) Memoize genuinely expensive derived arrays with `useMemo`.',
    explanation: 'Do not blindly wrap everything in `React.memo`/`useCallback` — fix component state boundaries first.',
  },
  {
    id: 'fe_scn_02',
    stack: 'react_frontend',
    category: 'scenario',
    difficulty: 'Easy',
    title: 'Accessibility Checklist for a Custom Modal Dialog',
    prompt: 'Your designer built a clickable `<div>` modal. What accessibility bugs exist?',
    answer: '1) Use semantic `<dialog>` or `role="dialog" aria-modal="true" aria-labelledby`. 2) Trap Tab focus inside the modal while open. 3) Close on `Escape` key. 4) Restore focus back to the trigger button when closed. 5) Use `<button>` (not `<div>`) for interactive controls so Enter/Space and screen readers work natively.',
    explanation: 'Keyboard-first testing for 15 seconds catches 80% of real-world accessibility bugs.',
  },
  {
    id: 'fe_log_01',
    stack: 'react_frontend',
    category: 'logical',
    difficulty: 'Easy',
    title: 'Virtual DOM vs Real DOM — What Actually Makes React Fast?',
    prompt: 'True or false: Virtual DOM is always faster than raw DOM updates.',
    answer: 'False! Updating one text node directly in vanilla JS is faster than diffing a Virtual DOM tree. React\'s advantage is **declarative UI ergonomics + batched minimal DOM commits**, letting engineers maintain complex state safely without manual DOM bookkeeping.',
    explanation: 'Knowing the honest nuance here immediately stands out in frontend interviews.',
  },
  {
    id: 'fe_log_02',
    stack: 'react_frontend',
    category: 'logical',
    difficulty: 'Easy',
    title: 'Controlled vs Uncontrolled Inputs & Forms',
    prompt: 'When do you prefer controlled inputs vs uncontrolled inputs?',
    answer: 'Controlled (`value` + `onChange`) is best when UI needs live validation, formatting, character counts, or cross-field logic on every keystroke. Uncontrolled (`useRef` / native `FormData`) shines for simple submit-only forms, file inputs (`<input type="file">`), or maximum performance on massive forms.',
    explanation: 'File inputs are strictly read-only/uncontrolled in React for browser security.',
  },

  // ══════════════════════════════════════════════════════════════
  // NODE.JS / BACKEND (8 curated challenges)
  // ══════════════════════════════════════════════════════════════
  {
    id: 'node_bug_01',
    stack: 'node_backend',
    category: 'find_bug',
    difficulty: 'Medium',
    title: 'Blocking the Event Loop With Sync Crypto / File Read',
    prompt: 'Under 50 concurrent users, `/health` suddenly times out whenever `/login` is called. Why?',
    code: `app.post('/login', (req, res) => {
  const raw = fs.readFileSync('./users.json', 'utf8');
  const hash = crypto.pbkdf2Sync(req.body.pw, 'salt', 200000, 64, 'sha512');
  res.json({ ok: true, hash: hash.toString('hex') });
});`,
    answer: 'Both `fs.readFileSync` and `crypto.pbkdf2Sync` block the **single Node.js main thread**, freezing ALL other routes including `/health`. Replace with async `fs.promises.readFile` and async `crypto.pbkdf2` (or `bcrypt`/`argon2` async using libuv threadpool / Worker Threads) plus per-user random salt.',
    explanation: 'Notice `' + "'salt'" + '` hardcoded is also a severe security bug — always store a unique random salt per password.',
  },
  {
    id: 'node_bug_02',
    stack: 'node_backend',
    category: 'find_bug',
    difficulty: 'Medium',
    title: 'Unhandled Error Inside async Express 4 Route Hangs Request',
    prompt: 'When `db.query` rejects, the client spins forever with no HTTP 500. Why?',
    code: `app.get('/orders', async (req, res) => {
  const rows = await db.query('SELECT * FROM orders');
  res.json(rows);
});`,
    answer: 'Express 4 does NOT automatically catch rejected promises from `async` handlers! Always wrap in `try/catch` and call `next(err)` (or use Express 5 / an asyncHandler wrapper) so your error-handling middleware responds cleanly.',
    explanation: 'Always add a central 4-arg error middleware `(err, req, res, next)` that logs internally without leaking stack traces in production.',
  },
  {
    id: 'node_out_01',
    stack: 'node_backend',
    category: 'predict_output',
    difficulty: 'Medium',
    title: 'Promise.all vs Promise.allSettled Failure Behavior',
    prompt: 'What does `Promise.all` print when promise #2 rejects?',
    code: `Promise.all([
  Promise.resolve('A'),
  Promise.reject('BOOM'),
  new Promise((r) => setTimeout(() => r('C'), 50)),
])
  .then((res) => console.log('OK:', res))
  .catch((err) => console.log('ERR:', err));`,
    answer: 'Prints `ERR: BOOM` immediately (fail-fast) without waiting for `' + "'C'" + '`! Use `Promise.allSettled` when you need every individual fulfilled/rejected outcome.',
    explanation: 'Important caveat: rejecting `Promise.all` does NOT cancel promise #3; its side effects still run unless guarded with `AbortSignal`.',
  },
  {
    id: 'node_cmp_01',
    stack: 'node_backend',
    category: 'complexity',
    difficulty: 'Medium',
    title: 'Buffering a 2GB Upload vs Streaming Pipeline',
    prompt: 'Compare RAM complexity between `fs.readFile` and `stream.pipeline` for a 2GB file.',
    answer: '`fs.readFile`: `O(fileSize)` RAM — spikes 2GB per concurrent user and crashes container with OOMKilled. `stream.pipeline(req, hash, res)`: `O(chunkSize)` constant RAM (~64KB buffer) with automatic **backpressure** and error cleanup!',
    explanation: 'Always prefer `stream.pipeline()` over raw `.pipe()` because `.pipe()` leaks streams on errors.',
  },
  {
    id: 'node_edge_01',
    stack: 'node_backend',
    category: 'edge_cases',
    difficulty: 'Medium',
    title: 'Rate Limiter Behind a Reverse Proxy',
    prompt: 'Why did rate-limiting by `req.ip` suddenly block ALL users at once after deploy?',
    answer: 'Behind Nginx/Cloudflare/ALB, `req.ip` is the **proxy\'s IP** unless you configure `app.set("trust proxy", 1)` properly! Also consider per-user ID keys for authenticated routes, bounded memory (Redis/TTL eviction), and returning `429 Too Many Requests` + `Retry-After` header.',
    explanation: 'Never trust arbitrary `X-Forwarded-For` blindly without setting exact proxy hop count.',
  },
  {
    id: 'node_scn_01',
    stack: 'node_backend',
    category: 'scenario',
    difficulty: 'Medium',
    title: 'Zero-Downtime Graceful Shutdown on SIGTERM',
    prompt: 'Users get 502 errors every time your Node server restarts. How do you fix it?',
    answer: 'Listen for `SIGTERM`: 1) Mark `/ready` false so load balancers stop sending new traffic. 2) Call `server.close()` to stop accepting new connections while finishing in-flight requests. 3) Drain/close DB pool & Redis cleanly. 4) Set a hard force-exit timer (e.g., 15s) so hung sockets never stall shutdown forever.',
    explanation: 'Even with zero Kubernetes knowledge, graceful shutdown is a core Node.js production interview topic.',
  },
  {
    id: 'node_log_01',
    stack: 'node_backend',
    category: 'logical',
    difficulty: 'Easy',
    title: 'PUT vs PATCH vs POST & Idempotency',
    prompt: 'Which HTTP methods are idempotent, and why does that matter for retries?',
    answer: '`GET`, `PUT`, `DELETE`, `HEAD`, `OPTIONS` are **idempotent** — repeating the exact same request produces the same server state (safe to retry on network timeout). `POST` is **not** idempotent by default (retrying can double-charge or duplicate records unless you send an `Idempotency-Key`).',
    explanation: '`PATCH` updates partial fields and may or may not be idempotent depending on the operation (setting `name="A"` is; incrementing `count += 1` is not).',
  },
  {
    id: 'node_log_02',
    stack: 'node_backend',
    category: 'logical',
    difficulty: 'Medium',
    title: 'Authentication vs Authorization (401 vs 403)',
    prompt: 'When should an API return `401 Unauthorized` vs `403 Forbidden` vs `404 Not Found`?',
    answer: '`401`: missing/invalid/expired identity ("Who are you?"). `403`: authenticated identity, insufficient permission ("I know who you are, no access"). `404`: resource missing — or deliberately used instead of `403` when hiding whether another tenant\'s private resource ID exists.',
    explanation: 'Always check ownership (`doc.ownerId === req.user.id`) server-side to stop IDOR vulnerabilities.',
  },

  // ══════════════════════════════════════════════════════════════
  // ANGULAR / VUE (6 curated challenges)
  // ══════════════════════════════════════════════════════════════
  {
    id: 'ng_bug_01',
    stack: 'angular_vue',
    category: 'find_bug',
    difficulty: 'Medium',
    title: 'Memory Leak From Unsubscribed RxJS Observable',
    prompt: 'Navigating in and out of this Angular component doubles API calls and slows the browser.',
    code: `ngOnInit() {
  this.route.params.subscribe((params) => {
    this.api.getUser(params.id).subscribe((user) => {
      this.user = user;
    });
  });
}`,
    answer: 'Two bugs: 1) Nested `.subscribe()` can cause race conditions & memory leaks. 2) No teardown on destroy! Fix with `switchMap` + `async` pipe (or `takeUntilDestroyed()` in Angular 16+).',
    fixCode: `user$ = this.route.params.pipe(
  switchMap((params) => this.api.getUser(params.id)),
  takeUntilDestroyed()
);`,
    explanation: '`switchMap` automatically cancels the previous in-flight HTTP call when route params change quickly.',
  },
  {
    id: 'ng_out_01',
    stack: 'angular_vue',
    category: 'predict_output',
    difficulty: 'Easy',
    title: 'Vue 3 Reactivity Lost After Destructuring `reactive()`',
    prompt: 'After clicking `inc()`, why does `count` stay `0` on screen?',
    code: `const state = reactive({ count: 0 });
let { count } = state;
function inc() {
  state.count++;
}
// template renders {{ count }}`,
    answer: 'Template stays frozen at `0`! Destructuring a primitive out of a `reactive()` proxy copies its raw value and disconnects reactivity tracking. Fix: use `toRefs(state)` or read `state.count` directly.',
    explanation: 'Same rule applies when passing props down — avoid plain destructuring of reactive objects.',
  },
  {
    id: 'ng_cmp_01',
    stack: 'angular_vue',
    category: 'complexity',
    difficulty: 'Medium',
    title: 'Template Function Call vs Memoized Signal / Computed',
    prompt: 'Why is calling `filterItems(items)` directly inside an Angular template with Default Change Detection expensive?',
    answer: 'With Default CD, Angular re-runs that function on **every event** (keypress, timer, mousemove) — `O(N)` per tick across the entire tree. Switch to `ChangeDetectionStrategy.OnPush` + `computed()` signals (or pure pipes) so recomputation only happens when inputs change.',
    explanation: 'In Vue, `computed()` caches automatically until its reactive dependencies mutate; methods re-run on every render.',
  },
  {
    id: 'ng_edge_01',
    stack: 'angular_vue',
    category: 'edge_cases',
    difficulty: 'Medium',
    title: 'Angular OnPush Missed UI Update on Array Mutation',
    prompt: 'After switching to `OnPush`, `this.items.push(newItem)` stopped updating the view. Why?',
    answer: '`OnPush` checks input references, async pipe emissions, signals, and component events. Mutating an array in place keeps the same object reference. Always replace immutably (`this.items = [...this.items, newItem]`) or update a `signal`.',
    explanation: 'Angular signals give fine-grained updates cleanly without manual `markForCheck()` calls.',
  },
  {
    id: 'ng_scn_01',
    stack: 'angular_vue',
    category: 'scenario',
    difficulty: 'Medium',
    title: 'Initial Angular Bundle Took 4.2MB and 6s Load Time',
    prompt: 'How do you cut initial load time safely without rewriting the app?',
    answer: '1) Lazy-load feature routes (`loadComponent` / `loadChildren`). 2) Defer heavy charts/editors with `@defer (on viewport)`. 3) Run bundle analyzer to spot duplicate locales/moment.js and swap for tree-shakable libs. 4) Check `@for (...; track item.id)` so large lists don\'t recreate DOM nodes.',
    explanation: 'Track initial JS payload budgets in build config so regressions get caught early.',
  },
  {
    id: 'ng_log_01',
    stack: 'angular_vue',
    category: 'logical',
    difficulty: 'Easy',
    title: 'RxJS `switchMap` vs `mergeMap` vs `concatMap` vs `exhaustMap`',
    prompt: 'Match each flattening operator to its real UI use case.',
    answer: '`switchMap`: cancel old, keep latest (typeahead search). `mergeMap`: run all concurrently (independent uploads). `concatMap`: preserve strict order one-by-one (queued saves). `exhaustMap`: ignore new triggers while busy (login / submit button double-click!).',
    explanation: 'One of the single most frequently asked Angular senior & mid interview questions.',
  },
];
