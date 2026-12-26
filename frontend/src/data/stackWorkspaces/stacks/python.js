/**
 * python.js — Python / FastAPI / Django Interview Question Bank (518 unique questions)
 * Sections: common | pattern | predict_output | find_bug | fix_code | logical | theory
 */

export const STACK_QUESTIONS = [
  // ==================== COMMON (74) ====================
  ["common", "Easy", "list vs tuple", "Compare Python lists and tuples in mutability, memory, and use cases.", "Lists are mutable, dynamic arrays used for homogeneous, changing sequences. Tuples are immutable, slightly smaller in memory, faster to construct, and hashable if all elements are hashable—ideal for fixed records, dict keys, and multiple return values."],
  ["common", "Easy", "is vs == in Python", "What is the difference between is and ==?", "== checks value equality by invoking __eq__. is checks object identity (whether both references point to the exact same object in memory, i.e., id(a) == id(b)). Always use is for None, True, False, and sentinel objects."],
  ["common", "Easy", "Mutable vs immutable types", "Classify Python's core built-in types as mutable or immutable.", "Immutable: int, float, bool, str, bytes, tuple, frozenset, complex. Mutable: list, dict, set, bytearray, and most custom class instances. Only hashable (typically immutable) objects can be dict keys or set members."],
  ["common", "Easy", "*args and **kwargs", "How do *args and **kwargs work in Python function signatures and calls?", "In definitions, *args collects extra positional arguments into a tuple and **kwargs collects extra keyword arguments into a dict. In calls, *iterable unpacks items as positional arguments and **mapping unpacks key-value pairs as keyword arguments."],
  ["common", "Easy", "dict vs set internals", "How are Python dicts and sets implemented under the hood?", "Both use open-addressing hash tables with pseudo-random probing. Since Python 3.7, dicts are guaranteed to preserve insertion order using a compact entries array paired with a sparse hash index table. Sets store keys without values, offering O(1) average lookup and insertion."],
  ["common", "Easy", "Shallow copy vs deep copy", "In Python, differentiate plain assignment, `copy.copy()`, and `copy.deepcopy()`, and explain when shallow copies cause subtle bugs with nested mutable objects.", "Assignment binds another name to the same object. copy.copy() creates a new outer container referencing the same nested objects. copy.deepcopy() recursively clones nested mutable objects, maintaining a memo dict to handle cyclic references safely."],
  ["common", "Easy", "LEGB scope resolution", "Explain Python's LEGB rule for name lookup.", "Python searches namespaces in order: Local (current function), Enclosing (outer nested functions / closures), Global (module level), and Built-in (builtins module like len, range). Use nonlocal to rebind enclosing names and global to rebind module-level names."],
  ["common", "Easy", "Generators vs lists", "Why use a generator instead of returning a list?", "Lists materialize every element in memory up front. Generators yield one value lazily at a time via yield, keeping memory O(1) for streaming huge files or infinite sequences and allowing early termination without computing remaining items."],
  ["common", "Easy", "List, dict, and set comprehensions", "Compare comprehensions to explicit loops and generator expressions.", "Comprehensions ([x*2 for x in seq]) are concise, readable, and slightly faster than loop+append in CPython bytecode. Generator expressions ((x*2 for x in seq)) avoid building an intermediate container in memory."],
  ["common", "Easy", "Decorators in Python", "What is a decorator and why should you apply @functools.wraps?", "A decorator is a callable taking a function/class and returning a wrapped/modified version using @syntax. Applying @functools.wraps(func) inside the wrapper preserves __name__, __doc__, __module__, annotations, and __wrapped__ for debugging, Sphinx docs, and FastAPI introspection."],
  ["common", "Easy", "Context managers and with statement", "How does the with statement work in Python?", "with invokes __enter__() on entry (binding its return value to as) and guarantees __exit__(exc_type, exc_val, exc_tb) runs on exit—even if an exception occurs. Returning True from __exit__ suppresses the exception. @contextlib.contextmanager simplifies writing them with a single yield."],
  ["common", "Easy", "append() vs extend() vs +", "Compare list.append(), list.extend(), and the + operator.", "append(x) adds x as a single element in-place (O(1) amortized). extend(iterable) unpacks and appends each item in-place. list1 + list2 allocates and returns a brand-new concatenated list without mutating either operand."],
  ["common", "Easy", "sort() vs sorted()", "Differentiate `list.sort()` from the built-in `sorted()` function in terms of return value, mutation, accepted iterables, and performance.", "list.sort() sorts a list in-place and returns None (avoiding extra list allocation). sorted(iterable) works on any iterable (tuples, sets, dicts, generators) and returns a new sorted list. Both use stable Timsort and accept key= and reverse=."],
  ["common", "Easy", "__init__ vs __new__", "What is the difference between __new__ and __init__?", "__new__(cls, ...) is a static-like method responsible for allocating and returning the new instance object. __init__(self, ...) initializes the already-created instance and returns None. Override __new__ when subclassing immutable types (str, tuple, int) or controlling instance creation (singletons)."],
  ["common", "Easy", "__str__ vs __repr__", "Explain the purpose of __str__ vs __repr__.", "__repr__ targets developers and should return an unambiguous string (ideally valid Python to recreate the object); it is used in the REPL and container prints. __str__ targets end users for readable display via str() and print(); if missing, Python falls back to __repr__."],
  ["common", "Easy", "classmethod vs staticmethod vs instance method", "Compare instance methods, `@classmethod`, and `@staticmethod` in Python, including what first argument each receives and when you would use each.", "Instance methods receive self (the instance). @classmethod receives cls (the class), making it ideal for alternative constructors (e.g., User.from_json) that respect subclassing. @staticmethod receives neither self nor cls and acts as a namespaced utility function."],
  ["common", "Easy", "Python dict .get() vs [] vs setdefault()", "How do d[k], d.get(k, default), and d.setdefault(k, default) differ?", "d[k] raises KeyError if missing. d.get(k, default) returns default without mutating the dict. d.setdefault(k, default) inserts key: default if missing and returns the value (note: default is evaluated eagerly—prefer collections.defaultdict when constructing lists/dicts)."],
  ["common", "Easy", "enumerate() and zip()", "Why prefer enumerate() and zip() over range(len(x))?", "enumerate(seq, start=0) cleanly yields (index, item) pairs without manual indexing. zip(a, b, strict=True) iterates multiple iterables in parallel (strict=True in Python 3.10+ catches length mismatches instead of silently truncating)."],
  ["common", "Easy", "Truthy and falsy values", "Which built-in values evaluate to False in Python?", "None, False, numeric zeros (0, 0.0, 0j, Decimal(0), Fraction(0)), and empty sequences/collections ('', b'', [], (), {}, set(), range(0)), plus custom objects whose __bool__() returns False or __len__() returns 0."],
  ["common", "Easy", "f-strings and debug syntax", "What advantages do f-strings offer over .format() and % formatting?", "f-strings evaluate expressions inline at runtime, are faster, support format specs (f'{val:.2f}'), and support Python 3.8+ self-documenting debug syntax f'{user=}' which prints user='alice'. Python 3.12+ relaxed quote nesting and backslash limits inside f-strings."],
  ["common", "Easy", "Virtual environments (venv, poetry, uv)", "Why are virtual environments essential in Python projects?", "They isolate per-project site-packages and Python interpreters so conflicting dependency versions across apps do not break the system Python. Tools like venv, pip-tools, Poetry, and uv pair environments with lockfiles for reproducible builds."],
  ["common", "Easy", "if __name__ == '__main__':", "Why do Python scripts include if __name__ == '__main__':?", "When a module is executed directly, Python sets __name__ to '__main__'. When imported by another module, __name__ is the module's import path. Guarding CLI/entry logic prevents unintended side effects during imports or pytest collection."],
  ["common", "Easy", "Exception else and finally clauses", "Explain how try / except / else / finally execute.", "try runs protected code; except handles matching exceptions; else runs ONLY if try raised no exception (keeping non-risky follow-up code outside except); finally always runs for cleanup even on return or unhandled exceptions."],
  ["common", "Easy", "Modules vs packages", "What distinguishes a Python module from a package?", "A module is a single .py file. A package is a directory containing modules (regular packages include __init__.py; namespace packages in PEP 420 omit __init__.py and can span multiple directories on sys.path)."],
  ["common", "Easy", "Slicing syntax and negative indices", "How does Python sequence slicing `seq[start:stop:step]` behave with negative indices, out-of-bounds endpoints, and negative step values?", "start is inclusive, stop is exclusive, and out-of-bounds slice indices do not raise IndexError. Negative indices count from the end (-1 is last). Negative step reverses traversal (seq[::-1]). Slicing a list returns a shallow copy."],
  ["common", "Medium", "Python GIL (Global Interpreter Lock)", "What is the GIL and how does it affect concurrency?", "In standard CPython, the GIL is a mutex allowing only one thread to execute Python bytecode at a time to protect reference counts. It does not hurt I/O-bound threads (the GIL is released during blocking I/O and many C extensions), but limits CPU-bound threading—use multiprocessing, C extensions, or Python 3.13+ experimental free-threaded builds."],
  ["common", "Medium", "Threading vs Multiprocessing vs Asyncio", "How do you choose between asyncio, threading, and multiprocessing?", "Use asyncio for high-concurrency I/O with async libraries (FastAPI, httpx, asyncpg). Use threading for moderate blocking I/O with legacy sync libraries (requests, boto3). Use multiprocessing (or ProcessPoolExecutor) to bypass the GIL for CPU-bound work across multiple cores."],
  ["common", "Medium", "Asyncio event loop basics", "How does Python's asyncio cooperative multitasking work?", "A single thread runs an event loop switching between coroutines whenever one hits await on an I/O future or task. Because switching is cooperative, any synchronous CPU loop or blocking call (time.sleep, requests.get) stalls every other concurrent task on that loop."],
  ["common", "Medium", "asyncio.gather vs asyncio.TaskGroup", "Compare `asyncio.gather()` with Python 3.11+ `asyncio.TaskGroup`, especially around error propagation, sibling task cancellation, and structured concurrency.", "gather() runs awaitables concurrently and returns results in order, optionally returning exceptions via return_exceptions=True, though unhandled errors do not automatically cancel siblings. TaskGroup implements structured concurrency: on exiting the async with block all tasks finish, and if one raises, siblings are cancelled and errors surface as an ExceptionGroup."],
  ["common", "Medium", "Dataclasses vs NamedTuple vs TypedDict", "Compare `@dataclass`, `NamedTuple`, and `TypedDict` in Python—how do they differ in mutability, runtime overhead, memory usage, and type checking?", "@dataclass generates __init__, __repr__, __eq__, supports mutability/frozen=True, defaults, and slots=True. NamedTuple is an immutable tuple subclass with named fields and low memory overhead. TypedDict is strictly a static typing shape for plain runtime dicts (zero wrapper overhead)."],
  ["common", "Medium", "Pydantic v2 vs dataclasses", "Why does FastAPI rely on Pydantic instead of plain dataclasses?", "Pydantic v2 (core written in Rust) performs runtime validation, type coercion, JSON schema generation (OpenAPI), serialization, custom validators (@field_validator, @model_validator), and detailed error reporting. Plain dataclasses only store attributes without validating incoming HTTP payloads."],
  ["common", "Medium", "FastAPI Dependency Injection (Depends)", "How does FastAPI's Depends() work and what features does it provide?", "Depends() declares callable dependencies resolved per request (cached within a single request by default unless use_cache=False). Dependencies can be async, nested, or yield-based for setup/teardown (e.g., DB session closing), and cleanly overridden in tests via app.dependency_overrides."],
  ["common", "Medium", "FastAPI async def vs def path operations", "How does FastAPI execute def vs async def endpoints differently?", "async def routes run directly on the main asyncio event loop (never run blocking calls directly inside them). Plain def routes are automatically executed in an external AnyIO threadpool so blocking libraries like sync SQLAlchemy or requests do not freeze the event loop."],
  ["common", "Medium", "FastAPI BackgroundTasks vs Celery", "When is FastAPI BackgroundTasks sufficient vs a task queue like Celery?", "BackgroundTasks runs lightweight post-response jobs in the same app process/memory (e.g., sending a quick audit log). It lacks persistence, retries, scheduling, dead-letter queues, or crash survival—use Celery, ARQ, Dramatiq, or Temporal for durable or heavy background jobs."],
  ["common", "Medium", "FastAPI lifespan vs startup/shutdown events", "How does FastAPI manage startup and shutdown resources cleanly?", "Use an @asynccontextmanager lifespan(app) function passed to FastAPI(lifespan=lifespan). Initialize DB pools, HTTP clients, or ML models before yield and close them after yield. Deprecated @app.on_event hooks were replaced by lifespan."],
  ["common", "Medium", "Django Request-Response Lifecycle", "Trace an HTTP request through Django from WSGI/ASGI to response.", "Web server forwards request to WSGI/ASGI handler -> Middleware process_request chain in order -> URL resolver matches urlpatterns -> View executes (with ORM/business logic) -> Response/Template rendered -> Middleware unwinds in reverse order (handling exceptions) -> Server returns HTTP response."],
  ["common", "Medium", "Django select_related vs prefetch_related", "Explain the difference between select_related and prefetch_related.", "select_related follows single-valued relationships (ForeignKey, OneToOne) using a SQL JOIN in one query. prefetch_related handles multi-valued relationships (ManyToMany, reverse FK) by issuing a separate IN (...) query and joining results in Python, preventing row explosion while solving N+1."],
  ["common", "Medium", "Django QuerySet laziness and caching", "When does a Django QuerySet actually hit the database?", "QuerySets are lazy—building/chaining .filter()/.exclude() executes no SQL. Evaluation occurs on iteration, slicing with step/list(), len(), bool(), repr(), or fetching a single row. Once evaluated, results are cached on the QuerySet instance for reuse."],
  ["common", "Medium", "Django F() and Q() expressions", "When should you use F() and Q() objects in Django ORM?", "Q() combines complex WHERE clauses using OR (|), AND (&), and NOT (~). F() references database column values directly inside SQL (e.g., F('balance') - 10), enabling atomic race-free updates without loading objects into Python memory."],
  ["common", "Medium", "Django signals caveats", "What are the benefits and risks of Django signals?", "Signals (post_save, pre_delete) decouple reusable apps for notifications or cache hooks. Risks include hidden control flow, hard-to-trace side effects, bulk_create()/QuerySet.update() bypassing save signals, and running before transaction commit unless wrapped in transaction.on_commit()."],
  ["common", "Medium", "Django atomic transactions", "How does `@transaction.atomic` behave in Django, including nested savepoints, rollback semantics, and safely triggering side effects like emails?", "It wraps the block in a DB transaction; nested atomic blocks use SQL savepoints. Exceptions leaving the block trigger rollback (catching DatabaseError inside without exiting can leave PostgreSQL in an aborted state). Pair side effects like emails with transaction.on_commit()."],
  ["common", "Medium", "Django Migrations best practices", "How do you safely evolve schemas with Django migrations in production?", "Use expand-and-contract steps: add nullable columns first, deploy code writing both, backfill via data migration in chunks, then add NOT NULL/constraints (avoid locking large PostgreSQL tables). Squash old migrations periodically and never edit applied production migrations."],
  ["common", "Medium", "Django Middleware vs DRF Permissions", "Where does authentication/authorization belong in Django REST Framework?", "Middleware runs globally for every request (security headers, CORS, request ID, tenant lookup). DRF Authentication identifies the user (JWT/session) and DRF Permissions enforce endpoint- and object-level access right inside APIView after URL routing and before view logic."],
  ["common", "Medium", "collections module essentials", "Name five useful types in Python's collections module.", "defaultdict (missing key factory), Counter (frequency multisets), deque (O(1) appends/pops from both ends), namedtuple (lightweight record tuple), and ChainMap (layered dict view without copying)."],
  ["common", "Medium", "itertools essentials", "What are some high-leverage functions in itertools?", "islice (slice iterators lazily), chain/chain.from_iterable (concatenate iterables), groupby (group consecutive equal keys—requires pre-sorting), product/permutations/combinations (combinatorics), and batched (Python 3.12+, chunk iterables lazily)."],
  ["common", "Medium", "functools.lru_cache vs cache", "How do `@functools.lru_cache` and `@functools.cache` differ in eviction behavior, memory risk, and `typed=True` handling?", "@lru_cache(maxsize=128) memoizes hashable arguments with Least Recently Used eviction (pass typed=True to distinguish 1 vs 1.0). @cache (Python 3.9+) is equivalent to maxsize=None (unbounded)—never use it on dynamic user inputs or you will leak memory."],
  ["common", "Medium", "Typing: Union, Optional, Protocol, Generics", "Explain Python's modern typing constructs introduced across Python 3.10–3.12, including union syntax (`|`), `Optional`, `Protocol`, and PEP 695 generics.", "X | Y replaces Union[X, Y]; X | None replaces Optional[X]. Protocol enables structural subtyping (static duck typing). PEP 695 (Python 3.12) lets you write def first[T](xs: list[T]) -> T directly without manual TypeVar boilerplate."],
  ["common", "Medium", "TypeVar vs Protocol vs ABC", "When would you choose Protocol over ABC (Abstract Base Class)?", "ABC requires explicit inheritance (nominal typing) and can enforce instantiation checks at runtime. Protocol uses structural typing: any class defining the required methods/attributes satisfies it without inheriting from it—great for decoupling third-party code and typing callbacks/adapters."],
  ["common", "Medium", "pytest fixtures and scopes", "How do pytest fixtures work and what scopes exist?", "Fixtures inject setup/teardown dependencies via function parameter names (yield handles teardown). Scopes are function (default), class, module, package, and session. Higher scopes save expensive setup (e.g., DB container) while risking cross-test state leaks if mutated."],
  ["common", "Medium", "pytest parametrize and markers", "How do @pytest.mark.parametrize and custom markers improve test suites?", "parametrize generates distinct test cases per input/expected tuple with clear IDs and isolated failures. Custom markers (@pytest.mark.integration, skip, xfail) let CI run fast unit tests separately from slow DB or external API suites via -m."],
  ["common", "Medium", "unittest.mock patch target rule", "Where should you patch() when mocking in Python tests?", "Always patch where the object is looked up (imported and used), NOT where it is originally defined. If views.py does 'from service import fetch', patch 'views.fetch' rather than 'service.fetch', because views already bound its own reference."],
  ["common", "Medium", "Python __slots__", "What does __slots__ do and when should you use it?", "__slots__ replaces each instance's dynamic __dict__ with a fixed C-struct-like descriptor layout, cutting per-instance memory significantly and speeding attribute access. Tradeoffs: blocks arbitrary dynamic attributes unless __dict__ is listed and complicates multiple inheritance."],
  ["common", "Medium", "Iterator protocol vs Iterable", "Explain the difference between an Iterable and an Iterator.", "An Iterable implements __iter__() returning an Iterator (or legacy __getitem__). An Iterator implements both __iter__() (returning self) and __next__() (returning next item or raising StopIteration). Iterators are single-pass and exhausted once consumed."],
  ["common", "Medium", "property decorator", "Why use @property instead of Java-style getters/setters?", "@property keeps clean attribute syntax (obj.price) while letting you add validation, lazy computation, or read-only enforcement later without breaking callers' public API."],
  ["common", "Medium", "Duck typing and EAFP vs LBYL", "Contrast EAFP with LBYL in idiomatic Python.", "LBYL (Look Before You Leap) checks preconditions first (if k in d: v = d[k]), which can cause TOCTOU races and extra lookups. EAFP (Easier to Ask for Forgiveness than Permission) uses try/except (try: v = d[k] except KeyError: ...), which is atomic and faster on the happy path."],
  ["common", "Medium", "Generator send(), throw(), and yield from", "What do yield from and generator.send() do?", "yield from subgen delegates iteration, sent values, exceptions, and return value directly to a subgenerator. gen.send(val) resumes a generator and supplies val as the result of the suspended yield expression—forming the foundation of Python coroutines."],
  ["common", "Medium", "Exception chaining (raise ... from ...)", "What is the difference between raise NewErr from err and raise NewErr from None?", "raise NewErr from err sets __cause__ to preserve the explicit root cause traceback. raise NewErr from None suppresses noisy lower-level context when raising a cleaner public API error. Bare raise re-raises the active exception preserving its original traceback."],
  ["common", "Medium", "Circular imports in Python", "What causes circular imports and how do you resolve them?", "When module A imports module B at top level while B imports A before finishing initialization, partially defined names trigger ImportError or AttributeError. Fix by refactoring shared contracts into a third module, using TYPE_CHECKING blocks for type annotations, or deferring an import inside a function."],
  ["common", "Medium", "Logging best practices in Python", "How should you configure logging in Python services?", "Use module-level loggers (logger = logging.getLogger(__name__)), pass lazy %s formatting or structured JSON extras instead of eager f-strings (when disabled), include request/correlation IDs via contextvars, avoid logging secrets/PII, and use logger.exception() inside except blocks."],
  ["common", "Medium", "pathlib vs os.path", "Why is `pathlib.Path` generally preferred over `os.path` in modern Python codebases? Give practical examples of its advantages.", "pathlib provides an object-oriented, cross-platform API with / joining, clean helpers (.parent, .stem, .suffix, .read_text(), .glob()), and better readability than nested os.path string calls."],
  ["common", "Medium", "match / case structural pattern matching", "How does Python 3.10+ match/case differ from a C switch statement?", "match/case performs structural pattern matching—destructuring sequences, dicts, dataclasses, and classes with optional guard clauses (if cond). It binds matched names and does not fall through like C switch statements."],
  ["common", "Medium", "FastAPI OAuth2PasswordBearer and JWT", "How is stateless JWT authentication wired in FastAPI?", "A dependency using OAuth2PasswordBearer extracts the Bearer token from Authorization headers, decodes and verifies signature/exp/iss/aud via PyJWT, validates required claims/scopes, and returns the current user object—raising HTTP 401 with WWW-Authenticate on failure."],
  ["common", "Medium", "WSGI vs ASGI", "Compare WSGI and ASGI web server interfaces.", "WSGI (Gunicorn + Django/Flask sync) handles one request per worker thread synchronously and cannot natively support WebSockets or long-lived SSE efficiently. ASGI (Uvicorn + FastAPI/Django async) is async-native, supporting HTTP/2, WebSockets, streaming, and thousands of concurrent I/O connections."],
  ["common", "Medium", "SQLAlchemy 2.0 AsyncSession", "What must you watch out for when using SQLAlchemy AsyncSession?", "Lazy relationship loading raises MissingGreenlet because implicit I/O cannot occur inside attribute access; always use eager loading (selectinload/joinedload) or explicit queries. Never share a single AsyncSession concurrently across asyncio.gather tasks."],
  ["common", "Hard", "CPython memory management & reference counting", "How does CPython combine reference counting with cyclic GC?", "Every PyObject tracks ob_refcnt; when it drops to 0, it is freed immediately (deterministic for acyclic objects). A generational mark-and-sweep GC (gen 0/1/2) runs periodically to detect and collect unreachable reference cycles among container objects."],
  ["common", "Hard", "Descriptor protocol", "How do Python descriptors power properties, methods, and ORMs?", "A descriptor implements __get__, __set__, or __delete__. Data descriptors (__set__ or __delete__) take priority over instance __dict__, whereas non-data descriptors (only __get__, like functions) yield to instance __dict__. This powers methods (self binding), @property, @classmethod, @staticmethod, and Django/SQLAlchemy fields."],
  ["common", "Hard", "Metaclasses and __init_subclass__", "What is a metaclass and when is __init_subclass__ a better choice?", "A metaclass (subclass of type) constructs class objects themselves via __new__/__init__ (e.g., Django ModelBase, ABCMeta). For most plugin-registration or subclass validation tasks, Python 3.6+ __init_subclass__ is far simpler, composable, and avoids metaclass conflicts."],
  ["common", "Hard", "Method Resolution Order (MRO) and C3", "How does Python resolve method lookup under multiple inheritance?", "Python computes a deterministic linear order (Class.__mro__) using C3 linearization, preserving local precedence order and monotonicity (subclasses always precede bases). super() follows the NEXT class in the caller's instance MRO—not necessarily its lexical parent."],
  ["common", "Hard", "contextvars vs threading.local", "Why does async Python require contextvars instead of threading.local?", "In asyncio, thousands of concurrent coroutines share one thread, so threading.local mixes request state across coroutines. contextvars.ContextVar isolates state per asyncio Task (copied automatically when spawning child tasks), making it safe for trace IDs and DB contexts."],
  ["common", "Hard", "Global Interpreter Lock free-threading (PEP 703)", "What changes in Python 3.13's free-threaded (--disable-gil) build?", "PEP 703 introduces biased reference counting, deferred reference counting for immortals/modules, per-object locks, and a thread-safe mimalloc allocator so threads can run Python bytecode truly in parallel on multiple cores—requiring C extensions to declare compatibility or re-enable the GIL."],
  ["common", "Hard", "Integer and String interning in CPython", "Which ints and strings does CPython intern automatically?", "CPython preallocates small integers in [-5, 256] as singletons. Short identifier-like strings (and compile-time literals folded inside a code object) are often interned, though you must never rely on is for equality because dynamic runtime strings may not be interned."],
  ["common", "Hard", "Async generator cleanup and aclose()", "What happens if an async generator is not exhausted or closed explicitly?", "Because cleanup relies on garbage collection timing, open resources (DB cursors, HTTP streams) inside an async generator may stay open until loop shutdown or raise RuntimeError. Always wrap iteration in contextlib.aclosing(agen) or call await agen.aclose() in finally."],
  ["common", "Hard", "Django select_for_update and skip_locked", "How do you build a safe DB-backed job claimer in Django ORM?", "Inside transaction.atomic(), query pending rows with .select_for_update(skip_locked=True).first() (PostgreSQL/MySQL 8+). Multiple workers skip already-locked rows instead of blocking, preventing duplicate job processing without a separate broker."],
  ["common", "Hard", "Monkeypatching and Python data model mutability", "What happens when you mutate a class attribute vs an instance attribute?", "Reading looks up instance __dict__, then class __dict__, then MRO bases. Assigning obj.x = val writes to instance __dict__ (shadowing the class attribute). Mutating a mutable class attribute in place (obj.items.append(1)) mutates the shared list visible to every instance."],

  // ==================== PATTERN (74) ====================
  ["pattern", "Easy", "Grouping items with defaultdict(list)", "How do you group records by a key in Python without KeyError checks?", "Create groups = defaultdict(list) and loop calling groups[item.dept].append(item). For plain dicts, d.setdefault(k, []).append(item) also works though defaultdict avoids allocating unused lists."],
  ["pattern", "Easy", "Counting frequencies with Counter", "How do you find the top 3 most common words in a list?", "Use Counter(words).most_common(3). Counter handles counting in C speed, supports multiset arithmetic (+, -, &), and returns 0 instead of KeyError for missing keys."],
  ["pattern", "Easy", "Merging dicts with | operator", "How do you cleanly merge two dicts in Python 3.9+ without mutating either?", "Use merged = defaults | overrides (right side wins on key collisions), or overrides_in_place |= defaults for in-place updates."],
  ["pattern", "Easy", "Dictionary dispatch instead of if/elif", "How do you replace a long if/elif chain mapping action names to handlers?", "Map string keys to callables: HANDLERS = {'create': handle_create, 'delete': handle_delete}, then look up handler = HANDLERS.get(action, handle_unknown) and call handler(payload)."],
  ["pattern", "Easy", "Unpacking and star assignment", "How do you split a list into head, middle, and tail concisely?", "Write first, *middle, last = items. Python assigns the first and last elements and packs everything between into the list middle (empty if only two items)."],
  ["pattern", "Easy", "Walrus operator := in loops and comprehensions", "Where does the walrus operator (:=) eliminate duplicate work or boilerplate?", "Inside while loops (while chunk := f.read(8192): process(chunk)) and comprehensions ([y for x in data if (y := transform(x)) is not None]), computing an expression once while binding it."],
  ["pattern", "Easy", "Multi-key sorting with tuple keys", "How do you sort users by role priority ascending, then age descending?", "Use sorted(users, key=lambda u: (ROLE_ORDER[u.role], -u.age)). For non-numeric descending keys, run two stable sorts in reverse order of priority (secondary key first)."],
  ["pattern", "Easy", "Deduplicating while preserving order", "How do you remove duplicates from a list while preserving first-seen order?", "Use list(dict.fromkeys(items)). Since Python 3.7 dicts preserve insertion order, this runs in O(n) time—much cleaner and faster than manual seen-sets for hashable items."],
  ["pattern", "Easy", "Flattening nested lists", "How do you flatten a list of lists cleanly in Python?", "Use itertools.chain.from_iterable(nested) (lazy iterator) or list(chain.from_iterable(nested)) or nested comprehension [x for row in nested for x in row]."],
  ["pattern", "Easy", "Chunking an iterable into batches", "How do you iterate over a large list or generator in fixed-size chunks?", "In Python 3.12+ use itertools.batched(iterable, 100). On earlier versions, write a generator using itertools.islice(it, size) repeatedly until empty."],
  ["pattern", "Easy", "Guard clauses and early returns", "How do you flatten deeply nested conditionals in Python functions?", "Invert preconditions and return/raise early (if not user: return None; if not user.active: raise PermissionError), leaving the happy path unindented at the function's base level."],
  ["pattern", "Easy", "Context manager via @contextmanager", "How do you write a lightweight custom resource manager without defining a class?", "Decorate a generator with @contextlib.contextmanager: acquire before yield, yield the resource, and release inside a finally block after yield so exceptions still trigger cleanup."],
  ["pattern", "Easy", "Parameterized decorator pattern", "How do you write a decorator that accepts arguments like @retry(times=3)?", "Use three nested levels: outer def retry(times=3) returns decorator(fn), which wraps fn with @functools.wraps(fn) inside wrapper(*args, **kwargs) calling fn up to times."],
  ["pattern", "Easy", "Alternative constructor with @classmethod", "How do you support creating a class from dicts, JSON, or env vars?", "Add @classmethod def from_dict(cls, data: dict) -> Self: return cls(...). Using cls instead of hardcoding the class name keeps subclasses working cleanly."],
  ["pattern", "Easy", "Default factory in dataclass", "How do you safely give a @dataclass a mutable default list or dict?", "Use field(default_factory=list) rather than items: list = [] (which raises ValueError in dataclasses to prevent shared mutable defaults across instances)."],
  ["pattern", "Easy", "Frozen dataclass value object", "How do you model an immutable hashable value object like Money?", "Use @dataclass(frozen=True, slots=True), validate invariants in __post_init__ (using object.__setattr__ if normalizing), and return new instances from operations."],
  ["pattern", "Easy", "Suppressing expected exceptions cleanly", "How do you ignore FileNotFoundError concisely when deleting a temp file?", "Use with contextlib.suppress(FileNotFoundError): path.unlink()—far more explicit and readable than try/except FileNotFoundError: pass."],
  ["pattern", "Easy", "Conditional ExitStack for dynamic resources", "How do you open a variable number of files safely in a single with block?", "Use with contextlib.ExitStack() as stack: files = [stack.enter_context(open(p)) for p in paths]. All opened files close in LIFO order even if the 4th open fails."],
  ["pattern", "Easy", "Enum with StrEnum (Python 3.11+)", "How do you define JSON-serializable string enums cleanly?", "Subclass enum.StrEnum: class Role(StrEnum): ADMIN = 'admin'; USER = 'user'. Members compare equal to strings and serialize cleanly in JSON/FastAPI OpenAPI schemas."],
  ["pattern", "Easy", "Generator pipeline chaining", "How do you parse a 10GB log file without loading it into RAM?", "Compose lazy generator stages: lines = (line for line in open(path)), errors = (l for l in lines if 'ERROR' in l), parsed = (parse(l) for l in errors), keeping memory O(1) across the pipeline."],
  ["pattern", "Medium", "Strategy pattern using first-class functions", "How do you implement Strategy in Python without boilerplate classes?", "Since functions are first-class objects, define plain callables matching a Protocol or Callable type signature and pass them as parameters or look them up in a dict."],
  ["pattern", "Medium", "Plugin registry with __init_subclass__", "How do you auto-register subclasses (like parsers or exporters) without metaclasses?", "Define def __init_subclass__(cls, format_name=None, **kwargs): super().__init_subclass__(**kwargs); if format_name: REGISTRY[format_name] = cls on the base class."],
  ["pattern", "Medium", "Single-dispatch generic functions", "How do you dispatch behavior cleanly based on an argument's runtime type?", "Decorate a base handler with @functools.singledispatch and register type-specific handlers with @func.register(MyType), avoiding growing isinstance() if/elif chains."],
  ["pattern", "Medium", "Sentinel object pattern", "How do you distinguish an omitted argument from an explicit None?", "Create _MISSING = object() at module level and set def update(val: int | None | object = _MISSING): if val is not _MISSING: ...—safe even when None is a valid explicit value."],
  ["pattern", "Medium", "Asyncio Semaphore concurrency limiting", "How do you fetch 1,000 URLs concurrently while capping active requests to 20?", "Create sem = asyncio.Semaphore(20). Inside each coroutine use async with sem: return await client.get(url) and run tasks with asyncio.TaskGroup or gather."],
  ["pattern", "Medium", "Asyncio Producer-Consumer with Queue", "How do you decouple async producers from worker tasks with backpressure?", "Create queue = asyncio.Queue(maxsize=100). Producers await queue.put(item); workers loop calling item = await queue.get(), process in try/finally calling queue.task_done(). Shut down with await queue.join() and cancel workers (or send sentinels)."],
  ["pattern", "Medium", "Asyncio timeout handling", "How do you bound an awaited operation with a timeout in Python 3.11+?", "Use async with asyncio.timeout(2.5): data = await fetch_data(). Unlike asyncio.wait_for, it naturally wraps multiple awaited steps inside one shared deadline and raises TimeoutError cleanly."],
  ["pattern", "Medium", "Running blocking code safely in asyncio", "How do you call a synchronous library (boto3/Pillow) inside FastAPI async def?", "Offload it with await asyncio.to_thread(blocking_fn, arg1) (uses default ThreadPoolExecutor) or loop.run_in_executor(process_pool, cpu_fn, arg) for CPU-bound work so the event loop stays responsive."],
  ["pattern", "Medium", "Bounded LRU cache with TTL", "Why isn't @lru_cache enough for caching API responses in FastAPI?", "@lru_cache has no time-based expiration (TTL), is per-process, and never caches across async coroutines properly (caching a coroutine object breaks on second await!). Use cachetools.TTLCache, async-lru, or Redis for TTL caching."],
  ["pattern", "Medium", "FastAPI Request-Scoped DB Session (yield dep)", "How do you guarantee a SQLAlchemy session closes after every FastAPI request?", "Write async def get_db(): async with SessionLocal() as session: try: yield session; await session.commit() except Exception: await session.rollback(); raise (or commit explicitly in service methods and always close via async with)."],
  ["pattern", "Medium", "FastAPI reusable auth & role dependency", "How do you enforce RBAC cleanly across FastAPI routers?", "Define a factory class/closure def require_role(*roles): async def dep(user=Depends(get_current_user)): if user.role not in roles: raise HTTPException(403); return user; return dep and attach it via dependencies=[Depends(require_role('admin'))]."],
  ["pattern", "Medium", "FastAPI shared httpx.AsyncClient via lifespan", "Why shouldn't you create httpx.AsyncClient() inside every FastAPI route?", "Creating a client per request skips TCP/TLS connection pooling and exhausts sockets under load. Instantiate one AsyncClient inside FastAPI's lifespan context, store on app.state.http, and inject via Depends."],
  ["pattern", "Medium", "FastAPI Pydantic BaseSettings pattern", "How do you validate environment variables at startup in FastAPI?", "Subclass pydantic_settings.BaseSettings with typed fields (database_url: PostgresDsn, debug: bool = False), load once with @lru_cache def get_settings(): return Settings(), and fail fast if required vars are missing or malformed."],
  ["pattern", "Medium", "FastAPI response_model filtering pattern", "How do you prevent accidentally leaking password hashes or internal fields?", "Define separate UserCreate, UserUpdate, and UserPublic Pydantic models and set response_model=UserPublic (or return type annotation -> UserPublic) so FastAPI strips undeclared fields automatically."],
  ["pattern", "Medium", "FastAPI error handler & Problem Details", "How do you map custom domain exceptions to structured HTTP responses?", "Register @app.exception_handler(OrderNotFoundError) returning JSONResponse(status_code=404, content={'code': 'ORDER_NOT_FOUND', 'detail': str(exc), 'request_id': req_id})—keeping route handlers free of try/except boilerplate."],
  ["pattern", "Medium", "FastAPI streaming large CSV/NDJSON responses", "How do you export 500,000 rows from FastAPI without spiking container RAM?", "Yield encoded chunks lazily from a generator/async generator and return StreamingResponse(gen(), media_type='text/csv', headers={'Content-Disposition': 'attachment; filename=export.csv'})."],
  ["pattern", "Medium", "FastAPI dependency override in pytest", "How do you swap DB sessions or external APIs in FastAPI tests?", "Set app.dependency_overrides[get_db] = override_get_db inside a pytest fixture, run TestClient/httpx.AsyncClient(ASGITransport(app=app)), and clear app.dependency_overrides.clear() during teardown."],
  ["pattern", "Medium", "Pydantic v2 discriminated union pattern", "How do you validate polymorphic event payloads cleanly in FastAPI?", "Define Literal['email'] / Literal['sms'] type tags on each model and type the field as Annotated[EmailEvent | SmsEvent, Field(discriminator='kind')]. Pydantic dispatches O(1) directly to the matching model with crisp errors."],
  ["pattern", "Medium", "Django fat models / service layer pattern", "How do you keep Django views thin and business logic testable?", "Keep views/serializers strictly for HTTP parsing and serialization. Place multi-model workflows, external API calls, and transaction boundaries in a dedicated services.py module (and complex reads in selectors.py)."],
  ["pattern", "Medium", "Django Custom QuerySet & Manager pattern", "How do you keep reusable ORM filters DRY and chainable?", "Define class OrderQuerySet(models.QuerySet) with methods like .active() and .paid(), attach via objects = OrderQuerySet.as_manager() so calls compose as Order.objects.active().paid()."],
  ["pattern", "Medium", "Django atomic increment with F()", "How do you decrement product stock safely under concurrent requests?", "Execute updated = Product.objects.filter(id=pid, stock__gte=qty).update(stock=F('stock') - qty). If updated == 0, raise OutOfStockError—atomic in SQL with zero read-modify-write race."],
  ["pattern", "Medium", "Django post-commit side effect pattern", "How do you avoid sending Celery tasks or emails for rolled-back transactions?", "Wrap enqueue calls in transaction.on_commit(lambda: send_receipt.delay(order.id)) inside @transaction.atomic. The task fires ONLY after PostgreSQL commits the row."],
  ["pattern", "Medium", "Django Prefetch object pattern", "How do you avoid loading unneeded rows when using prefetch_related?", "Pass Prefetch('comments', queryset=Comment.objects.filter(approved=True).select_related('author'), to_attr='approved_comments') to filter and nest eager loads in one step."],
  ["pattern", "Medium", "Django iterator(chunk_size) for huge scans", "How do you scan millions of Django rows without caching them all in RAM?", "Call Model.objects.all().iterator(chunk_size=2000) (server-side cursor on Postgres) to process rows incrementally and skip QuerySet's internal result cache."],
  ["pattern", "Medium", "Django bulk_create and bulk_update batching", "How do you insert or update 50,000 Django objects efficiently?", "Use bulk_create(objs, batch_size=1000, ignore_conflicts=True) or bulk_update(objs, ['status'], batch_size=1000) instead of calling .save() in a loop."],
  ["pattern", "Medium", "Django Subquery and OuterRef pattern", "How do you annotate each user with their latest order status in one SQL query?", "Define latest = Order.objects.filter(user=OuterRef('pk')).order_by('-created_at') and annotate User.objects.annotate(last_status=Subquery(latest.values('status')[:1]))."],
  ["pattern", "Medium", "Django keyset pagination pattern", "How do you paginate huge feeds without slow OFFSET scans?", "Filter with cursor (created_at, id) tuples ordered DESC using LIMIT N+1 (fetch one extra row to determine has_next), indexed on (created_at DESC, id DESC)."],
  ["pattern", "Medium", "Django soft-delete vs hard-delete pattern", "How do you implement soft deletes safely without breaking unique constraints?", "Add deleted_at = DateTimeField(null=True, db_index=True), use a partial UniqueConstraint(fields=['email'], condition=Q(deleted_at__isnull=True)), and expose separate active vs all_objects managers."],
  ["pattern", "Medium", "Celery idempotent task with exponential retry", "How do you design reliable Celery background tasks?", "Pass primitive IDs (not ORM objects), set acks_late=True, autoretry_for=(TransientError,), retry_backoff=True, retry_jitter=True, max_retries=5, and guard side effects with an idempotency key."],
  ["pattern", "Medium", "Circuit breaker / graceful fallback pattern", "How do you prevent slow external APIs from cascading across Python workers?", "Track consecutive failures and error rate in Redis/memory; once open, fail fast to a cached/default response until a cooldown expires, paired with strict connect/read timeouts on every HTTP call."],
  ["pattern", "Medium", "Exponential backoff with jitter", "How do you retry transient HTTP 429/503 calls cleanly?", "Use tenacity @retry(stop=stop_after_attempt(4), wait=wait_random_exponential(multiplier=0.5, max=10), retry=retry_if_exception_type(httpx.TransportError)) rather than hand-rolled sleep loops."],
  ["pattern", "Medium", "Structured logging with structlog + contextvars", "How do you propagate request_id automatically into every Python log line?", "Bind request_id via structlog.contextvars.bind_contextvars(request_id=rid) inside ASGI/WSGI middleware (clearing on request start) so every nested logger call emits JSON with request_id automatically."],
  ["pattern", "Medium", "Transactional Outbox pattern in Django/FastAPI", "How do you publish domain events reliably alongside DB changes?", "Insert an OutboxEvent row inside the same DB transaction as the business mutation. A separate worker polls unpublished rows using SELECT ... FOR UPDATE SKIP LOCKED, publishes to Kafka/RabbitMQ, and marks them published."],
  ["pattern", "Medium", "Adapter pattern with Protocol", "How do you isolate Stripe/S3/OpenAI SDKs in Python services?", "Define a typing.Protocol (e.g., StorageBackend with put/get/delete). Inject concrete S3Storage in prod and InMemoryStorage in pytest—no ABC inheritance required."],
  ["pattern", "Medium", "Factory pattern for pytest fixtures", "How do you handle tests needing multiple customized User instances?", "Return a builder closure from a fixture: @pytest.fixture def make_user(db): def _make(**kw): return User.objects.create(**defaults | kw); return _make."],
  ["pattern", "Medium", "Freezing time in Python tests", "How do you test token expiry or billing windows deterministically?", "Use time-machine or freezegun (@travel('2026-01-01 00:00:00Z')) or inject a Clock callable dependency (now: Callable[[], datetime] = lambda: datetime.now(UTC))—never use real time.sleep()."],
  ["pattern", "Medium", "Testing async code with pytest-asyncio", "How do you write reliable async pytest tests?", "Use @pytest.mark.asyncio (or asyncio_mode = 'auto'), await coroutines directly, use AsyncClient(transport=ASGITransport(app=app)) for FastAPI, and ensure fixtures share the proper event loop scope."],
  ["pattern", "Medium", "Contract validation with respx / responses", "How do you unit-test httpx clients without hitting the real internet?", "Use respx to mock HTTP routes/status codes/timeouts at the transport layer and assert outbound headers, query params, and retry behavior."],
  ["pattern", "Medium", "WeakValueDictionary cache pattern", "How do you avoid keeping unused heavy objects alive in an in-memory cache?", "Store values in weakref.WeakValueDictionary when callers hold strong references to active items; once callers drop them, GC reclaims the entries automatically without leaks."],
  ["pattern", "Medium", "Immutable global config via MappingProxyType", "How do you expose a read-only module-level dict?", "Wrap constants in types.MappingProxyType(raw_dict) so callers can read/iterate normally while accidental assignment raises TypeError."],
  ["pattern", "Medium", "Two-phase temporary file atomic write", "How do you write a config or cache file without corrupting it on crash?", "Write to a temporary file in the same directory, flush() + os.fsync(), then atomically swap it into place with os.replace(tmp_path, target_path)."],
  ["pattern", "Medium", "Memory-mapped file scanning (mmap)", "How do you search very large read-only files quickly in Python?", "Use mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ) so the OS pages data lazily and avoids copying entire contents into Python buffers."],
  ["pattern", "Medium", "Thread-safe singleton via module", "What is the most Pythonic Singleton pattern?", "Simply instantiate the object once at module level (client = Client()) and import it wherever needed—Python's import lock guarantees thread-safe single execution per module."],
  ["pattern", "Medium", "Explicit __all__ public API pattern", "Why define __all__ in Python library modules?", "__all__ explicitly lists exported names for IDEs, docs, linters, and star-imports, signaling which functions/classes are public contract vs internal helpers."],
  ["pattern", "Hard", "Asyncio fan-out with TaskGroup & partial failure", "How do you choose between TaskGroup (fail-fast) and gather(return_exceptions=True)?", "Use TaskGroup when all subtasks are required—one failure cancels siblings cleanly and avoids wasted work. Use gather(..., return_exceptions=True) when partial results are acceptable (e.g., dashboard widgets where one failure degrades gracefully)."],
  ["pattern", "Hard", "Backpressure in streaming ASGI pipelines", "How do you prevent slow clients from buffering gigabytes in a FastAPI streamer?", "Await each yielded chunk directly from the upstream source (e.g., asyncpg cursor or httpx.stream) inside the generator; ASGI naturally awaits client drain between chunks instead of reading ahead into RAM."],
  ["pattern", "Hard", "Asyncio ProcessPoolExecutor hybrid pattern", "How do you handle CPU-heavy ML/PDF work inside an async FastAPI endpoint?", "Keep a bounded ProcessPoolExecutor created in lifespan and call await loop.run_in_executor(pool, cpu_work, payload) (with strict concurrency limit and timeouts) so the event loop never stalls and multiple cores are utilized."],
  ["pattern", "Hard", "Cooperative cancellation cleanup in asyncio", "How do you preserve cleanup logic when a Task is cancelled?", "Always handle asyncio.CancelledError properly: run cleanup in finally, re-raise CancelledError (never swallow it silently!), and wrap uninterruptible short teardown steps in asyncio.shield() if necessary."],
  ["pattern", "Hard", "Descriptor-based field validation", "How do you reuse attribute validation across many classes cleanly?", "Define a descriptor implementing __set_name__(self, owner, name), __get__, and __set__ storing validated values in instance.__dict__[self.name]—eliminating duplicate @property boilerplate."],
  ["pattern", "Hard", "Dynamic proxy / lazy object wrapper", "How do you defer constructing an expensive client until its first attribute access?", "Implement __getattr__ (called only when normal lookup fails) to initialize the underlying object once and forward attributes—like Django's SimpleLazyObject (remember to handle copy/pickle/repr carefully)."],
  ["pattern", "Hard", "Rate limiter with Redis sliding window Lua", "How do you enforce distributed rate limiting across Gunicorn/Uvicorn workers?", "Run an atomic Redis Lua script maintaining per-tenant token bucket or sliding-window counters in one round-trip, returning HTTP 429 + Retry-After header when exhausted."],
  ["pattern", "Hard", "Django Zero-Downtime Expand-and-Contract", "How do you rename a heavily queried column on a 100M-row table safely?", "Phase 1: add new nullable column + deploy dual-write code reading old. Phase 2: backfill in small batched transactions. Phase 3: switch reads to new column. Phase 4: remove writes/old column in a separate later release."],
  ["pattern", "Hard", "SQLAlchemy Unit of Work + Repository", "How do you keep domain services decoupled from SQLAlchemy queries?", "Wrap DB operations in a Repository interface (get/add/list) sharing an injected Session/UnitOfWork context manager. Commit once at the use-case boundary so multiple repository calls succeed or roll back atomically."],
  ["pattern", "Hard", "Memory profiling with tracemalloc & memray", "How do you hunt down a growing memory leak in a long-running Python API?", "Take periodic tracemalloc snapshots (comparing snapshot2.compare_to(snapshot1, 'lineno')) or attach Memray in staging to capture native C + Python allocation flamegraphs and pinpoint retained objects (caches, unclosed sessions, circular refs with finalizers)."],

  // ==================== PREDICT_OUTPUT (74) ====================
  {
    section: "predict_output", difficulty: "Easy",
    title: "Mutable default argument trap",
    prompt: "What does this Python snippet print when `add()` is called twice without providing `bucket`?",
    code: "def add(x, bucket=[]):\n    bucket.append(x)\n    return bucket\n\nprint(add(1))\nprint(add(2))",
    answer: "[1]\n[1, 2]",
    explanation: "Default arguments are evaluated once at function definition time, so both calls share and mutate the same list object."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Small integer interning with is",
    prompt: "What does this CPython snippet print when comparing integers 256 and 257 with the `is` operator?",
    code: "a = 256\nb = 256\nc = 257\nd = 257\nprint(a is b, c is d)",
    answer: "True False",
    explanation: "CPython pre-caches integers in [-5, 256]. Larger ints created separately (not constant-folded on the same line/code object) may be distinct objects. Always use == for value comparison."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "List multiplication aliasing",
    prompt: "Predict the exact output printed after mutating a single cell of this multiplied nested list.",
    code: "grid = [[0] * 3] * 2\ngrid[0][1] = 9\nprint(grid)",
    answer: "[[0, 9, 0], [0, 9, 0]]",
    explanation: "Multiplying a list of lists copies references to the SAME inner list object, so mutating row 0 mutates row 1 too."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Augmented assignment list vs tuple",
    prompt: "What does this snippet print after performing augmented assignment `a += [3]` on a shared list reference?",
    code: "a = [1, 2]\nb = a\na += [3]\nprint(b)",
    answer: "[1, 2, 3]",
    explanation: "For mutable lists, += calls __iadd__ (in-place extend), so b sees the mutation. Contrast with a = a + [3], which creates a new list."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "bool is a subclass of int",
    prompt: "What is printed when adding booleans together and constructing a dictionary with `True`, `1`, and `1.0` keys?",
    code: "print(True + True, {True: 'a', 1: 'b', 1.0: 'c'})",
    answer: "2 {True: 'c'}",
    explanation: "bool subclasses int, so True == 1 == 1.0 and all share hash(1). Dict keeps the first key (True) and overwrites its value with 'c'."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Chained comparisons",
    prompt: "What boolean values are printed by these chained comparisons and the membership expression `(1 == 1) in [True]`?",
    code: "print(1 < 2 < 3, 1 < 3 < 2, (1 == 1) in [True])",
    answer: "True False True",
    explanation: "Python expands chained comparisons as (1 < 2) and (2 < 3). (1 == 1) is True, which is in [True]."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Negative floor division and modulo",
    prompt: "What does Python print for negative floor division `-7 // 2` and modulo `-7 % 2`?",
    code: "print(-7 // 2, -7 % 2)",
    answer: "-4 1",
    explanation: "Python's // floors toward negative infinity (-3.5 -> -4), and % always takes the sign of the divisor so (-4)*2 + 1 == -7."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "for ... else without break",
    prompt: "What gets printed when this `for ... else` loop finishes all iterations without hitting `break`?",
    code: "for i in range(3):\n    if i == 5:\n        break\nelse:\n    print('completed')",
    answer: "completed",
    explanation: "A loop's else clause runs if and only if the loop finishes normally without hitting break."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "for ... else with break",
    prompt: "What gets printed when this `for ... else` loop exits early via a `break` statement?",
    code: "for i in range(3):\n    if i == 1:\n        break\nelse:\n    print('completed')\nprint('after')",
    answer: "after",
    explanation: "Because break exited the loop, the else block is skipped."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Slice assignment mutating list",
    prompt: "What list contents are printed after assigning a shorter list `[9]` to the slice `nums[1:3]`?",
    code: "nums = [1, 2, 3, 4]\nnums[1:3] = [9]\nprint(nums)",
    answer: "[1, 9, 4]",
    explanation: "Slice assignment replaces the targeted range in-place with an iterable of any length."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Single-element tuple syntax",
    prompt: "What type names are printed for `x = (1)` versus `y = (1,)` in Python?",
    code: "x = (1)\ny = (1,)\nprint(type(x).__name__, type(y).__name__)",
    answer: "int tuple",
    explanation: "The trailing comma—not parentheses—creates a single-element tuple."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "try / except / else / finally flow",
    prompt: "What characters are printed when this `try / except / else / finally` block runs without raising an error?",
    code: "try:\n    x = 10 // 2\nexcept ZeroDivisionError:\n    print('E')\nelse:\n    print('L')\nfinally:\n    print('F')",
    answer: "L\nF",
    explanation: "No exception occurred, so except is skipped, else runs (L), and finally always runs (F)."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "finally return overrides try return",
    prompt: "What value does `fn()` return and print when both `try` and `finally` blocks contain `return` statements?",
    code: "def fn():\n    try:\n        return 1\n    finally:\n        return 2\nprint(fn())",
    answer: "2",
    explanation: "A return inside finally always overrides any pending return or exception from try."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Generator exhaustion",
    prompt: "What is printed when `list(g)` is called twice consecutively on the same generator expression?",
    code: "g = (x for x in [1, 2, 3])\nprint(list(g))\nprint(list(g))",
    answer: "[1, 2, 3]\n[]",
    explanation: "Generators are single-pass iterators. Once exhausted, subsequent iteration yields nothing."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "dict.get vs default mutation",
    prompt: "What does this snippet print for `d.get('a', 5)`, `d.get('b', 5)`, and `'b' in d`?",
    code: "d = {'a': 0}\nprint(d.get('a', 5), d.get('b', 5), 'b' in d)",
    answer: "0 5 False",
    explanation: "Key 'a' exists with falsy value 0, so get() returns 0. Missing 'b' returns 5 without inserting it into d."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "String immutability with upper()",
    prompt: "What is printed after calling `s.upper()` on the string `'python'` without reassigning the result?",
    code: "s = 'python'\ns.upper()\nprint(s)",
    answer: "python",
    explanation: "Strings are immutable; s.upper() returns a new string that is discarded."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Shallow copy nested list mutation",
    prompt: "What does `print(a)` output after calling `b = a.copy()` and appending to `b[0]`?",
    code: "a = [[1], [2]]\nb = a.copy()\nb[0].append(99)\nprint(a)",
    answer: "[[1, 99], [2]]",
    explanation: "a.copy() creates a new outer list but shares references to the inner lists."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Short-circuit and/or return values",
    prompt: "What exact values are printed by these short-circuit `or` and `and` expressions on strings?",
    code: "print('a' or 'b', '' or 'b', 'a' and 'b', '' and 'b')",
    answer: "a b b ",
    explanation: "Python's or/and return the actual deciding operand (not strictly True/False)."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Unpacking with star",
    prompt: "What values are printed when starred unpacking `first, *mid, last` receives a 2-element list?",
    code: "first, *mid, last = [10, 20]\nprint(first, mid, last)",
    answer: "10 [] 20",
    explanation: "The starred target captures zero or more remaining items as a list."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Dict insertion order preservation",
    prompt: "What key order is printed after updating an existing dictionary key `'b'` to a new value?",
    code: "d = {'b': 1, 'a': 2}\nd['b'] = 99\nprint(list(d.keys()))",
    answer: "['b', 'a']",
    explanation: "Updating an existing key's value preserves its original insertion position."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "sort() returns None",
    prompt: "What is printed for `res` and `nums` after assigning `res = nums.sort()` on a list?",
    code: "nums = [3, 1, 2]\nres = nums.sort()\nprint(res, nums)",
    answer: "None [1, 2, 3]",
    explanation: "list.sort() sorts in-place and intentionally returns None to prevent confusion with sorted()."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "zip truncates to shortest",
    prompt: "What list of tuples is printed when `zip()` combines a 3-element list with a 2-element list?",
    code: "print(list(zip([1, 2, 3], ['a', 'b'])))",
    answer: "[(1, 'a'), (2, 'b')]",
    explanation: "By default zip stops at the shortest iterable; pass strict=True (Python 3.10+) to raise ValueError on length mismatch."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "enumerate custom start",
    prompt: "What list of pairs is printed when calling `enumerate(['x', 'y'], start=10)`?",
    code: "print(list(enumerate(['x', 'y'], start=10)))",
    answer: "[(10, 'x'), (11, 'y')]",
    explanation: "start sets the initial counter value while iterating from index 0 of the sequence."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Empty string membership",
    prompt: "What boolean values are printed for `'' in 'abc'`, `'a' in ''`, and `'' == False`?",
    code: "print('' in 'abc', 'a' in '', '' == False)",
    answer: "True False False",
    explanation: "The empty string is a substring of every string, while '' is falsy but NOT equal to False."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Round half to even (banker's rounding)",
    prompt: "What integer values does Python's `round()` function print for `round(2.5)` and `round(3.5)`?",
    code: "print(round(2.5), round(3.5))",
    answer: "2 4",
    explanation: "Python 3 uses IEEE 754 round-half-to-even to minimize cumulative rounding bias."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Late binding closure in loop",
    prompt: "What list of integers is printed when calling each lambda created inside this list comprehension?",
    code: "funcs = [lambda: i for i in range(3)]\nprint([f() for f in funcs])",
    answer: "[2, 2, 2]",
    explanation: "Closures capture the variable cell i by reference, not its value at creation. After the loop ends, i is 2 for all three lambdas. Fix with lambda i=i: i."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Tuple containing a mutable list +=",
    prompt: "What gets printed when executing `t[0] += [4]` on a tuple containing a mutable list?",
    code: "t = ([1, 2], 3)\ntry:\n    t[0] += [4]\nexcept TypeError:\n    print('TypeError')\nprint(t)",
    answer: "TypeError\n([1, 2, 4], 3)",
    explanation: "The famous Python puzzle! t[0].__iadd__([4]) mutates the list IN PLACE first, then tuple item assignment t[0] = ... raises TypeError because tuples are immutable."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Mutable class attribute shadowing",
    prompt: "What is printed for `d2.tricks` after `d1.learn('sit')` mutates a list defined on the `Dog` class?",
    code: "class Dog:\n    tricks = []\n    def learn(self, t):\n        self.tricks.append(t)\n\nd1, d2 = Dog(), Dog()\nd1.learn('sit')\nprint(d2.tricks)",
    answer: "['sit']",
    explanation: "tricks is defined on the class, so both instances mutate the same shared list via self.tricks.append()."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Immutable class attribute rebinding",
    prompt: "What three integers are printed after rebinding `a1.x = 5` and modifying class attribute `A.x = 9`?",
    code: "class A:\n    x = 1\na1, a2 = A(), A()\na1.x = 5\nA.x = 9\nprint(a1.x, a2.x, A.x)",
    answer: "5 9 9",
    explanation: "Assigning a1.x = 5 creates an instance attribute shadowing A.x. a2 has no instance x, so it still resolves A.x (now 9)."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "UnboundLocalError scoping rule",
    prompt: "What happens when `foo()` prints a global variable `x` right before reassigning `x = 20` inside the function?",
    code: "x = 10\ndef foo():\n    print(x)\n    x = 20\nfoo()",
    answer: "Raises UnboundLocalError",
    explanation: "Because x is assigned anywhere inside foo(), Python treats x as a local variable for the entire function body, so print(x) reads it before assignment."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Decorator execution order",
    prompt: "What exact lines are printed during decoration and execution of the stacked `@dec('A')` and `@dec('B')` decorators?",
    code: "def dec(label):\n    def outer(fn):\n        print('wrap', label)\n        def inner():\n            print('call', label)\n            return fn()\n        return inner\n    return outer\n\n@dec('A')\n@dec('B')\ndef hello():\n    print('hi')\n\nhello()",
    answer: "wrap B\nwrap A\ncall A\ncall B\nhi",
    explanation: "Decorators apply bottom-up at definition time (B wraps hello, then A wraps B's wrapper), so calls run top-down (A then B then hello)."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Comprehension scope isolation",
    prompt: "What is printed for `x` in Python 3 after running a list comprehension that reuses variable name `x`?",
    code: "x = 'outer'\n_ = [x for x in range(3)]\nprint(x)",
    answer: "outer",
    explanation: "Since Python 3, list/dict/set comprehensions have their own scope so the loop variable does not leak or overwrite outer x."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Generator expression late binding of iterable",
    prompt: "What list is printed when `vals` is rebound before iterating the generator expression `g`?",
    code: "vals = [1, 2, 3]\ng = (x for x in vals if x in vals)\nvals = [2, 4]\nprint(list(g))",
    answer: "[2]",
    explanation: "The outermost iterable (vals -> [1,2,3]) is evaluated immediately when creating the generator expression, while the filter condition (x in vals) is evaluated lazily when iterated ([2, 4])."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Counter missing key and arithmetic",
    prompt: "What dictionary and missing-key lookup result are printed after subtracting two `collections.Counter` objects?",
    code: "from collections import Counter\nc = Counter('aab') - Counter('abbb')\nprint(dict(c), c['z'])",
    answer: "{'a': 1} 0",
    explanation: "Counter subtraction drops zero and negative counts, and looking up missing keys returns 0 without inserting them."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "defaultdict creates entry on read",
    prompt: "What is printed after reading a missing key from a `defaultdict(list)` and checking membership?",
    code: "from collections import defaultdict\nd = defaultdict(list)\n_ = d['missing']\nprint('missing' in d, dict(d))",
    answer: "True {'missing': []}",
    explanation: "Accessing a missing key via [] invokes the default factory and permanently inserts the key into the dict."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Diamond inheritance super() MRO",
    prompt: "In what exact order are the letters printed when `D().f()` runs across this diamond inheritance hierarchy?",
    code: "class A:\n    def f(self): print('A')\nclass B(A):\n    def f(self): print('B'); super().f()\nclass C(A):\n    def f(self): print('C'); super().f()\nclass D(B, C):\n    def f(self): print('D'); super().f()\nD().f()",
    answer: "D\nB\nC\nA",
    explanation: "C3 MRO for D is [D, B, C, A, object]. super() walks the next class in D's MRO, calling A.f() only once."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Exception order in return + finally",
    prompt: "What happens when `f()` raises a `ValueError` inside `try` while its `finally` block executes `return 'safe'`?",
    code: "def f():\n    try:\n        raise ValueError('boom')\n    finally:\n        return 'safe'\nprint(f())",
    answer: "safe",
    explanation: "A return inside finally silently swallows even an unhandled exception from try."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Context manager __exit__ suppressing error",
    prompt: "What is printed when a `KeyError` is raised inside a context manager whose `__exit__` returns `True`?",
    code: "class Suppress:\n    def __enter__(self): return self\n    def __exit__(self, exc_type, exc, tb):\n        print('exit', exc_type.__name__)\n        return True\nwith Suppress():\n    raise KeyError('k')\nprint('after')",
    answer: "exit KeyError\nafter",
    explanation: "Returning a truthy value from __exit__ suppresses the raised exception and resumes execution after the with block."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "float('nan') equality paradox",
    prompt: "What boolean values are printed when evaluating `x == x` and `x in [x]` for `float('nan')`?",
    code: "x = float('nan')\nprint(x == x, x in [x])",
    answer: "False True",
    explanation: "NaN != NaN per IEEE 754, yet Python's list containment checks identity (elem is x) BEFORE equality (elem == x), so x in [x] is True!"
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Asyncio gather preserves input order",
    prompt: "What list order is printed by `asyncio.gather()` when task B finishes sooner than task A?",
    code: "import asyncio\nasync def task(label, delay):\n    await asyncio.sleep(delay)\n    return label\nasync def main():\n    res = await asyncio.gather(task('A', 0.05), task('B', 0.01))\n    print(res)\nasyncio.run(main())",
    answer: "['A', 'B']",
    explanation: "Although B finishes first, asyncio.gather() always returns results in the order the awaitables were passed."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Calling async def without await",
    prompt: "What type name is printed when calling an `async def` function without using `await`?",
    code: "async def greet():\n    return 'hi'\nres = greet()\nprint(type(res).__name__)",
    answer: "coroutine",
    explanation: "Calling an async def function returns a coroutine object without executing its body until awaited or scheduled as a Task."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "nonlocal rebinding enclosing var",
    prompt: "What two numbers are printed when invoking the closure returned by `make()`, which uses `nonlocal n`?",
    code: "def make():\n    n = 0\n    def inc():\n        nonlocal n\n        n += 1\n        return n\n    return inc\nc = make()\nprint(c(), c())",
    answer: "1 2",
    explanation: "nonlocal tells Python to modify n in the enclosing closure cell rather than creating a new local variable."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "itertools.groupby requires sorted input",
    prompt: "What list of `(key, group)` pairs is printed when `itertools.groupby()` runs on unsorted input `[1, 1, 2, 1]`?",
    code: "from itertools import groupby\ndata = [1, 1, 2, 1]\nprint([(k, list(g)) for k, g in groupby(data)])",
    answer: "[(1, [1, 1]), (2, [2]), (1, [1])]",
    explanation: "groupby only groups CONSECUTIVE equal keys—sort the data first if you want global grouping."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "dict.pop vs popitem",
    prompt: "What values are printed when calling `d.pop('a')` followed by `d.popitem()` on a 3-key dictionary?",
    code: "d = {'a': 1, 'b': 2, 'c': 3}\nprint(d.pop('a'), d.popitem())",
    answer: "1 ('c', 3)",
    explanation: "Since Python 3.7, popitem() removes and returns the LAST inserted (key, value) pair (LIFO)."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "String interning vs runtime concat",
    prompt: "What boolean values are printed when comparing a literal `'hello'` and a runtime-joined string using `==` and `is`?",
    code: "a = 'hello'\nb = ''.join(['h', 'e', 'l', 'l', 'o'])\nprint(a == b, a is b)",
    answer: "True False",
    explanation: "Runtime join() allocates a new string object not guaranteed to be interned, so == is True while is is False."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "set ordering and pop",
    prompt: "What set length and strict subset comparison result are printed for `s = {1, 2, 3} | {3, 4}`?",
    code: "s = {1, 2, 3} | {3, 4}\nprint(len(s), {1, 2} < s)",
    answer: "4 True",
    explanation: "| is set union; < checks strict subset."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Dataclass equality ignores init=False compare=False",
    prompt: "What boolean is printed when comparing two dataclass instances whose `note` field sets `compare=False`?",
    code: "from dataclasses import dataclass, field\n@dataclass\nclass Item:\n    name: str\n    note: str = field(default='', compare=False)\nprint(Item('x', 'a') == Item('x', 'b'))",
    answer: "True",
    explanation: "Fields marked compare=False are excluded from generated __eq__ and ordering methods."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Property setter validation",
    prompt: "What happens when setting `u.age = 20` and printing `u.age` through this `@property` getter and setter?",
    code: "class User:\n    @property\n    def age(self): return self._age\n    @age.setter\n    def age(self, v):\n        if v < 0: raise ValueError('neg')\n        self._age = v\nu = User(); u.age = 20\nprint(u.age)",
    answer: "20",
    explanation: "Attribute access invokes the property getter and assignment invokes the setter transparently."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "__bool__ vs __len__ truthiness",
    prompt: "What is printed for `bool(Box())` and `len(Box())` when a class defines both `__len__` and `__bool__`?",
    code: "class Box:\n    def __len__(self): return 0\n    def __bool__(self): return True\nprint(bool(Box()), len(Box()))",
    answer: "True 0",
    explanation: "Python checks __bool__ first and only falls back to __len__ if __bool__ is undefined."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "all() and any() on empty iterable",
    prompt: "What boolean values are printed when calling built-in `all([])` and `any([])` on an empty list?",
    code: "print(all([]), any([]))",
    answer: "True False",
    explanation: "all([]) is vacuously True (no counterexample exists); any([]) is False (no true element exists)."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "dict comprehension overwriting keys",
    prompt: "What dictionary is printed when a dict comprehension processes duplicate key `'a'` in order?",
    code: "pairs = [('a', 1), ('b', 2), ('a', 3)]\nprint({k: v for k, v in pairs})",
    answer: "{'a': 3, 'b': 2}",
    explanation: "Later duplicate keys overwrite earlier values while preserving the original key slot order."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "match/case capture vs dotted constant",
    prompt: "What is printed by this Python 3.10+ `match/case` block comparing `code = 404` against `Status.OK`?",
    code: "class Status:\n    OK = 200\ncode = 404\nmatch code:\n    case Status.OK:\n        print('matched ok')\n    case other:\n        print('other:', other)",
    answer: "other: 404",
    explanation: "Dotted names (Status.OK) match by value; bare names (other) act as capture variables binding whatever value matched."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Functools partial binding",
    prompt: "What value is printed when calling `square(5)`, created via `functools.partial(power, exp=2)`?",
    code: "from functools import partial\ndef power(base, exp): return base ** exp\nsquare = partial(power, exp=2)\nprint(square(5))",
    answer: "25",
    explanation: "partial freezes exp=2 as a keyword argument, so square(5) calls power(5, exp=2)."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "f-string self-documenting debug",
    prompt: "What exact output is printed by these Python 3.8+ self-documenting f-string debug expressions?",
    code: "name = 'ada'\nprint(f'{name=}', f'{len(name)=}')",
    answer: "name='ada' len(name)=3",
    explanation: "Trailing = in f-strings emits both the expression source text and its repr value."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "List slice reverse copy",
    prompt: "What are the contents of `a` and `b` printed after slicing `b = a[::-1]` and calling `b.append(0)`?",
    code: "a = [1, 2, 3]\nb = a[::-1]\nb.append(0)\nprint(a, b)",
    answer: "[1, 2, 3] [3, 2, 1, 0]",
    explanation: "Slicing creates a new list, so mutating b does not alter a."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Exception hierarchy catch order",
    prompt: "What line is printed when `int('bad')` fails inside a `try` block with `except Exception` placed before `except ValueError`?",
    code: "try:\n    int('bad')\nexcept Exception as e:\n    print('Exception:', type(e).__name__)\nexcept ValueError:\n    print('ValueError')",
    answer: "Exception: ValueError",
    explanation: "The first matching except clause wins. Because ValueError subclasses Exception, the broader handler catches it first."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Generator send() priming and yield value",
    prompt: "What lines are printed after priming this generator with `next(g)` and sending `42` with `g.send(42)`?",
    code: "def echo():\n    while True:\n        x = yield 'ready'\n        print('got', x)\ng = echo()\nprint(next(g))\nprint(g.send(42))",
    answer: "ready\ngot 42\nready",
    explanation: "next(g) advances to the first yield producing 'ready'. g.send(42) injects 42 into x, prints 'got 42', and loops to yield 'ready' again."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "yield from return value capture",
    prompt: "What lines are printed when `outer()` captures the return value of `sub()` using `yield from`?",
    code: "def sub():\n    yield 1\n    return 'done'\ndef outer():\n    r = yield from sub()\n    print('sub returned:', r)\nprint(list(outer()))",
    answer: "sub returned: done\n[1]",
    explanation: "yield from forwards StopIteration.value from the subgenerator straight into variable r."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "functools.lru_cache with typed=False",
    prompt: "What value of `calls` is printed after calling an `@lru_cache` function with `1`, `1.0`, and `True`?",
    code: "from functools import lru_cache\ncalls = 0\n@lru_cache(maxsize=10)\ndef f(x):\n    global calls; calls += 1\n    return x\nf(1); f(1.0); f(True)\nprint(calls)",
    answer: "1",
    explanation: "With default typed=False, 1, 1.0, and True all compare equal and share the same hash, hitting the same cache entry! Use typed=True to separate types."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Django QuerySet slice evaluates immediately",
    prompt: "Given books = Book.objects.all()[:2], what happens if you call books.filter(active=True)?",
    code: "qs = Book.objects.all()[:2]\nres = qs.filter(active=True)",
    answer: "Raises TypeError: Cannot filter a query once a slice has been taken",
    explanation: "In Django ORM, filtering must happen BEFORE slicing (LIMIT/OFFSET). Slicing locks the QuerySet from further filter/exclude calls."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Classmethod preserves subclass type",
    prompt: "What class name is printed when invoking the inherited `@classmethod` `Sub.create()`?",
    code: "class Base:\n    @classmethod\n    def create(cls): return cls()\nclass Sub(Base): pass\nprint(type(Sub.create()).__name__)",
    answer: "Sub",
    explanation: "@classmethod receives Sub as cls, so Sub.create() constructs a Sub instance."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "bytes indexing vs slicing",
    prompt: "What values are printed when indexing `b[0]` versus slicing `b[0:1]` on the bytes literal `b'abc'`?",
    code: "b = b'abc'\nprint(b[0], b[0:1])",
    answer: "97 b'a'",
    explanation: "Indexing bytes yields an int (ASCII code point 97); slicing bytes yields a bytes object (b'a')."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Operator overloading __radd__ / sum()",
    prompt: "What list is printed by `sum([[1, 2], [3]], [])` when using an empty list as the starting value?",
    code: "print(sum([[1, 2], [3]], []))",
    answer: "[1, 2, 3]",
    explanation: "sum accepts a start value ([]). Note this is O(n^2) for lists—use itertools.chain.from_iterable() in real code."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "is vs == with walrus and None",
    prompt: "What filtered list is printed by this comprehension combining the walrus operator `:=` with `is not None`?",
    code: "data = [0, None, 3]\nout = [x for x in data if (y := x) is not None]\nprint(out)",
    answer: "[0, 3]",
    explanation: "Checking is not None keeps falsy numeric 0 while dropping None."
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "Data descriptor vs instance __dict__",
    prompt: "What is printed when accessing `c.x` on a class with a data descriptor after writing directly to `c.__dict__['x']`?",
    code: "class Desc:\n    def __get__(self, obj, cls): return 'desc'\n    def __set__(self, obj, val): pass\nclass C:\n    x = Desc()\nc = C()\nc.__dict__['x'] = 'instance'\nprint(c.x)",
    answer: "desc",
    explanation: "Because Desc defines __set__, it is a DATA descriptor, which takes higher lookup priority than c.__dict__."
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "Non-data descriptor yields to instance __dict__",
    prompt: "What is printed when accessing `c.x` on a class with a non-data descriptor after writing directly to `c.__dict__['x']`?",
    code: "class NonData:\n    def __get__(self, obj, cls): return 'desc'\nclass C:\n    x = NonData()\nc = C()\nc.__dict__['x'] = 'instance'\nprint(c.x)",
    answer: "instance",
    explanation: "A non-data descriptor (only __get__) has lower lookup priority than c.__dict__, so 'instance' wins."
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "__new__ returning wrong type skips __init__",
    prompt: "What lines are printed when instantiating `Weird`, whose `__new__` returns a string instead of a `Weird` instance?",
    code: "class Weird:\n    def __new__(cls):\n        print('new')\n        return 'not a Weird'\n    def __init__(self):\n        print('init')\nprint(Weird())",
    answer: "new\nnot a Weird",
    explanation: "Python only invokes __init__ automatically if __new__ returns an instance of cls."
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "Class body scope skips enclosing function",
    prompt: "What tuple is printed by `outer()` when class body `Inner` references `x` both directly and inside a comprehension?",
    code: "x = 'global'\ndef outer():\n    x = 'enclosing'\n    class Inner:\n        a = x\n        b = [x for _ in range(1)]\n    return Inner.a, Inner.b\nprint(outer())",
    answer: "('enclosing', ['enclosing'])",
    explanation: "Inner.a finds outer's x. Comprehensions inside a class body only skip the CLASS namespace—they still see enclosing function scope ('enclosing')."
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "Pydantic v2 default mutable safety",
    prompt: "In Pydantic v2, are the `tags` lists shared across `a` and `b` here, and what does `print(b.tags)` output?",
    code: "from pydantic import BaseModel\nclass Post(BaseModel):\n    tags: list[str] = []\na, b = Post(), Post()\na.tags.append('py')\nprint(b.tags)",
    answer: "[]",
    explanation: "Unlike plain Python functions, Pydantic deep-copies mutable default values per model instance (though Field(default_factory=list) is still best practice)."
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "Asyncio TaskGroup ExceptionGroup",
    prompt: "What exception class name is printed when a task raises `ValueError` inside a Python 3.11+ `asyncio.TaskGroup`?",
    code: "import asyncio\nasync def fail(): raise ValueError('v')\nasync def main():\n    try:\n        async with asyncio.TaskGroup() as tg:\n            tg.create_task(fail())\n    except Exception as e:\n        print(type(e).__name__)\nasyncio.run(main())",
    answer: "ExceptionGroup",
    explanation: "TaskGroup wraps one or more task failures in ExceptionGroup; handle specific inner types using Python 3.11+ except* ValueError: syntax."
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "contextvars isolation across asyncio Tasks",
    prompt: "What values are printed when two concurrent asyncio tasks set the same `ContextVar` and then return it?",
    code: "import asyncio, contextvars\nreq = contextvars.ContextVar('req', default='none')\nasync def worker(val):\n    req.set(val)\n    await asyncio.sleep(0.01)\n    return req.get()\nasync def main():\n    print(await asyncio.gather(worker('A'), worker('B')), req.get())\nasyncio.run(main())",
    answer: "['A', 'B'] none",
    explanation: "Each asyncio Task receives its own copy of the context, so worker('A') and worker('B') do not clobber each other or the parent task's 'none'."
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "del inside except clears bound variable",
    prompt: "What happens when `print(err)` executes right after exiting the `except ZeroDivisionError as err:` block in Python 3?",
    code: "try:\n    1 / 0\nexcept ZeroDivisionError as err:\n    pass\nprint(err)",
    answer: "Raises UnboundLocalError / NameError",
    explanation: "Python automatically deletes the `as err` target at the end of the except block to break traceback reference cycles."
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "Dictionary keys sharing hash with mutation",
    prompt: "What dictionary is printed after updating the values of existing keys inside a `for k in d:` loop?",
    code: "d = {1: 'one', 2: 'two'}\nfor k in d:\n    d[k] = str(k)\nprint(d)",
    answer: "{1: '1', 2: '2'}",
    explanation: "Updating values of existing keys during dict iteration is allowed; only adding or deleting keys raises RuntimeError: dictionary changed size during iteration."
  },

  // ==================== FIND_BUG (74) ====================
  {
    section: "find_bug", difficulty: "Easy",
    title: "Mutable default list argument",
    prompt: "Find the bug in this `append_tag` function when callers omit the optional `tags` argument across multiple calls.",
    code: "def append_tag(tag, tags=[]):\n    tags.append(tag)\n    return tags",
    answer: "In simple terms: Putting `tags=[]` in a function's header creates that list only once when Python loads the file, not each time you call the function. So every caller who leaves out `tags` ends up sharing and adding to the exact same list! Technical detail: Default parameter expressions are evaluated once at `def` execution time and stored on `__defaults__`; mutating `tags` in place leaks state across subsequent calls. Production best practice: default to `tags=None` and initialize `if tags is None: tags = []` inside the function body.",
    explanation: "Use `tags=None` and initialize `if tags is None: tags = []` inside the function.",
    fixCode: "def append_tag(tag, tags=None):\n    if tags is None:\n        tags = []\n    tags.append(tag)\n    return tags"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Mutating list while iterating over it",
    prompt: "Why does this fail to remove consecutive even numbers?",
    code: "nums = [2, 4, 6, 7]\nfor n in nums:\n    if n % 2 == 0:\n        nums.remove(n)",
    answer: "In simple terms: Removing an item from a list while looping over it shifts all remaining items one spot to the left. Because the loop's counter still moves forward, it jumps right over the next number (`4`) without checking it. Technical detail: Mutating a list during `for n in nums` shifts subsequent elements left while the internal list iterator index increments normally, skipping `4` and leaving `[4, 7]`. Production best practice: build a new filtered list with a comprehension (`[n for n in nums if n % 2 != 0]`) or iterate over a slice copy `nums[:]`.",
    explanation: "Build a new list via comprehension: `nums = [n for n in nums if n % 2 != 0]`.",
    fixCode: "nums = [2, 4, 6, 7]\nnums = [n for n in nums if n % 2 != 0]"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Comparing values with `is` instead of ==",
    prompt: "Spot the subtle identity-vs-equality bug in this `is_admin` helper when checking user roles parsed from HTTP requests.",
    code: "def is_admin(role):\n    return role is 'admin'",
    answer: "In simple terms: `is` checks whether two variables point to the exact same object in memory, not whether they have the same text. A `'admin'` string parsed from a web request can have the same letters and still fail `is`. Technical detail: `is` compares object identity (`id(role) == id('admin')`), whereas `==` invokes `__eq__` for value equality; dynamically created strings are not guaranteed to be interned (and Python 3.8+ emits a `SyntaxWarning`). Production best practice: always use `==` for value comparisons and reserve `is` for singletons (`None`, `True`, `False`).",
    explanation: "Use `role == 'admin'`. Reserve `is` for None/True/False.",
    fixCode: "def is_admin(role):\n    return role == 'admin'"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "2D matrix initialized with list multiplication",
    prompt: "Why does setting one cell modify every row?",
    code: "board = [['.'] * 3] * 3\nboard[0][0] = 'X'",
    answer: "In simple terms: Multiplying `[['.'] * 3] * 3` does not make 3 independent rows—it puts 3 references to the exact same inner list. Changing one cell in row 0 changes that same column in every row! Technical detail: List repetition `* 3` copies object references rather than cloning nested mutable lists, so all 3 rows alias the same list object. Production best practice: use a list comprehension (`[['.'] * 3 for _ in range(3)]`) so each row is a distinct list instance.",
    explanation: "Use a list comprehension: `board = [['.'] * 3 for _ in range(3)]`.",
    fixCode: "board = [['.'] * 3 for _ in range(3)]\nboard[0][0] = 'X'"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Bare except swallows KeyboardInterrupt",
    prompt: "What is wrong with this error handler?",
    code: "try:\n    process(data)\nexcept:\n    return None",
    answer: "In simple terms: Writing `except:` with no exception type catches everything—even when you press Ctrl+C to stop the program or make a typo like a misspelled variable name. Technical detail: A bare `except:` catches `BaseException`, swallowing `KeyboardInterrupt`, `SystemExit`, and programming errors (`NameError`, `TypeError`) with no logging or recovery. Production best practice: catch specific `Exception` subclasses (e.g., `except (ValueError, KeyError) as exc:`), log with context, and never silence `BaseException`.",
    explanation: "Catch specific exceptions like `except (ValueError, KeyError):`.",
    fixCode: "try:\n    process(data)\nexcept (ValueError, KeyError) as exc:\n    logger.warning(\"Failed to process data: %s\", exc)\n    return None"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "File opened without context manager",
    prompt: "What resource leaks in `load_cfg` if `json.load(f)` raises `JSONDecodeError` while parsing a malformed config file?",
    code: "def load_cfg(path):\n    f = open(path)\n    data = json.load(f)\n    f.close()\n    return data",
    answer: "In simple terms: If `json.load(f)` crashes on bad JSON, Python jumps out of the function before `f.close()` runs. That leaves the file open until the operating system runs out of file handles. Technical detail: Without `try/finally` or a `with` context manager, an exception from `json.load(f)` skips `f.close()`, leaking the open OS file descriptor. Production best practice: always open files with `with open(path) as f:` so `__exit__` closes the descriptor deterministically even on error.",
    explanation: "Use `with open(path, encoding='utf-8') as f:`.",
    fixCode: "def load_cfg(path):\n    with open(path, encoding='utf-8') as f:\n        return json.load(f)"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Assigning result of list.append() or sort()",
    prompt: "Why does `items` unexpectedly become `None` after executing `items = items.sort()` in Python?",
    code: "items = [3, 1, 2]\nitems = items.sort()",
    answer: "In simple terms: `items.sort()` rearranges the list in place and gives back `None` instead of a new list. Assigning `items = items.sort()` wipes out your list and replaces it with `None`! Technical detail: Mutating list methods (`sort`, `append`, `extend`, `reverse`) modify the list in place and return `None` to signal in-place mutation. Production best practice: call `items.sort()` as a standalone statement, or use `items = sorted(items)` when you want a new sorted list.",
    explanation: "Either call `items.sort()` standalone or assign `items = sorted(items)`.",
    fixCode: "items = [3, 1, 2]\nitems.sort()\n# Or, to keep the original list unchanged:\n# sorted_items = sorted(items)"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Checking truthiness instead of is not None",
    prompt: "Why does passing an explicit `discount=0` to `apply_discount` silently apply a discount of `10` instead?",
    code: "def apply_discount(price, discount=None):\n    if not discount:\n        discount = 10\n    return price - discount",
    answer: "In simple terms: In Python, the number `0` counts as \"falsy\" just like `None` or `False`. So `if not discount:` treats an explicit `0`% discount as missing and secretly replaces it with `10`! Technical detail: `bool(0)` is `False`, so truthiness testing conflates a valid `0` argument with the `None` sentinel. Production best practice: always check `if discount is None:` explicitly when `0`, `\"\"`, or `[]` are valid inputs.",
    explanation: "Check `if discount is None:`.",
    fixCode: "def apply_discount(price, discount=None):\n    if discount is None:\n        discount = 10\n    return price - discount"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Missing comma in single-element tuple",
    prompt: "Why does this iterate over characters 'a','b','c'?",
    code: "ALLOWED_HOSTS = ('abc')\nfor host in ALLOWED_HOSTS:\n    print(host)",
    answer: "In simple terms: Parentheses alone like `('abc')` do not make a tuple in Python—the comma does! Without a trailing comma, `('abc')` is just a plain string, so looping over it prints `'a'`, `'b'`, `'c'` one letter at a time. Technical detail: Parentheses only group expressions; a 1-element tuple requires a trailing comma (`('abc',)`), otherwise `ALLOWED_HOSTS` binds to `str`. Production best practice: always include the trailing comma `('abc',)` for single-item tuples (or use a `set`/`list`).",
    explanation: "Write `ALLOWED_HOSTS = ('abc',)`.",
    fixCode: "ALLOWED_HOSTS = ('abc',)\nfor host in ALLOWED_HOSTS:\n    print(host)"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "String concatenation in a big loop",
    prompt: "Spot the performance issue in `join_lines` when concatenating tens of thousands of strings inside a loop.",
    code: "def join_lines(lines):\n    out = ''\n    for line in lines:\n        out += line + '\\n'\n    return out",
    answer: "In simple terms: Strings cannot be changed in place, so `out += line` inside a big loop keeps copying the growing text over and over. On tens of thousands of lines, this wastes lots of time and memory. Technical detail: Repeated `str` concatenation in a loop can degrade to O(n^2) copying when CPython's refcount-1 in-place optimization cannot apply (e.g., extra references or non-CPython runtimes). Production best practice: accumulate fragments in a list or generator and join once with `'\\n'.join(lines)` in O(n) time.",
    explanation: "Use `'\\n'.join(lines)`.",
    fixCode: "def join_lines(lines):\n    if not lines:\n        return ''\n    return '\\n'.join(lines) + '\\n'"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "UnboundLocalError in function modifying global",
    prompt: "Why does calling `hit()` raise `UnboundLocalError` even though `count = 0` is defined at module scope?",
    code: "count = 0\ndef hit():\n    count += 1",
    answer: "In simple terms: Because `count += 1` assigns a value to `count` inside `hit()`, Python assumes `count` is a brand-new local variable. When it tries to read `count` to add `1`, it crashes because that local variable hasn't been set yet! Technical detail: Python determines variable scope at compile time; any assignment (`count += 1`) marks `count` as local across the whole function body, causing `UnboundLocalError` before `count` is bound. Production best practice: avoid mutable module globals—pass state/return values, encapsulate in a class, or use `global count` only when truly needed.",
    explanation: "Return the updated value or pass state explicitly (avoid globals); only use `global count` if genuinely intended.",
    fixCode: "def hit(count: int) -> int:\n    return count + 1\n\n# Call site:\n# count = 0\n# count = hit(count)"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Dictionary size changed during iteration",
    prompt: "Why does deleting `None`-valued entries inside `for k, v in cache.items():` crash with `RuntimeError`?",
    code: "for k, v in cache.items():\n    if v is None:\n        del cache[k]",
    answer: "In simple terms: You cannot delete keys from a dictionary while looping directly over its items. Changing the dictionary's size mid-loop makes Python immediately raise a `RuntimeError`. Technical detail: Modifying a `dict` (adding or removing keys) while iterating over `cache.items()` invalidates the dict view's size check and raises `RuntimeError: dictionary changed size during iteration`. Production best practice: rebuild with a dict comprehension (`{k: v for k, v in cache.items() if v is not None}`) or iterate over `list(cache.keys())`.",
    explanation: "Iterate over `list(cache.items())` or rebuild `{k: v for k, v in cache.items() if v is not None}`.",
    fixCode: "cache = {k: v for k, v in cache.items() if v is not None}\n# Or mutate in place safely:\n# for k in [k for k, v in cache.items() if v is None]:\n#     del cache[k]"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Float equality bug in billing check",
    prompt: "Why does `assert 0.1 + 0.2 == 0.3` fail in Python billing or financial reconciliation logic?",
    code: "assert 0.1 + 0.2 == 0.3",
    answer: "In simple terms: Computers store decimal numbers like `0.1` and `0.2` in binary, which introduces tiny rounding errors just like `1/3` in decimal. Adding `0.1 + 0.2` gives `0.30000000000000004`, so exact `== 0.3` fails! Technical detail: IEEE 754 binary64 floating-point cannot represent base-10 tenths exactly, causing `0.1 + 0.2 == 0.3` to evaluate to `False`. Production best practice: use `decimal.Decimal` (from strings) or integer minor units (cents) for money, and `math.isclose()` for scientific floats.",
    explanation: "Use `Decimal('0.1')` for money or `math.isclose(a, b)` for scientific floats.",
    fixCode: "from decimal import Decimal\nimport math\n\nassert Decimal('0.1') + Decimal('0.2') == Decimal('0.3')\nassert math.isclose(0.1 + 0.2, 0.3, rel_tol=1e-9)"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Except tuple missing parentheses",
    prompt: "Why is TypeError NOT caught in Python 3?",
    code: "try:\n    parse(x)\nexcept ValueError as e:\n    pass\n# Older Python typo: except ValueError, TypeError:",
    answer: "In simple terms: In Python 3, writing `except ValueError, TypeError:` without parentheses is a syntax error (in old Python 2 it actually meant something completely different!). Multiple exception types must be wrapped in parentheses as a tuple. Technical detail: Python 3 requires `except (ValueError, TypeError) as e:` so the exception tuple isn't confused with the Python 2 binding syntax `except Exc, target:`. Production best practice: always group multiple exceptions in parentheses.",
    explanation: "Write `except (ValueError, TypeError) as e:`.",
    fixCode: "try:\n    parse(x)\nexcept (ValueError, TypeError) as exc:\n    logger.warning(\"Invalid input: %s\", exc)"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Calling dict.setdefault with expensive call",
    prompt: "Why is fetch_from_db() running on EVERY cache hit?",
    code: "val = cache.setdefault(key, fetch_from_db(key))",
    answer: "In simple terms: Python always evaluates all arguments *before* calling a function. So `fetch_from_db(key)` runs on every single cache lookup—even when `key` is already in the cache! Technical detail: Arguments to `cache.setdefault(key, fetch_from_db(key))` are evaluated eagerly before `setdefault` executes, defeating the cache on every hit. Production best practice: check `if key not in cache: cache[key] = fetch_from_db(key)` or use `collections.defaultdict` for cheap factories.",
    explanation: "Use `if key not in cache: cache[key] = fetch_from_db(key)`.",
    fixCode: "if key not in cache:\n    cache[key] = fetch_from_db(key)\nval = cache[key]"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Using `or` operator for multiple equality checks",
    prompt: "Why does `if status == 'open' or 'pending':` always evaluate to `True` regardless of the value of `status`?",
    code: "if status == 'open' or 'pending':\n    process()",
    answer: "In simple terms: Python reads `status == 'open' or 'pending'` as `(status == 'open') or ('pending')`. Since any non-empty string like `'pending'` counts as `True`, the `if` condition is always `True`! Technical detail: `==` binds tighter than `or`, so `'pending'` is evaluated standalone for truthiness (`bool('pending') == True`), short-circuiting to `True` for every `status`. Production best practice: use membership testing `if status in {'open', 'pending'}:`.",
    explanation: "Use `if status in {'open', 'pending'}:`.",
    fixCode: "if status in {'open', 'pending'}:\n    process()"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Shadowing built-in names",
    prompt: "What breaks later in this module after assigning variables named `list` and `id` at top level?",
    code: "list = [1, 2, 3]\nid = 'abc'\n# later...\nnew_list = list(range(5))",
    answer: "In simple terms: Naming your own variable `list` or `id` overwrites Python's built-in `list()` function in that scope. Later, trying to call `list(...)` tries to call your `[1, 2, 3]` list like a function and crashes! Technical detail: Assigning to `list` binds the name in the local/module namespace, shadowing `builtins.list` in LEGB lookup and raising `TypeError: 'list' object is not callable`. Production best practice: never name variables after built-ins (`list`, `dict`, `id`, `type`, `str`); use descriptive names like `items` or `user_id`.",
    explanation: "Name variables `items`, `user_id`, etc. Never shadow built-ins.",
    fixCode: "numbers = [1, 2, 3]\nuser_id = 'abc'\n# Later calls to built-in list() still work:\nnew_list = list(range(5))"
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "f-string vs lazy logging interpolation",
    prompt: "What subtle performance flaw exists in this `logger.debug()` f-string call when DEBUG logging is turned off in production?",
    code: "logger.debug(f'Payload: {expensive_serialize(body)}')",
    answer: "In simple terms: An f-string builds the full text immediately—even if `DEBUG` logs are turned off in production. That means `expensive_serialize(body)` still wastes CPU on every request for a message nobody will ever see! Technical detail: `f'...'` evaluates all interpolated expressions eagerly before `logger.debug()` checks the effective log level. Production best practice: use lazy `%s` formatting (`logger.debug('Payload: %s', body)`) or guard with `if logger.isEnabledFor(logging.DEBUG):`.",
    explanation: "Use lazy formatting `logger.debug('Payload: %s', body)` or guard with `if logger.isEnabledFor(logging.DEBUG):`.",
    fixCode: "import logging\n\nlogger.debug('Payload: %s', body)\n# Or, when serialization itself is expensive:\nif logger.isEnabledFor(logging.DEBUG):\n    logger.debug('Payload: %s', expensive_serialize(body))"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Late-binding closure inside loop",
    prompt: "Why do all registered callbacks print 4?",
    code: "handlers = []\nfor i in range(5):\n    handlers.append(lambda: print(i))\nfor h in handlers:\n    h()",
    answer: "In simple terms: The lambdas don't save the number `i` when they are created—they look up `i` later when they actually run. By the time the loop finishes, `i` is `4`, so all 5 callbacks print `4`! Technical detail: Python closures capture the variable cell (`i`) by reference, not its value at creation time (late binding); all lambdas share the same loop variable cell holding `4`. Production best practice: bind the current value via a default argument (`lambda i=i: print(i)`) or `functools.partial`.",
    explanation: "Bind the current value via default argument `lambda i=i: print(i)` or `functools.partial(print, i)`.",
    fixCode: "handlers = []\nfor i in range(5):\n    handlers.append(lambda i=i: print(i))\nfor h in handlers:\n    h()"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Blocking time.sleep / requests inside FastAPI async def",
    prompt: "Why does FastAPI freeze all concurrent users on this route?",
    code: "@app.get('/weather')\nasync def weather(city: str):\n    resp = requests.get(f'https://api.example.com/{city}')\n    return resp.json()",
    answer: "In simple terms: In an `async def` FastAPI route, `requests.get()` pauses the entire event loop thread while waiting for the network. That freezes every other user's request until that single HTTP call finishes! Technical detail: `requests.get()` is synchronous blocking I/O running directly on the single-threaded `asyncio` event loop, preventing coroutine switching and stalling all concurrent requests. Production best practice: use an async client (`httpx.AsyncClient`) with `await`, or use a plain `def` route so FastAPI runs it in the threadpool.",
    explanation: "Use `httpx.AsyncClient` with `await`, or change `async def` to plain `def` so FastAPI runs it in a threadpool.",
    fixCode: "import httpx\n\n@app.get('/weather')\nasync def weather(city: str):\n    async with httpx.AsyncClient(timeout=5.0) as client:\n        resp = await client.get(f'https://api.example.com/{city}')\n        resp.raise_for_status()\n        return resp.json()\n# Better: reuse one AsyncClient stored on app.state in FastAPI lifespan."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Forgetting to await a coroutine",
    prompt: "Why does save_audit() never write to the DB?",
    code: "@app.post('/orders')\nasync def create_order(order: OrderIn):\n    save_audit(order.id)  # async def\n    return {'ok': True}",
    answer: "In simple terms: Calling an `async def` function without `await` doesn't actually run it—it just creates a pending coroutine object and throws it away. So `save_audit()` never touches the database! Technical detail: Invoking an `async def` function returns an unscheduled coroutine object; without `await` (or `asyncio.create_task`), its body never executes and Python emits `RuntimeWarning: coroutine was never awaited`. Production best practice: always `await save_audit(order.id)` (and enable `-W error::RuntimeWarning` in tests).",
    explanation: "Write `await save_audit(order.id)` or schedule with BackgroundTasks / `create_task`.",
    fixCode: "@app.post('/orders')\nasync def create_order(order: OrderIn):\n    await save_audit(order.id)\n    return {'ok': True}"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Django N+1 query in serializer/template loop",
    prompt: "Find the database bottleneck in this Django view when rendering a list of hundreds of articles with their authors.",
    code: "def list_articles(request):\n    return [\n        {'title': a.title, 'author': a.author.name}\n        for a in Article.objects.all()\n    ]",
    answer: "In simple terms: Fetching all articles first and then reading `a.author.name` inside a loop makes Django run 1 query for the articles plus 1 extra query for *each* article's author. For 500 articles, that's 501 database queries! Technical detail: Accessing an un-fetched `ForeignKey` (`a.author`) triggers a lazy `SELECT` per row in the loop (the N+1 query problem). Production best practice: use `Article.objects.select_related('author')` (SQL `JOIN`) for `ForeignKey`/`OneToOne`, or `prefetch_related` for reverse/M2M relations.",
    explanation: "Add `.select_related('author')` (or `.prefetch_related(...)` for M2M/reverse FK).",
    fixCode: "def list_articles(request):\n    articles = Article.objects.select_related('author').all()\n    return [\n        {'title': a.title, 'author': a.author.name}\n        for a in articles\n    ]"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Django mutable default or timezone-naive datetime",
    prompt: "Spot the bug in this Django model field.",
    code: "class Order(models.Model):\n    created_at = models.DateTimeField(default=datetime.now())",
    answer: "In simple terms: Writing `default=datetime.now()` calls `datetime.now()` once when the server starts and freezes that single timestamp as the default for every order forever. Plus, it creates a timezone-naive date instead of UTC! Technical detail: Passing the result of `datetime.now()` evaluates it once at class-definition/import time and returns a naive `datetime` without `tzinfo`. Production best practice: pass the callable `django.utils.timezone.now` without parentheses (`default=timezone.now`), or use `auto_now_add=True`.",
    explanation: "Pass the callable without parentheses: `default=timezone.now` (or use `auto_now_add=True`).",
    fixCode: "from django.db import models\nfrom django.utils import timezone\n\nclass Order(models.Model):\n    created_at = models.DateTimeField(default=timezone.now)"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Django transaction.atomic catching DatabaseError silently",
    prompt: "Why do subsequent queries fail with TransactionManagementError?",
    code: "with transaction.atomic():\n    try:\n        Item.objects.create(code=code)\n    except IntegrityError:\n        pass\n    log_entry = Audit.objects.create(code=code)",
    answer: "In simple terms: In PostgreSQL, once an `IntegrityError` happens inside a transaction, the whole transaction is marked \"broken\" until rolled back. Catching the error with `try/except` in Python doesn't fix PostgreSQL's state, so the next query crashes! Technical detail: PostgreSQL aborts the current transaction block on any SQL error; catching `IntegrityError` without a nested savepoint leaves the transaction aborted and raises `TransactionManagementError` on `Audit.objects.create()`. Production best practice: wrap the risky operation in a nested `with transaction.atomic():` (SQL savepoint).",
    explanation: "Wrap the inner risky create inside its own nested `with transaction.atomic():` savepoint.",
    fixCode: "with transaction.atomic():\n    try:\n        with transaction.atomic():\n            Item.objects.create(code=code)\n    except IntegrityError:\n        pass\n    log_entry = Audit.objects.create(code=code)"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Django sending email before transaction commits",
    prompt: "Why did a customer receive a receipt for a failed checkout?",
    code: "@transaction.atomic\ndef checkout(order):\n    order.mark_paid()\n    send_receipt_email.delay(order.id)\n    charge_card(order)  # raises PaymentDeclined",
    answer: "In simple terms: Queuing a Celery email task inside `@transaction.atomic` can send the email *before* the database finishes saving—or even worse, send a receipt after `charge_card()` fails and rolls back the order! Technical detail: `send_receipt_email.delay()` pushes a message to the broker immediately, racing ahead of the DB `COMMIT` or firing even when an exception rolls back the transaction. Production best practice: wrap broker dispatch in `transaction.on_commit(lambda: send_receipt_email.delay(order.id))`.",
    explanation: "Use `transaction.on_commit(lambda: send_receipt_email.delay(order.id))`.",
    fixCode: "from django.db import transaction\n\n@transaction.atomic\ndef checkout(order):\n    order.mark_paid()\n    charge_card(order)\n    transaction.on_commit(lambda: send_receipt_email.delay(order.id))"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Django QuerySet.update() bypassing save()/signals",
    prompt: "Why wasn't updated_at updated or post_save fired?",
    code: "Order.objects.filter(status='draft').update(status='expired')",
    answer: "In simple terms: `.update()` runs a fast bulk SQL command straight in the database, completely skipping Python model methods. That means `auto_now` timestamps, `save()` validation, and Django signals never run! Technical detail: `QuerySet.update()` issues a direct SQL `UPDATE` without instantiating models or calling `Model.save()`, bypassing `auto_now=True`, `full_clean()`, and `pre_save`/`post_save` signals. Production best practice: update `updated_at=timezone.now()` explicitly in `.update(...)`, or iterate/save individually when signals are required.",
    explanation: "Explicitly pass `updated_at=timezone.now()` in `.update()`, and manually trigger follow-up logic/events.",
    fixCode: "from django.utils import timezone\n\nOrder.objects.filter(status='draft').update(\n    status='expired',\n    updated_at=timezone.now(),\n)\n# Manually enqueue any required downstream events after updating."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Unbounded @lru_cache on user/request method",
    prompt: "Why does this FastAPI service OOM-kill after a day?",
    code: "class UserService:\n    @lru_cache(maxsize=None)\n    def get_profile(self, user_id: str):\n        return self.db.fetch(user_id)",
    answer: "In simple terms: `maxsize=None` tells the cache to keep every single user profile in RAM forever without ever deleting old ones. Caching an instance method also traps `self` in memory, causing the server to run out of memory and crash! Technical detail: Unbounded `@lru_cache(maxsize=None)` leaks memory on high-cardinality `user_id` inputs, and decorating a method caches `self` in the key tuple, preventing garbage collection of service instances. Production best practice: use a bounded TTL cache (e.g., `cachetools.TTLCache` or Redis) and avoid `@lru_cache` on instance methods.",
    explanation: "Use bounded `maxsize` / TTL cache (Redis/TTLCache) and avoid `@lru_cache` on instance methods.",
    fixCode: "from cachetools import TTLCache\n\nclass UserService:\n    def __init__(self, db):\n        self.db = db\n        self._cache = TTLCache(maxsize=1024, ttl=300)\n\n    def get_profile(self, user_id: str):\n        if user_id not in self._cache:\n            self._cache[user_id] = self.db.fetch(user_id)\n        return self._cache[user_id]"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Decorating an async function with @lru_cache",
    prompt: "Why does the second call raise RuntimeError: cannot reuse already awaited coroutine?",
    code: "@lru_cache(maxsize=128)\nasync def fetch_rate(pair: str):\n    return await client.get_rate(pair)",
    answer: "In simple terms: `@lru_cache` saves whatever the function returns, and an `async def` function returns a one-time coroutine object—not the final answer. The second caller gets that already-used coroutine and crashes! Technical detail: Decorating an `async def` function with `@lru_cache` caches the coroutine object itself; a coroutine can only be awaited once, so the second `await` raises `RuntimeError: cannot reuse already awaited coroutine`. Production best practice: use `asyncache` / `alru_cache`, or cache an `asyncio.Task` / resolved value manually.",
    explanation: "Use `async-lru` (`@alru_cache`), Redis, or manually cache the resolved value/Task.",
    fixCode: "from async_lru import alru_cache\n\n@alru_cache(maxsize=128, ttl=60)\nasync def fetch_rate(pair: str):\n    return await client.get_rate(pair)"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "asyncio.create_task garbage-collected mid-flight",
    prompt: "Why do background tasks occasionally vanish in Python 3.11+?",
    code: "def trigger_job(payload):\n    asyncio.create_task(run_job(payload))",
    answer: "In simple terms: Python's event loop only keeps a weak grip on background tasks created with `asyncio.create_task()`. If you don't save the returned task in a variable or set, the garbage collector can destroy it mid-flight! Technical detail: The event loop holds only weak references to `Task` objects; an unreferenced `Task` can be garbage-collected and silently lost before completion. Production best practice: store active tasks in a `set` and attach `task.add_done_callback(background_tasks.discard)` (or use `asyncio.TaskGroup`).",
    explanation: "Keep strong references in a module set (`bg_tasks.add(task); task.add_done_callback(bg_tasks.discard)`) or use TaskGroup.",
    fixCode: "import asyncio\n\n_background_tasks: set[asyncio.Task] = set()\n\ndef trigger_job(payload):\n    task = asyncio.create_task(run_job(payload))\n    _background_tasks.add(task)\n    task.add_done_callback(_background_tasks.discard)\n    return task"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Swallowing asyncio.CancelledError breaks shutdown",
    prompt: "Why does this worker ignore task cancellation and timeout?",
    code: "async def worker():\n    while True:\n        try:\n            await process_next()\n        except Exception:\n            pass\n        # In Python 3.7 and older or if catching BaseException:",
    answer: "In simple terms: In modern Python, `asyncio.CancelledError` inherits from `BaseException` (not `Exception`), though older Python or `except BaseException:` catches it by mistake. Swallowing it stops timeouts and clean shutdowns from cancelling the worker! Technical detail: Catching `CancelledError` (or `BaseException`, or returning from `finally`) suppresses cooperative task cancellation, breaking `asyncio.wait_for()`, `TaskGroup`, and graceful shutdown. Production best practice: never catch `BaseException` without re-raising, and always `raise` if you catch `CancelledError` for cleanup.",
    explanation: "Only catch `Exception` (since Python 3.8 CancelledError inherits BaseException) and always re-raise CancelledError after cleanup.",
    fixCode: "import asyncio\n\nasync def worker():\n    while True:\n        try:\n            await process_next()\n        except asyncio.CancelledError:\n            await cleanup()\n            raise\n        except Exception as exc:\n            logger.exception(\"Worker error: %s\", exc)"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Sharing SQLAlchemy AsyncSession across asyncio.gather",
    prompt: "Why does running two repository calls concurrently with `asyncio.gather()` and one SQLAlchemy `AsyncSession` fail intermittently?",
    code: "a, b = await asyncio.gather(\n    repo.get_user(session, user_id),\n    repo.get_orders(session, user_id),\n)",
    answer: "In simple terms: A single SQLAlchemy `AsyncSession` is designed for one task at a time, not multiple `asyncio.gather()` calls sharing it simultaneously. Using it concurrently corrupts its internal state and causes random crashes. Technical detail: `AsyncSession` shares a single underlying async DB connection and state machine that cannot multiplex concurrent queries, raising `IllegalStateChangeError` or protocol errors under `asyncio.gather()`. Production best practice: run queries sequentially on one session, or create a separate `AsyncSession` per concurrent task.",
    explanation: "Run queries sequentially on one session, or give each concurrent task its own session from `SessionLocal()`.",
    fixCode: "async def _fetch_user():\n    async with SessionLocal() as session:\n        return await repo.get_user(session, user_id)\n\nasync def _fetch_orders():\n    async with SessionLocal() as session:\n        return await repo.get_orders(session, user_id)\n\na, b = await asyncio.gather(_fetch_user(), _fetch_orders())"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "unittest.mock patching wrong module path",
    prompt: "Why is the real HTTP call still executed during pytest?",
    code: "# billing.py\nfrom payments import charge_card\n\ndef bill(user):\n    return charge_card(user.card)\n\n# test_billing.py\n@patch('payments.charge_card')\ndef test_bill(mock_charge):\n    bill(fake_user)",
    answer: "In simple terms: `billing.py` already imported its own direct link to `charge_card` when the module loaded. Patching `payments.charge_card` changes the original module, but `billing.py` still points to the real unmocked function! Technical detail: `from payments import charge_card` binds `charge_card` inside `billing`'s module namespace; `@patch('payments.charge_card')` leaves `billing.charge_card` untouched. Production best practice: always patch where the object is looked up (`@patch('billing.charge_card')`).",
    explanation: "Patch where it is looked up: `@patch('billing.charge_card')`.",
    fixCode: "# billing.py\nfrom payments import charge_card\n\ndef bill(user):\n    return charge_card(user.card)\n\n# test_billing.py\n@patch('billing.charge_card')\ndef test_bill(mock_charge):\n    bill(fake_user)\n    mock_charge.assert_called_once_with(fake_user.card)"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "SQL injection via f-string in raw SQL",
    prompt: "Find the critical security vulnerability in `find_user` when interpolating a user-supplied `email` directly into raw SQL.",
    code: "async def find_user(conn, email: str):\n    return await conn.fetch(f\"SELECT * FROM users WHERE email = '{email}'\")",
    answer: "In simple terms: Putting the user's `email` straight into an SQL f-string lets an attacker type special SQL characters like `' OR '1'='1` to hijack your database query. Technical detail: String interpolation in raw SQL enables SQL injection, allowing attackers to bypass filters, exfiltrate tables, or execute stacked statements depending on the driver. Production best practice: always pass values as bound parameters (e.g., `await conn.fetch('SELECT * FROM users WHERE email = $1', email)`).",
    explanation: "Use parameterized queries: `await conn.fetch('SELECT * FROM users WHERE email = $1', email)`.",
    fixCode: "async def find_user(conn, email: str):\n    return await conn.fetch(\n        'SELECT * FROM users WHERE email = $1',\n        email,\n    )"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Django CSRF disabled on cookie-authenticated endpoint",
    prompt: "Identify the security vulnerability in this cookie-authenticated Django money-transfer endpoint decorated with `@csrf_exempt`.",
    code: "@csrf_exempt\n@login_required\ndef transfer_money(request):\n    execute_transfer(request.user, request.POST['to'], request.POST['amount'])",
    answer: "In simple terms: Browsers automatically send your login cookie on every request—even if a shady website tricks you into clicking a hidden form. Turning off CSRF protection on a cookie-authenticated money transfer lets attackers steal funds! Technical detail: Exempting a state-changing, cookie-authenticated endpoint with `@csrf_exempt` allows Cross-Site Request Forgery from third-party origins. Production best practice: keep Django's `CsrfViewMiddleware` enabled for cookie-authenticated views (use `@csrf_exempt` only for stateless token/HMAC-signed webhooks).",
    explanation: "Remove `@csrf_exempt` and require CSRF token validation (plus SameSite cookies).",
    fixCode: "from django.contrib.auth.decorators import login_required\nfrom django.views.decorators.http import require_POST\n\n@require_POST\n@login_required\ndef transfer_money(request):\n    execute_transfer(request.user, request.POST['to'], request.POST['amount'])"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Using eval() / pickle.loads() on untrusted input",
    prompt: "Find the remote code execution vulnerability in this FastAPI endpoint that deserializes uploaded bytes with `pickle.loads()`.",
    code: "@app.post('/import')\nasync def import_state(raw: bytes):\n    obj = pickle.loads(raw)\n    return {'keys': list(obj.keys())}",
    answer: "In simple terms: `pickle.loads()` doesn't just read data—it runs Python instructions hidden inside the uploaded bytes. Anyone who sends a crafted file can run arbitrary commands on your server! Technical detail: `pickle` is a stack-VM format whose `__reduce__` protocol executes arbitrary callables during deserialization, yielding instant Remote Code Execution (RCE) on untrusted input. Production best practice: never unpickle untrusted bytes; use JSON, Pydantic, or MessagePack instead.",
    explanation: "Use safe data formats like JSON validated with Pydantic.",
    fixCode: "class ImportStatePayload(BaseModel):\n    data: dict[str, Any]\n\n@app.post('/import')\nasync def import_state(payload: ImportStatePayload):\n    return {'keys': list(payload.data.keys())}"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Using yaml.load() without SafeLoader",
    prompt: "Spot the security issue in loading user-uploaded configuration text with `yaml.load()` without a safe loader.",
    code: "config = yaml.load(user_uploaded_text)",
    answer: "In simple terms: Plain `yaml.load()` without a safe loader can construct arbitrary Python objects from text, just like `pickle`. A malicious YAML upload can execute code on your server! Technical detail: Legacy `yaml.load(text)` with the default `Loader` allows `!!python/object/apply` tags to execute arbitrary functions (RCE) and fails in newer PyYAML without an explicit `Loader`. Production best practice: always use `yaml.safe_load(user_uploaded_text)`.",
    explanation: "Always call `yaml.safe_load(user_uploaded_text)`.",
    fixCode: "import yaml\n\nconfig = yaml.safe_load(user_uploaded_text)"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Creating httpx.AsyncClient per request",
    prompt: "Why does latency spike and TIME_WAIT sockets pile up?",
    code: "@app.get('/proxy')\nasync def proxy():\n    async with httpx.AsyncClient() as client:\n        return (await client.get('https://internal/api')).json()",
    answer: "In simple terms: Creating a brand-new `httpx.AsyncClient()` on every request opens a fresh TCP and TLS connection every single time, throwing away connection reuse. Under load, that makes requests slow and fills up OS sockets! Technical detail: Per-request `AsyncClient` instantiation prevents HTTP keep-alive connection pooling, forcing full TCP/TLS handshakes per call and exhausting ephemeral ports (`TIME_WAIT`). Production best practice: create one shared `AsyncClient` in FastAPI's `lifespan` and reuse it across requests.",
    explanation: "Create one shared `httpx.AsyncClient` inside FastAPI's `lifespan` context manager.",
    fixCode: "from contextlib import asynccontextmanager\nimport httpx\n\n@asynccontextmanager\nasync def lifespan(app: FastAPI):\n    async with httpx.AsyncClient(timeout=5.0) as client:\n        app.state.http = client\n        yield\n\napp = FastAPI(lifespan=lifespan)\n\n@app.get('/proxy')\nasync def proxy(request: Request):\n    resp = await request.app.state.http.get('https://internal/api')\n    resp.raise_for_status()\n    return resp.json()"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "FastAPI BackgroundTasks accessing closed request DB session",
    prompt: "Why does send_summary crash with SessionClosed / DetachedInstanceError?",
    code: "@app.post('/orders')\nasync def create(order: OrderIn, bg: BackgroundTasks, db = Depends(get_db)):\n    saved = save_order(db, order)\n    bg.add_task(send_summary, db, saved.id)\n    return saved",
    answer: "In simple terms: `BackgroundTasks` runs *after* FastAPI sends the HTTP response, by which time the `get_db` dependency has already closed the database session. Passing that closed `db` into the background task causes it to crash! Technical detail: FastAPI exits `yield` dependencies when the response completes (before `BackgroundTasks` executes), closing `db` and detaching ORM objects (`DetachedInstanceError` / closed session). Production best practice: pass only primitive IDs (`saved.id`) to the background task and open a fresh DB session inside it.",
    explanation: "Pass only primitive IDs (`saved.id`) and open a fresh session inside the background task.",
    fixCode: "def send_summary(order_id: int) -> None:\n    with SessionLocal() as db:\n        order = db.get(Order, order_id)\n        if order is not None:\n            deliver_summary_email(order)\n\n@app.post('/orders')\nasync def create(order: OrderIn, bg: BackgroundTasks, db = Depends(get_db)):\n    saved = save_order(db, order)\n    bg.add_task(send_summary, saved.id)\n    return saved"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Decorator losing function metadata breaks FastAPI",
    prompt: "Why do OpenAPI docs break and show `wrapper` for every route?",
    code: "def log_calls(fn):\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs)\n    return wrapper",
    answer: "In simple terms: Without `@functools.wraps(fn)`, your decorator replaces the route function's name, docstring, and type hints with `wrapper`. FastAPI then reads `wrapper(*args, **kwargs)` instead of your real parameters and breaks OpenAPI docs! Technical detail: A bare decorator overwrites `__name__`, `__doc__`, `__annotations__`, and `__signature__`, blinding FastAPI's signature inspection and Swagger generation. Production best practice: always decorate the inner wrapper with `@functools.wraps(fn)`.",
    explanation: "Decorate `wrapper` with `@functools.wraps(fn)`.",
    fixCode: "import functools\n\ndef log_calls(fn):\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs)\n    return wrapper"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Generator exhausted before second pass",
    prompt: "Why is avg always 0 or ZeroDivisionError?",
    code: "def stats(nums_gen):\n    total = sum(nums_gen)\n    count = len(list(nums_gen))\n    return total / count",
    answer: "In simple terms: A generator is a one-time stream—once `sum(nums_gen)` reads through it, it is completely empty. Calling `list(nums_gen)` right after gets `[]` with length `0`, causing a division-by-zero crash! Technical detail: Generators are single-pass iterators; `sum(nums_gen)` exhausts the iterator so `len(list(nums_gen))` returns `0` and `total / count` raises `ZeroDivisionError`. Production best practice: compute both sum and count in a single pass, or materialize a `list`/`tuple` once if multiple passes are required.",
    explanation: "Track total and count in a single loop, or materialize `nums = list(nums_gen)` if small.",
    fixCode: "def stats(nums_gen):\n    total = 0.0\n    count = 0\n    for n in nums_gen:\n        total += n\n        count += 1\n    if count == 0:\n        raise ValueError('Cannot compute average of an empty iterable')\n    return total / count"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Using `random` instead of `secrets` for tokens",
    prompt: "Find the security flaw in generating password-reset or API tokens using Python's `random.choices()` function.",
    code: "import random, string\ntoken = ''.join(random.choices(string.ascii_letters, k=32))",
    answer: "In simple terms: Python's `random` module is built for games and simulations, not security—if someone sees enough outputs, they can predict future tokens. Password-reset and API tokens must use `secrets` instead. Technical detail: `random` uses a deterministic Mersenne Twister PRNG whose internal state can be reconstructed from observed outputs, making tokens predictable. Production best practice: use `secrets.token_urlsafe(32)` (backed by the OS CSPRNG).",
    explanation: "Use `secrets.token_urlsafe(32)`.",
    fixCode: "import secrets\n\ntoken = secrets.token_urlsafe(32)"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Non-constant-time secret comparison",
    prompt: "Find the timing-attack vulnerability in `verify_webhook` when comparing webhook signatures with the standard `==` operator.",
    code: "def verify_webhook(provided_sig: str, expected_sig: str) -> bool:\n    return provided_sig == expected_sig",
    answer: "In simple terms: Standard `==` stops comparing two strings at the very first letter that doesn't match. An attacker can measure tiny microsecond timing differences to guess a secret webhook signature one character at a time! Technical detail: Short-circuiting `==` leaks prefix match length via response-time side channels (timing attack). Production best practice: always compare secrets, HMACs, and API keys using `hmac.compare_digest(provided_sig, expected_sig)` (constant-time).",
    explanation: "Use `hmac.compare_digest(provided_sig, expected_sig)`.",
    fixCode: "import hmac\n\ndef verify_webhook(provided_sig: str, expected_sig: str) -> bool:\n    return hmac.compare_digest(provided_sig, expected_sig)"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "subprocess.run with shell=True and user input",
    prompt: "Find the command injection vulnerability when invoking ImageMagick via `subprocess.run()` with `shell=True` and user input.",
    code: "subprocess.run(f'convert {filename} out.png', shell=True, check=True)",
    answer: "In simple terms: Passing `shell=True` with user input inside an f-string lets an attacker type `; rm -rf /` in `filename` and run whatever shell commands they want on your server! Technical detail: `shell=True` passes the interpolated string to `/bin/sh -c`, enabling OS command injection via shell metacharacters. Production best practice: pass an argument list (`['convert', filename, 'out.png']`) with `shell=False` (the default) and validate filenames.",
    explanation: "Pass an argument list with `shell=False`: `subprocess.run(['convert', filename, 'out.png'], check=True)`.",
    fixCode: "import subprocess\n\nsubprocess.run(\n    ['convert', filename, 'out.png'],\n    shell=False,\n    check=True,\n)"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Missing timeout on requests/httpx calls",
    prompt: "Why do Gunicorn workers hang permanently under partner outage?",
    code: "resp = requests.post('https://partner.example.com/hook', json=payload)",
    answer: "In simple terms: By default, `requests` has no timeout at all—so if a partner's server hangs, your worker waits forever. A brief partner outage will freeze all your Gunicorn workers and take down your site! Technical detail: `requests` defaults to `timeout=None`, blocking the worker thread indefinitely on stalled TCP reads/connects and exhausting worker capacity. Production best practice: always set an explicit `(connect, read)` timeout (e.g., `timeout=(3.05, 10)`) and handle `requests.Timeout`.",
    explanation: "Always pass explicit connect and read timeouts: `timeout=(2.0, 5.0)`.",
    fixCode: "resp = requests.post(\n    'https://partner.example.com/hook',\n    json=payload,\n    timeout=(2.0, 5.0),\n)\nresp.raise_for_status()"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "threading.local used in asyncio FastAPI app",
    prompt: "Why do request IDs leak between different users' log lines?",
    code: "req_ctx = threading.local()\n@app.middleware('http')\nasync def add_id(request, call_next):\n    req_ctx.id = request.headers.get('X-Request-ID', 'new')\n    return await call_next(request)",
    answer: "In simple terms: `threading.local()` isolates data per OS thread, not per async task. In FastAPI `asyncio`, hundreds of users share the same single thread, so their request IDs constantly overwrite each other! Technical detail: `asyncio` multiplexes concurrent coroutines onto one OS thread; `threading.local` shares one storage slot across all coroutines on that thread, leaking state between users. Production best practice: use `contextvars.ContextVar` (with `.set()` / `.reset(token)`), which isolates state per `asyncio.Task`.",
    explanation: "Use `contextvars.ContextVar('request_id')`.",
    fixCode: "import contextvars\n\nrequest_id_var: contextvars.ContextVar[str] = contextvars.ContextVar('request_id', default='')\n\n@app.middleware('http')\nasync def add_id(request, call_next):\n    token = request_id_var.set(request.headers.get('X-Request-ID', 'new'))\n    try:\n        return await call_next(request)\n    finally:\n        request_id_var.reset(token)"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Mutating class attribute list in __init__less class",
    prompt: "Why do all Cart instances share items?",
    code: "class Cart:\n    items = []\n    def add(self, item):\n        self.items.append(item)",
    answer: "In simple terms: Defining `items = []` directly on the `Cart` class creates one shared list for *all* carts, instead of a separate list for each shopper. Adding an item to one cart puts it in everyone's cart! Technical detail: Mutable class attributes live on `Cart.__dict__` and are shared across every instance; `self.items.append(item)` mutates that single shared list in place. Production best practice: initialize per-instance mutable attributes inside `__init__` (`self.items = []`) or use `@dataclass` with `field(default_factory=list)`.",
    explanation: "Initialize `self.items = []` inside `__init__(self)`.",
    fixCode: "class Cart:\n    def __init__(self):\n        self.items = []\n\n    def add(self, item):\n        self.items.append(item)"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Lock NOT released on exception",
    prompt: "Find the deadlock risk in `update()` if `do_work()` raises an exception before `lock.release()` executes.",
    code: "lock = threading.Lock()\ndef update():\n    lock.acquire()\n    do_work()\n    lock.release()",
    answer: "In simple terms: If `do_work()` throws an error, `lock.release()` is skipped and the lock stays locked forever. Every other thread waiting for that lock will freeze permanently! Technical detail: Manual `lock.acquire()` / `lock.release()` without `try/finally` leaks the held lock on exception exit, causing permanent deadlock. Production best practice: use a `with lock:` context manager so Python guarantees `lock.release()` even when exceptions occur.",
    explanation: "Use context manager `with lock: do_work()`.",
    fixCode: "lock = threading.Lock()\n\ndef update():\n    with lock:\n        do_work()"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Non-atomic balance decrement race in Django",
    prompt: "Why can concurrent requests overdraw a wallet?",
    code: "wallet = Wallet.objects.get(id=wid)\nif wallet.balance >= amount:\n    wallet.balance -= amount\n    wallet.save()",
    answer: "In simple terms: Two requests arriving at the exact same time can both read a $100 wallet balance, both think there's enough money, and both subtract $80—overdrawing the account! Technical detail: Reading `wallet.balance` into Python, checking it, and saving back is a non-atomic TOCTOU (Time-of-Check to Time-of-Use) race condition causing lost updates and negative balances. Production best practice: wrap in `transaction.atomic()` with `select_for_update()`, or use an atomic conditional update `Wallet.objects.filter(id=wid, balance__gte=amount).update(balance=F('balance') - amount)`.",
    explanation: "Use `Wallet.objects.filter(id=wid, balance__gte=amount).update(balance=F('balance') - amount)` or `select_for_update()` inside `transaction.atomic()`.",
    fixCode: "from django.db.models import F\n\nupdated = Wallet.objects.filter(\n    id=wid,\n    balance__gte=amount,\n).update(balance=F('balance') - amount)\nif updated == 0:\n    raise ValueError('Insufficient funds')"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Using list membership check inside big loop",
    prompt: "Why is this taking 40 seconds on 100k items?",
    code: "def find_common(a: list, b: list):\n    return [x for x in a if x in b]",
    answer: "In simple terms: Checking `x in b` on a Python `list` scans `b` from start to finish every single time. Doing that for 100,000 items in `a` means billions of comparisons, taking tens of seconds! Technical detail: List membership (`x in b`) is O(n), making `[x for x in a if x in b]` O(|a| * |b|) quadratic time. Production best practice: convert `b` to a `set` first (`b_set = set(b)`) so each `x in b_set` lookup is O(1) average, reducing total time to O(|a| + |b|).",
    explanation: "Convert `b_set = set(b)` first so membership checks are O(1) average.",
    fixCode: "def find_common(a: list, b: list):\n    b_set = set(b)\n    return [x for x in a if x in b_set]"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "asyncio.wait_for swallows task reference on race",
    prompt: "What subtle bug exists in naive gather timeout?",
    code: "res = await asyncio.gather(call_a(), call_b())",
    answer: "In simple terms: If `call_a()` crashes right away, `asyncio.gather()` raises the error to your function—but it leaves `call_b()` running unsupervised in the background, potentially writing half-finished data! Technical detail: `asyncio.gather()` does not automatically cancel sibling tasks when one task raises an exception, leaking background work and unawaited errors. Production best practice: use Python 3.11+ `async with asyncio.TaskGroup() as tg:`, which cancels siblings automatically on failure.",
    explanation: "Use Python 3.11+ `async with asyncio.TaskGroup()` so sibling tasks are automatically cancelled on failure.",
    fixCode: "async with asyncio.TaskGroup() as tg:\n    task_a = tg.create_task(call_a())\n    task_b = tg.create_task(call_b())\nres = (task_a.result(), task_b.result())"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Path traversal with os.path.join",
    prompt: "Find the path traversal vulnerability in `read_upload` when joining `/var/uploads` with an untrusted `name` via `os.path.join`.",
    code: "def read_upload(name: str):\n    path = os.path.join('/var/uploads', name)\n    return open(path).read()",
    answer: "In simple terms: Surprisingly, `os.path.join('/var/uploads', '/etc/passwd')` throws away `/var/uploads` completely because of the leading `/`! It also lets attackers use `../../` to escape the upload folder and read system files. Technical detail: `os.path.join()` discards all prior path segments if a later component starts with `/`, and does not block `..` directory traversal. Production best practice: resolve with `pathlib.Path('/var/uploads', name).resolve()` and verify `resolved.is_relative_to(base_dir)` (or use `os.path.basename` / safe IDs).",
    explanation: "Resolve with `Path(BASE).joinpath(name).resolve()` and check `target.is_relative_to(BASE.resolve())`.",
    fixCode: "from pathlib import Path\n\nBASE_DIR = Path('/var/uploads').resolve()\n\ndef read_upload(name: str) -> str:\n    target = (BASE_DIR / name).resolve()\n    if not target.is_relative_to(BASE_DIR):\n        raise ValueError('Invalid upload path')\n    with target.open(encoding='utf-8') as f:\n        return f.read()"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Dict iteration order assumption with set",
    prompt: "Why does this deduplication break order randomly across restarts?",
    code: "unique = list(set(items))",
    answer: "In simple terms: Python `set`s have no guaranteed order, and Python scrambles string hashes differently every time the program restarts. So converting a list to a `set` and back gives you a random order on every run! Technical detail: `set` iteration order depends on hash table probing and `PYTHONHASHSEED` randomization across processes, breaking deterministic ordering. Production best practice: preserve first-seen order in O(n) time using `list(dict.fromkeys(items))`.",
    explanation: "Use `list(dict.fromkeys(items))` to preserve insertion order in O(n).",
    fixCode: "unique = list(dict.fromkeys(items))"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Calling super() without arguments fails or skips MRO",
    prompt: "What breaks under multiple inheritance when `B.save()` hardcodes `A.save(self)` instead of using cooperative `super()`?",
    code: "class B(A):\n    def save(self):\n        A.save(self)",
    answer: "In simple terms: Calling `A.save(self)` directly skips Python's smart inheritance chain (`MRO`). In a diamond inheritance setup, a sibling class's `save()` method gets skipped completely or `A.save()` runs twice! Technical detail: Hardcoding `A.save(self)` bypasses cooperative `super()` dispatch along `type(self).__mro__`, breaking multiple-inheritance mixins and diamond hierarchies. Production best practice: always use `super().save()` so every class in the MRO runs once in order.",
    explanation: "Use `super().save()`.",
    fixCode: "class B(A):\n    def save(self):\n        super().save()"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Django migrations editing already-applied file",
    prompt: "Why did staging and production database schemas diverge after editing an already-applied Django migration file?",
    code: "# Developer edited 0003_add_status.py after merging to main\n# Added max_length=64 and a new field",
    answer: "In simple terms: Django only checks migration filenames (like `0003_add_status`) in its database table—it doesn't check if you edited the file's contents later. Since production already marked `0003` as done, it silently ignores your edits! Technical detail: Django tracks applied migrations by name in `django_migrations`, not by content checksum; editing an already-applied migration causes schema drift between fresh/staging DBs and production. Production best practice: never edit applied migrations—always create a new `makemigrations` file for schema changes.",
    explanation: "Always create a new migration (`makemigrations`) for schema changes after merge.",
    fixCode: "# Revert edits to the already-applied 0003_add_status.py,\n# update models.py, then generate a new forward migration:\n#   python manage.py makemigrations\n#   python manage.py migrate\n\nclass Migration(migrations.Migration):\n    dependencies = [('app', '0003_add_status')]\n    operations = [\n        migrations.AlterField(\n            model_name='order',\n            name='status',\n            field=models.CharField(max_length=64),\n        ),\n        migrations.AddField(\n            model_name='order',\n            name='reason',\n            field=models.TextField(default=''),\n        ),\n    ]"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "FastAPI returning ORM object directly without schema",
    prompt: "What sensitive data can leak in the API response when this FastAPI route returns a SQLAlchemy ORM object directly?",
    code: "@app.get('/users/{id}')\nasync def get_user(id: int, db = Depends(get_db)):\n    return await db.get(User, id)",
    answer: "In simple terms: Returning a database model straight from a FastAPI route dumps *every* column into JSON—including sensitive fields like `password_hash` or `is_superuser`. It can also crash when trying to serialize unloaded relationships. Technical detail: Returning an ORM instance without `response_model` exposes internal/sensitive columns and triggers lazy-loading errors (`MissingGreenlet`) on async sessions. Production best practice: always define an explicit Pydantic `response_model` (e.g., `UserOut`) containing only safe public fields.",
    explanation: "Always declare an explicit Pydantic `response_model=UserPublic`.",
    fixCode: "class UserPublic(BaseModel):\n    model_config = ConfigDict(from_attributes=True)\n    id: int\n    email: str\n\n@app.get('/users/{id}', response_model=UserPublic)\nasync def get_user(id: int, db = Depends(get_db)):\n    user = await db.get(User, id)\n    if user is None:\n        raise HTTPException(status_code=404, detail='User not found')\n    return user"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Pydantic v2 validator forgetting return value",
    prompt: "Why does `user.email` unexpectedly become `None` after this Pydantic v2 `@field_validator` runs?",
    code: "class User(BaseModel):\n    email: str\n    @field_validator('email')\n    @classmethod\n    def normalize(cls, v: str):\n        v.strip().lower()",
    answer: "In simple terms: The validator cleans up the email string with `.strip().lower()` and then forgets to `return` it! In Python, a function with no `return` gives back `None`, wiping out `user.email`. Technical detail: Pydantic v2 `@field_validator` methods must return the validated/transformed value; omitting `return` returns `None`, which fails `str` validation or overwrites the field with `None`. Production best practice: end every `@field_validator` with `return v.strip().lower()`.",
    explanation: "Write `return v.strip().lower()`.",
    fixCode: "class User(BaseModel):\n    email: str\n\n    @field_validator('email')\n    @classmethod\n    def normalize(cls, v: str) -> str:\n        return v.strip().lower()"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Using pytest fixture without realizing scope='module' mutates",
    prompt: "Why does test_b fail only when run after test_a?",
    code: "@pytest.fixture(scope='module')\ndef cfg():\n    return {'retries': 3}\n\ndef test_a(cfg):\n    cfg['retries'] = 0\n\ndef test_b(cfg):\n    assert cfg['retries'] == 3",
    answer: "In simple terms: A `scope='module'` fixture is created once and shared by every test in that file. When `test_a` changes `cfg['retries'] = 0`, `test_b` sees that modified dict and fails—making tests pass or fail depending on run order! Technical detail: Mutating a module/session-scoped fixture leaks state across tests, violating test isolation and causing order-dependent flakiness. Production best practice: use default `scope='function'` for mutable fixtures, or return immutable types (`MappingProxyType`, frozen dataclasses).",
    explanation: "Use function scope (default) or return a fresh copy / immutable object.",
    fixCode: "@pytest.fixture\ndef cfg():\n    return {'retries': 3}\n\ndef test_a(cfg):\n    cfg['retries'] = 0\n\ndef test_b(cfg):\n    assert cfg['retries'] == 3"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Forgetting to call yield inside contextmanager",
    prompt: "What happens if setup raises before try?",
    code: "@contextmanager\ndef db_conn():\n    conn = open_conn()\n    yield conn\n    conn.close()",
    answer: "In simple terms: If an error happens inside the caller's `with db_conn():` block, Python throws the error right at the `yield` line. Without a `try/finally:` around `yield`, `conn.close()` is skipped and the database connection leaks! Technical detail: In `@contextmanager` generators, exceptions raised inside the `with` block are thrown into `yield`; any cleanup after `yield` is bypassed unless wrapped in `try: yield conn finally: conn.close()`. Production best practice: always wrap `yield` in `try ... finally:` inside `@contextmanager` functions.",
    explanation: "Always write `try: yield conn finally: conn.close()`.",
    fixCode: "from contextlib import contextmanager\n\n@contextmanager\ndef db_conn():\n    conn = open_conn()\n    try:\n        yield conn\n    finally:\n        conn.close()"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Returning a generator from inside with open()",
    prompt: "Why does iterating the returned generator fail with ValueError: I/O operation on closed file?",
    code: "def read_lines(path):\n    with open(path) as f:\n        return (line.strip() for line in f)",
    answer: "In simple terms: Returning a lazy generator from inside `with open(path)` closes the file the instant the function returns. When the caller later loops over that generator, the file is already closed and crashes! Technical detail: Exiting the `with` block runs `f.__exit__()` immediately on `return`, closing the file before the lazy generator expression `(line.strip() for line in f)` ever reads a line, raising `ValueError: I/O operation on closed file`. Production best practice: `yield` inside the `with` block (`for line in f: yield line.strip()`) so the file stays open until iteration finishes.",
    explanation: "Use `yield line.strip()` inside the `with` block (`for line in f: yield line.strip()`).",
    fixCode: "def read_lines(path):\n    with open(path, encoding='utf-8') as f:\n        for line in f:\n            yield line.strip()"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Celery task receiving ORM instance instead of ID",
    prompt: "Why does Celery fail with EncodeError or process stale data?",
    code: "order = Order.objects.create(status='pending')\nprocess_order.delay(order)",
    answer: "In simple terms: Sending a whole database model object to a Celery background worker fails because JSON can't serialize live DB models. Even if it could, the data inside that copy might be outdated by the time the worker runs! Technical detail: Django/SQLAlchemy ORM instances are not JSON-serializable (and enabling `pickle` is a security risk), and serialized snapshots become stale while queued. Production best practice: pass only the primary key (`process_order.delay(order.id)`) and fetch fresh state inside the task.",
    explanation: "Pass `order.id` and re-fetch inside the task after `transaction.on_commit`.",
    fixCode: "from django.db import transaction\n\nwith transaction.atomic():\n    order = Order.objects.create(status='pending')\n    transaction.on_commit(lambda: process_order.delay(order.id))"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Comparing aware and naive datetimes",
    prompt: "Why does comparing `datetime.now(timezone.utc)` against a legacy naive `user.last_login` column raise `TypeError`?",
    code: "now = datetime.now(timezone.utc)\nif now > user.last_login:  # naive from legacy column\n    ...",
    answer: "In simple terms: Comparing a timezone-aware date (that knows it's UTC) with an old naive date (that has no timezone) confuses Python, so it refuses to guess and raises a `TypeError`. Technical detail: Python forbids ordering or subtracting offset-aware and offset-naive `datetime` objects (`TypeError: can't compare offset-naive and offset-aware datetimes`). Production best practice: store and use timezone-aware UTC datetimes everywhere (`datetime.now(timezone.utc)`), normalizing legacy naive values with `.replace(tzinfo=timezone.utc)` at the boundary.",
    explanation: "Normalize all datetimes to timezone-aware UTC at boundaries.",
    fixCode: "from datetime import datetime, timezone\n\nnow = datetime.now(timezone.utc)\nlast_login = (\n    user.last_login\n    if user.last_login.tzinfo is not None\n    else user.last_login.replace(tzinfo=timezone.utc)\n)\nif now > last_login:\n    ..."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Modifying dict inside defaultdict read",
    prompt: "Why does memory grow on invalid lookups?",
    code: "def get_items(groups, user_id):\n    return groups[user_id]  # defaultdict(list)",
    answer: "In simple terms: Reading a missing key from a `defaultdict(list)` doesn't just return `[]`—it permanently saves a new empty list in the dictionary for that key! Repeated lookups for invalid user IDs slowly fill up memory. Technical detail: `defaultdict.__missing__` inserts `default_factory()` into the dict on every missing-key `[]` lookup, leaking memory on untrusted/non-existent keys. Production best practice: use `groups.get(user_id, ())` for read-only lookups so missing keys don't mutate the dict.",
    explanation: "Use `groups.get(user_id, ())` for read-only lookups.",
    fixCode: "def get_items(groups, user_id):\n    return groups.get(user_id, ())"
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "multiprocessing passing unpicklable lambda",
    prompt: "Why does this fail on macOS/Windows ('spawn' start method)?",
    code: "with ProcessPoolExecutor() as pool:\n    res = list(pool.map(lambda x: x * x, [1, 2, 3]))",
    answer: "In simple terms: On Windows and macOS, `ProcessPoolExecutor` starts fresh worker processes that need to serialize (pickle) the function you send them. Lambdas and inner functions can't be pickled, so it crashes! Technical detail: The `spawn` start method (default on Windows/macOS and recommended on Linux) pickles the target callable by module + `__qualname__`; anonymous `lambda`s and local closures cannot be imported by workers, raising `PicklingError`. Production best practice: define a top-level `def` function and pass it to `pool.map()`.",
    explanation: "Define a top-level named `def square(x): return x * x` function.",
    fixCode: "from concurrent.futures import ProcessPoolExecutor\n\ndef square(x: int) -> int:\n    return x * x\n\nif __name__ == '__main__':\n    with ProcessPoolExecutor() as pool:\n        res = list(pool.map(square, [1, 2, 3]))"
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "GIL does NOT make compound dict/list ops thread-safe",
    prompt: "Why can this counter lose updates under multiple threads?",
    code: "def inc(counts, key):\n    counts[key] = counts.get(key, 0) + 1",
    answer: "In simple terms: People often think Python's GIL makes all code thread-safe, but Python can still switch threads halfway through reading a count, adding 1, and writing it back. Two threads can read the same count and lose an update! Technical detail: `counts[key] = counts.get(key, 0) + 1` compiles to multiple bytecode instructions; CPython can release/switch the GIL between bytecode ops (and free-threaded Python 3.13+ runs threads truly in parallel), causing lost updates. Production best practice: guard shared mutable state with a `threading.Lock`.",
    explanation: "Protect compound updates with a `threading.Lock`.",
    fixCode: "import threading\n\ncounts_lock = threading.Lock()\n\ndef inc(counts, key):\n    with counts_lock:\n        counts[key] = counts.get(key, 0) + 1"
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "Multiprocessing fork() after threads/DB pool initialized",
    prompt: "Why do forked Gunicorn/Celery workers randomly deadlock on PostgreSQL calls?",
    code: "# Pre-fork app imports and opens DB connection at module import time\nengine = create_engine(DB_URL)\nconn = engine.connect()",
    answer: "In simple terms: Opening a database connection *before* a server forks worker processes shares the exact same network socket and internal locks across every worker. When two workers talk to Postgres on the same socket at once, they deadlock or scramble data! Technical detail: `os.fork()` clones only the calling thread while duplicating locked C-level mutexes and open socket FDs into child processes, corrupting libpq/TLS wire state and deadlocking. Production best practice: initialize DB engines/pools inside a post-fork worker hook (or use `spawn` / lazy per-worker init).",
    explanation: "Initialize DB pools/threads AFTER fork (in `post_fork` hooks or FastAPI `lifespan` per worker) or call `engine.dispose(close=False)`.",
    fixCode: "from sqlalchemy import create_engine\n\n# Create the engine lazily inside each forked worker (post_fork / lifespan),\n# or dispose inherited sockets immediately after fork:\ndef on_worker_post_fork(server, worker):\n    engine.dispose(close=False)"
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "Reference cycle blocking GC when global registry caches frames",
    prompt: "Why does saving exception tracebacks in a list leak gigabytes?",
    code: "recent_errors = []\ntry:\n    handle(big_dataframe)\nexcept Exception as e:\n    recent_errors.append(e)",
    answer: "In simple terms: Saving caught exception objects in a global list doesn't just save the error message—each exception holds a traceback that keeps every local variable from that function (like a huge DataFrame) alive in memory forever! Technical detail: `e.__traceback__` chains stack frames (`tb_frame`), keeping `f_locals` (including `big_dataframe`) strongly referenced for as long as `e` stays in `recent_errors`. Production best practice: log or format the traceback string immediately (`traceback.format_exc()`) and never store live `Exception` instances long-term.",
    explanation: "Store formatted strings (`traceback.format_exc()`) or metadata dicts instead of raw Exception objects.",
    fixCode: "import traceback\n\nrecent_errors = []\ntry:\n    handle(big_dataframe)\nexcept Exception as exc:\n    recent_errors.append({\n        'type': type(exc).__name__,\n        'message': str(exc),\n        'traceback': traceback.format_exc(),\n    })"
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "FastAPI Depends returning shared mutable object",
    prompt: "Why does `items` accumulate across requests with same signature?",
    code: "async def get_filters(tags: list[str] = []):\n    return tags",
    answer: "In simple terms: Just like in normal Python, putting `tags: list[str] = []` in a FastAPI dependency shares one list across all requests. Appending to `tags` in one request leaks those tags into future requests! Technical detail: Python evaluates default `[]` once at function definition time; mutating the returned list in a route or downstream dependency mutates the shared default across requests. Production best practice: use `tags: list[str] | None = Query(default=None)` or `Annotated[list[str], Query()] = ()` and never mutate default parameters.",
    explanation: "Use `Query(default_factory=list)` or `tags: list[str] | None = None`.",
    fixCode: "from typing import Annotated\nfrom fastapi import Query\n\nasync def get_filters(tags: Annotated[list[str] | None, Query()] = None):\n    return list(tags) if tags is not None else []"
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "Async generator closed lazily leaks DB connection",
    prompt: "Why does breaking early out of `async for` exhaust the pool?",
    code: "async def stream_rows():\n    async with pool.acquire() as conn:\n        async for row in conn.cursor('SELECT * FROM huge'):\n            yield row\n\nasync for row in stream_rows():\n    if row['id'] == 5:\n        break",
    answer: "In simple terms: If you `break` out of an `async for` loop early, the async generator pauses in the middle with the database connection still open. It won't return that connection to the pool until garbage collection eventually cleans it up! Technical detail: Breaking early leaves the async generator suspended inside `async with pool.acquire()`; cleanup waits for GC finalization (or loop shutdown), exhausting the connection pool under load. Production best practice: always wrap iteration in `async with contextlib.aclosing(stream_rows()) as rows:` so `aclose()` runs deterministically on break.",
    explanation: "Wrap iteration with `async with contextlib.aclosing(stream_rows()) as rows:`.",
    fixCode: "import contextlib\n\nasync def stream_rows():\n    async with pool.acquire() as conn:\n        async for row in conn.cursor('SELECT * FROM huge'):\n            yield row\n\nasync with contextlib.aclosing(stream_rows()) as rows:\n    async for row in rows:\n        if row['id'] == 5:\n            break"
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "WeakKeyDictionary / __hash__ missing when __eq__ defined",
    prompt: "Why does placing User in a set raise TypeError: unhashable type?",
    code: "class User:\n    def __init__(self, email): self.email = email\n    def __eq__(self, other):\n        return isinstance(other, User) and self.email == other.email",
    answer: "In simple terms: When you define custom `__eq__` on a class without also defining `__hash__`, Python automatically disables hashing for that class. Trying to put `User` objects in a `set` or use them as `dict` keys then crashes! Technical detail: Python 3 sets `__hash__ = None` whenever a class overrides `__eq__` without overriding `__hash__`, preserving the hashability invariant (`a == b => hash(a) == hash(b)`) and raising `TypeError: unhashable type`. Production best practice: implement `__hash__` using immutable identity fields (or use `@dataclass(frozen=True)`).",
    explanation: "Define `__hash__` using the same immutable fields (`return hash(self.email)`) or use `@dataclass(frozen=True)`.",
    fixCode: "class User:\n    def __init__(self, email: str):\n        self._email = email\n\n    @property\n    def email(self) -> str:\n        return self._email\n\n    def __eq__(self, other):\n        return isinstance(other, User) and self._email == other._email\n\n    def __hash__(self) -> int:\n        return hash(self._email)"
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "ReDoS catastrophic backtracking regex",
    prompt: "Why can a 35-character input freeze the entire Python process?",
    code: "EMAIL_RE = re.compile(r'^([a-zA-Z0-9]+)+@example\\.com$')\nEMAIL_RE.match('a' * 30 + '!')",
    answer: "In simple terms: Putting a `+` repeater inside another `+` repeater like `([a-zA-Z0-9]+)+` creates millions of ways to fail matching a bad string like `'aaaa...!'`. Python's regex engine tries every combination, freezing the entire app! Technical detail: Nested quantifiers cause catastrophic exponential O(2^n) backtracking (ReDoS) in Python's NFA `re` engine while holding the GIL, blocking all threads/event-loop tasks. Production best practice: rewrite without nested quantifiers (`^[a-zA-Z0-9]+@example\\.com$`), use atomic grouping `(?>...)` (Python 3.11+), or use `re2`.",
    explanation: "Remove nested quantifiers (`r'^[a-zA-Z0-9]+@example\\.com$'`) or use possessive quantifiers/re2.",
    fixCode: "import re\n\nEMAIL_RE = re.compile(r'^[a-zA-Z0-9]+@example\\.com$')\nEMAIL_RE.match('a' * 30 + '!')"
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "SQLAlchemy expire_on_commit triggers MissingGreenlet",
    prompt: "Why does reading user.name right after await session.commit() crash?",
    code: "user = User(name='Ada')\nsession.add(user)\nawait session.commit()\nreturn user.name",
    answer: "In simple terms: After `await session.commit()`, SQLAlchemy marks all object fields as \"expired\" so they'll re-fetch fresh data next time you read them. In async mode, reading `user.name` tries to do a hidden sync database query and crashes! Technical detail: Default `expire_on_commit=True` expires attributes on `commit()`; accessing `user.name` afterward triggers implicit lazy-load I/O outside a greenlet context, raising `MissingGreenlet`. Production best practice: configure `async_sessionmaker(..., expire_on_commit=False)` or read/copy needed fields into a DTO before/during commit.",
    explanation: "Configure `async_sessionmaker(expire_on_commit=False)` or read/refresh fields before returning.",
    fixCode: "SessionLocal = async_sessionmaker(engine, expire_on_commit=False)\n\nasync with SessionLocal() as session:\n    user = User(name='Ada')\n    session.add(user)\n    await session.commit()\n    return user.name"
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "Django bulk_create missing PostgreSQL unique check bug / signal skip",
    prompt: "Why does code relying on `obj.id` break with older DB backends or `ignore_conflicts=True`?",
    code: "objs = [Tag(name=n) for n in names]\ncreated = Tag.objects.bulk_create(objs, ignore_conflicts=True)\nids = [o.id for o in created]",
    answer: "In simple terms: Using `bulk_create(..., ignore_conflicts=True)` tells PostgreSQL to skip duplicate rows silently, and in that mode PostgreSQL doesn't send back the newly generated IDs. So `o.id` stays `None` on every object! Technical detail: `bulk_create(ignore_conflicts=True)` omits `RETURNING id` on PostgreSQL (and older backends), leaving primary keys unset (`None`) on returned model instances. Production best practice: re-query the rows by their natural/unique keys after `bulk_create`, or omit `ignore_conflicts` when IDs are needed.",
    explanation: "Re-query `Tag.objects.filter(name__in=names)` after `bulk_create(ignore_conflicts=True)`.",
    fixCode: "objs = [Tag(name=n) for n in names]\nTag.objects.bulk_create(objs, ignore_conflicts=True)\nids = list(\n    Tag.objects.filter(name__in=names).values_list('id', flat=True)\n)"
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "Mutable dict key via __hash__ changing over time",
    prompt: "Why can't `item` be found in `seen` after renaming?",
    code: "class Item:\n    def __init__(self, name): self.name = name\n    def __eq__(self, o): return self.name == o.name\n    def __hash__(self): return hash(self.name)\n\nx = Item('a')\nseen = {x}\nx.name = 'b'\nprint(x in seen)",
    answer: "In simple terms: Putting `x` into a `set` files it in a bucket based on `hash('a')`. When you rename `x.name = 'b'`, its hash changes, so `x in seen` looks in the new `'b'` bucket and wrongly says `False`! Technical detail: Mutating an attribute used in `__hash__()`/`__eq__()` after inserting an object into a `set`/`dict` breaks bucket lookup (`x in seen` probes the wrong slot and leaks `x` in the original slot). Production best practice: keep hashable keys immutable (`@dataclass(frozen=True)` or read-only `@property`).",
    explanation: "Make hashable domain objects immutable (`@dataclass(frozen=True)`).",
    fixCode: "from dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass Item:\n    name: str\n\nx = Item('a')\nseen = {x}\n# Replace rather than mutate when renaming:\ny = Item('b')\nseen.discard(x)\nseen.add(y)\nprint(y in seen)"
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "Django Signal duplicate registration on autoreload/import",
    prompt: "Why does the welcome email send twice per user signup?",
    code: "@receiver(post_save, sender=User)\ndef send_welcome(sender, instance, created, **kwargs):\n    if created:\n        email_user(instance)",
    answer: "In simple terms: If `signals.py` gets imported twice via two slightly different import paths, `@receiver` connects `send_welcome` twice. Every new user then gets two welcome emails! Technical detail: Without a unique `dispatch_uid`, importing the signal module under two module names (e.g., `app.signals` vs `project.app.signals`) or during reloads registers duplicate receiver callbacks. Production best practice: always pass a unique `dispatch_uid='send_welcome_email'` to `@receiver(...)` and import signals cleanly inside `AppConfig.ready()`.",
    explanation: "Pass a unique `dispatch_uid='unique_send_welcome'` and import signals cleanly once in `AppConfig.ready()`.",
    fixCode: "from django.db.models.signals import post_save\nfrom django.dispatch import receiver\n\n@receiver(post_save, sender=User, dispatch_uid='users_send_welcome_email')\ndef send_welcome(sender, instance, created, **kwargs):\n    if created:\n        email_user(instance)"
  },

  // ==================== FIX_CODE (74) ====================
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix mutable default list parameter",
    prompt: "Ensure each call gets its own fresh list when omitted.",
    code: "def add_item(item, items=[]):\n    items.append(item)\n    return items",
    fixCode: "def add_item(item, items=None):\n    if items is None:\n        items = []\n    items.append(item)\n    return items",
    answer: "Use None sentinel and allocate a fresh list inside the function body.",
    explanation: "Python evaluates default parameter expressions once when `def` executes, so `items=[]` reuses the exact same list across every call that omits it. Using `None` as a sentinel ensures each call allocates a brand-new list at runtime."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix list removal while iterating",
    prompt: "Remove all negative numbers without skipping elements.",
    code: "for n in nums:\n    if n < 0:\n        nums.remove(n)",
    fixCode: "nums[:] = [n for n in nums if n >= 0]",
    answer: "Slice assignment updates the original list cleanly in O(n) without iterator skipping.",
    explanation: "Calling `nums.remove(n)` inside `for n in nums:` shifts later elements left while the list iterator's internal index still increments, causing adjacent matching elements to be skipped. Slice assignment `nums[:] = [...]` filters in a single O(n) pass while preserving references to the original list object."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix 2D grid shared-row aliasing",
    prompt: "Create 3 independent rows of 3 zeros.",
    code: "grid = [[0] * 3] * 3",
    fixCode: "grid = [[0] * 3 for _ in range(3)]",
    answer: "List comprehension evaluates `[0] * 3` separately for each row.",
    explanation: "Multiplying a list containing a mutable inner list (`[[0] * 3] * 3`) repeats references to the same inner list object three times, so mutating one row mutates all rows. The list comprehension runs `[0] * 3` on each iteration, creating distinct row lists."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix string equality check using `is`",
    prompt: "Fix the identity-vs-equality bug in `is_prod` so dynamically constructed `'production'` strings match reliably.",
    code: "def is_prod(env):\n    return env is 'production'",
    fixCode: "def is_prod(env):\n    return env == 'production'",
    answer: "Use == for string/value equality; reserve `is` for None/singletons.",
    explanation: "The `is` operator tests object identity (`id(a) == id(b)`), not textual equality; non-interned strings with identical contents can evaluate to `False` under `is` (and Python 3.8+ emits a SyntaxWarning). Value equality with `==` compares string contents reliably."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix unclosed file descriptor",
    prompt: "Guarantee the file closes even on parse error.",
    code: "f = open(path)\ndata = json.load(f)\nf.close()",
    fixCode: "with open(path, encoding='utf-8') as f:\n    data = json.load(f)",
    answer: "Context manager guarantees closure on both normal exit and exceptions.",
    explanation: "Without a `with` block, any exception raised by `json.load(f)` skips `f.close()` and leaves the OS file descriptor open until garbage collection (or never on non-refcounted runtimes). The context manager invokes `__exit__()` on every exit path, guaranteeing deterministic cleanup."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix bare except clause",
    prompt: "Fix this bare `except:` clause so it stops swallowing `KeyboardInterrupt`, `SystemExit`, and unexpected bugs.",
    code: "try:\n    return int(raw)\nexcept:\n    return 0",
    fixCode: "try:\n    return int(raw)\nexcept (ValueError, TypeError):\n    return 0",
    answer: "Catch only the specific expected exception types.",
    explanation: "A bare `except:` catches `BaseException` subclasses including `KeyboardInterrupt`, `SystemExit`, and programming errors like `NameError`, masking crashes and preventing graceful shutdown. Restricting the clause to `(ValueError, TypeError)` only handles expected conversion failures."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix sort() return value assignment",
    prompt: "Return a sorted copy without assigning None.",
    code: "def sorted_scores(scores):\n    return scores.sort(reverse=True)",
    fixCode: "def sorted_scores(scores):\n    return sorted(scores, reverse=True)",
    answer: "sorted() returns a new sorted list while leaving the caller's list untouched.",
    explanation: "`list.sort()` sorts the list in place and always returns `None`, so returning its result silently discards the sorted data while mutating the caller's list as a side effect. Built-in `sorted()` constructs and returns a new sorted list without altering the original sequence."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix falsy zero treated as missing",
    prompt: "Respect explicit timeout=0 instead of overriding it to 30.",
    code: "def connect(timeout=None):\n    if not timeout:\n        timeout = 30\n    return timeout",
    fixCode: "def connect(timeout=None):\n    if timeout is None:\n        timeout = 30\n    return timeout",
    answer: "Check `is None` explicitly whenever 0 or '' is a valid value.",
    explanation: "Because `0` is falsy in Python, `if not timeout:` cannot distinguish an omitted parameter from an explicit `timeout=0`, silently overwriting a valid value with 30. Checking `is None` tests specifically for absence."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix broken `or` membership condition",
    prompt: "Check whether role is 'admin' or 'owner'.",
    code: "if role == 'admin' or 'owner':\n    allow()",
    fixCode: "if role in {'admin', 'owner'}:\n    allow()",
    answer: "Use set membership instead of bare string literal after `or`.",
    explanation: "Operator precedence parses `role == 'admin' or 'owner'` as `(role == 'admin') or 'owner'`, and any non-empty string is always truthy so the branch executes for every role. Set membership `role in {'admin', 'owner'}` accurately compares against each allowed value in O(1)."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix string concatenation in loop",
    prompt: "Fix this loop to build a comma-separated string in O(n) time without repeated immutable string allocations.",
    code: "s = ''\nfor x in items:\n    s += str(x) + ','",
    fixCode: "s = ','.join(str(x) for x in items)",
    answer: "str.join allocates the result buffer once in O(n) time.",
    explanation: "Because Python strings are immutable, repeated `+=` concatenation in a loop can allocate and copy progressively larger buffers, degrading toward O(n^2) time and extra memory churn. `','.join(...)` computes the exact output length once and copies each segment in O(n) without leaving a trailing comma."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix float precision in financial addition",
    prompt: "Ensure 0.10 + 0.20 equals exact 0.30.",
    code: "total = 0.10 + 0.20",
    fixCode: "from decimal import Decimal\ntotal = Decimal('0.10') + Decimal('0.20')",
    answer: "Construct Decimal from strings for exact base-10 arithmetic.",
    explanation: "IEEE-754 binary floating-point cannot represent base-10 fractions like 0.1 and 0.2 exactly, producing `0.30000000000000004`. Passing string literals to `Decimal` preserves exact decimal digits and avoids rounding drift in billing and ledger math."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix dict mutation during iteration",
    prompt: "Fix this dictionary cleanup loop to delete expired token keys cleanly without raising `RuntimeError`.",
    code: "for k, exp in tokens.items():\n    if exp < now:\n        del tokens[k]",
    fixCode: "expired = [k for k, exp in tokens.items() if exp < now]\nfor k in expired:\n    del tokens[k]",
    answer: "Collect keys to delete first before mutating the dict.",
    explanation: "Removing a key directly while iterating `tokens.items()` mutates the dict's underlying table during traversal, triggering `RuntimeError: dictionary changed size during iteration`. Collecting expired keys first decouples iteration from mutation."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix single-element tuple syntax",
    prompt: "Fix this definition so `DOMAINS` is a valid 1-element tuple rather than a plain string.",
    code: "DOMAINS = ('example.com')",
    fixCode: "DOMAINS = ('example.com',)",
    answer: "The trailing comma makes it a tuple rather than a bare str.",
    explanation: "Parentheses alone only group expressions, so `('example.com')` evaluates to a plain `str` whose iteration yields individual characters. In Python syntax, the trailing comma is what actually constructs a 1-element tuple."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix eager setdefault() expensive lookup",
    prompt: "Avoid calling load_user() when the user is already cached.",
    code: "user = cache.setdefault(uid, load_user(uid))",
    fixCode: "if uid not in cache:\n    cache[uid] = load_user(uid)\nuser = cache[uid]",
    answer: "Compute the fallback only on a cache miss.",
    explanation: "Python evaluates all function arguments eagerly before entering `setdefault()`, so `load_user(uid)` hits the database on every cache hit only for its return value to be discarded. Guarding with `if uid not in cache:` invokes the expensive lookup exclusively on cache misses."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix lazy logging evaluation",
    prompt: "Avoid formatting expensive payloads when DEBUG is disabled.",
    code: "logger.debug(f'Body: {json.dumps(payload)}')",
    fixCode: "logger.debug('Body: %s', payload)",
    answer: "Pass arguments lazily with %s formatting so logging skips work when suppressed.",
    explanation: "An f-string is evaluated eagerly at the call site, wasting CPU on `json.dumps(payload)` even when the logger level suppresses DEBUG messages. Passing `%s` and the raw object lets the logging module defer string interpolation until the record is actually emitted."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix shadowed built-in name",
    prompt: "Fix `count_words` to avoid shadowing Python's built-in `str` and `list` names inside the function scope.",
    code: "def count_words(str):\n    list = str.split()\n    return len(list)",
    fixCode: "def count_words(text: str) -> int:\n    words = text.split()\n    return len(words)",
    answer: "Use descriptive domain names instead of built-in identifiers.",
    explanation: "Naming a parameter `str` and a variable `list` overrides the built-in constructors in local scope, causing confusing `TypeError` failures if later code calls `str()` or `list()`. Descriptive names keep the built-in namespace intact."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix class attribute shared list",
    prompt: "Give every Cart instance its own items list.",
    code: "class Cart:\n    items = []\n    def add(self, x): self.items.append(x)",
    fixCode: "class Cart:\n    def __init__(self):\n        self.items = []\n    def add(self, x):\n        self.items.append(x)",
    answer: "Initialize mutable instance state inside __init__ (or use dataclass default_factory).",
    explanation: "Defining `items = []` in the class body attaches a single shared list object to the class itself, so mutations via `self.items.append()` leak across every `Cart` instance. Assigning `self.items = []` inside `__init__` binds a separate list to each instance dictionary."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix order-losing deduplication",
    prompt: "Fix this deduplication expression so it removes duplicate IDs while preserving first-occurrence insertion order.",
    code: "unique_ids = list(set(ids))",
    fixCode: "unique_ids = list(dict.fromkeys(ids))",
    answer: "dict.fromkeys preserves insertion order in O(n) time.",
    explanation: "Converting to a `set` strips duplicate values but discards original ordering because hash-table iteration depends on randomized `PYTHONHASHSEED` values. Since Python 3.7 guarantees dict insertion order, `dict.fromkeys(ids)` deduplicates while preserving first-seen order."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix zip silently dropping extra items",
    prompt: "Fail fast if keys and values differ in length.",
    code: "mapping = dict(zip(keys, values))",
    fixCode: "mapping = dict(zip(keys, values, strict=True))",
    answer: "strict=True (Python 3.10+) raises ValueError on mismatched lengths.",
    explanation: "By default, `zip(keys, values)` silently stops at the shortest iterable, hiding missing columns or misaligned records without raising an error. Adding `strict=True` validates equal lengths during iteration and fails fast with `ValueError`."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix O(n*m) membership test in loop",
    prompt: "Speed up filtering against a large allowlist.",
    code: "valid = [u for u in users if u in allowlist]",
    fixCode: "allowed = set(allowlist)\nvalid = [u for u in users if u in allowed]",
    answer: "Converting allowlist to a set turns linear O(m) scans into O(1) lookups.",
    explanation: "When `allowlist` is a list or tuple, `u in allowlist` performs a linear O(m) scan for every user, yielding O(n*m) quadratic runtime on large inputs. Building a `set` once up front lowers each lookup to O(1) average time."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix late-binding lambda closure",
    prompt: "Capture each loop value i instead of the final value.",
    code: "fns = [lambda: i * 2 for i in range(4)]",
    fixCode: "fns = [lambda i=i: i * 2 for i in range(4)]",
    answer: "Default parameter `i=i` binds the value at lambda definition time.",
    explanation: "Closures capture the loop variable `i` by reference (late binding), so after the comprehension finishes every lambda reads the final value `3`. Binding `i=i` as a default argument evaluates and snapshots the current value on each iteration."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix blocking requests inside FastAPI async route",
    prompt: "Keep the asyncio event loop non-blocking when calling an external API.",
    code: "@app.get('/rate')\nasync def get_rate(pair: str):\n    return requests.get(f'https://fx.example.com/{pair}').json()",
    fixCode: "@app.get('/rate')\nasync def get_rate(pair: str, client: httpx.AsyncClient = Depends(get_http)):\n    resp = await client.get(f'https://fx.example.com/{pair}', timeout=5.0)\n    resp.raise_for_status()\n    return resp.json()",
    answer: "Use a shared async httpx client with explicit timeout inside async def.",
    explanation: "`requests.get()` performs synchronous blocking socket I/O directly on the single asyncio event loop thread, stalling every other concurrent FastAPI request until the partner responds. An injected `httpx.AsyncClient` yields control to the loop during network waits while pooling connections."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix missing await on coroutine call",
    prompt: "Ensure the async audit write actually executes.",
    code: "@app.post('/items')\nasync def create(item: ItemIn):\n    write_audit(item.name)\n    return {'created': True}",
    fixCode: "@app.post('/items')\nasync def create(item: ItemIn):\n    await write_audit(item.name)\n    return {'created': True}",
    answer: "Await coroutines so they execute rather than being silently discarded.",
    explanation: "Calling an `async def` function without `await` only instantiates a coroutine object and immediately discards it, so the audit write never runs and Python emits a `RuntimeWarning`. Adding `await` schedules the coroutine on the event loop until completion."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Django N+1 with select_related & prefetch_related",
    prompt: "Fetch posts, their author (FK), and tags (M2M) in 2 queries total.",
    code: "posts = Post.objects.all()\ndata = [{'title': p.title, 'author': p.author.name, 'tags': [t.name for t in p.tags.all()]} for p in posts]",
    fixCode: "posts = Post.objects.select_related('author').prefetch_related('tags')\ndata = [{'title': p.title, 'author': p.author.name, 'tags': [t.name for t in p.tags.all()]} for p in posts]",
    answer: "select_related JOINs FK author; prefetch_related loads M2M tags in one extra IN query.",
    explanation: "Accessing `p.author.name` and `p.tags.all()` in a loop fires 1 query for posts plus N queries for authors and N queries for tags (classic N+1). `select_related('author')` fetches single-valued FKs via a SQL JOIN, while `prefetch_related('tags')` loads M2M rows in a second batched `IN` query."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Django timezone-naive static default",
    prompt: "Generate a fresh UTC-aware timestamp on each row insert.",
    code: "created_at = models.DateTimeField(default=datetime.now())",
    fixCode: "created_at = models.DateTimeField(default=timezone.now)",
    answer: "Pass the callable reference `timezone.now` without calling parentheses.",
    explanation: "Writing `default=datetime.now()` executes the call once when the model class is imported, freezing every row's timestamp to server startup time and producing a timezone-naive datetime. Passing the uncalled `timezone.now` callable instructs Django to evaluate a fresh UTC-aware timestamp on each insert."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Django post-commit Celery trigger",
    prompt: "Ensure email job runs ONLY if DB transaction commits.",
    code: "@transaction.atomic\ndef confirm(order):\n    order.status = 'confirmed'\n    order.save()\n    send_email_task.delay(order.id)",
    fixCode: "@transaction.atomic\ndef confirm(order):\n    order.status = 'confirmed'\n    order.save()\n    transaction.on_commit(lambda: send_email_task.delay(order.id))",
    answer: "transaction.on_commit defers enqueueing until PostgreSQL commits.",
    explanation: "Dispatching a Celery task inside `@transaction.atomic` publishes the message before the database commits; fast workers can read missing/uncommitted rows, or execute emails for a transaction that subsequently rolls back. `transaction.on_commit()` registers a hook that fires only after a durable commit."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Django atomic IntegrityError savepoint",
    prompt: "Prevent aborted outer PostgreSQL transaction when catching duplicate key.",
    code: "with transaction.atomic():\n    try:\n        Tag.objects.create(name=name)\n    except IntegrityError:\n        pass\n    audit_log.save()",
    fixCode: "with transaction.atomic():\n    try:\n        with transaction.atomic():\n            Tag.objects.create(name=name)\n    except IntegrityError:\n        pass\n    audit_log.save()",
    answer: "A nested atomic block creates a SQL savepoint rolled back safely on IntegrityError.",
    explanation: "In PostgreSQL, any SQL error such as a duplicate-key `IntegrityError` aborts the entire enclosing transaction block, making `audit_log.save()` fail with `TransactionManagementError` even after catching the Python exception. Nesting an inner `transaction.atomic()` creates a SQL `SAVEPOINT` that rolls back only the failed insert."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix decorator stripping __name__ and annotations",
    prompt: "Preserve wrapped function signature for FastAPI and debugging.",
    code: "def timed(fn):\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs)\n    return wrapper",
    fixCode: "def timed(fn):\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs)\n    return wrapper",
    answer: "functools.wraps copies __name__, __doc__, __annotations__, and __wrapped__.",
    explanation: "Returning a plain `wrapper` replaces the original function's `__name__`, `__doc__`, `__annotations__`, and `__signature__`, which breaks FastAPI dependency/OpenAPI introspection and obscures tracebacks. `@functools.wraps(fn)` copies those metadata attributes and links `__wrapped__`."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix @contextmanager leak on exception",
    prompt: "Guarantee release() runs even if caller's with block raises.",
    code: "@contextmanager\ndef acquire_slot():\n    slot = pool.acquire()\n    yield slot\n    pool.release(slot)",
    fixCode: "@contextmanager\ndef acquire_slot():\n    slot = pool.acquire()\n    try:\n        yield slot\n    finally:\n        pool.release(slot)",
    answer: "Wrap yield in try/finally inside @contextmanager generators.",
    explanation: "In a `@contextmanager` generator, an exception raised inside the caller's `with` body is thrown back at the `yield` point, skipping any cleanup lines that follow it unless guarded. Wrapping `yield` in `try/finally` ensures `pool.release(slot)` runs even on errors."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix generator returned from closed with-block",
    prompt: "Yield lines lazily while keeping the file open during iteration.",
    code: "def lines_from(path):\n    with open(path) as f:\n        return (line.strip() for line in f)",
    fixCode: "def lines_from(path):\n    with open(path, encoding='utf-8') as f:\n        for line in f:\n            yield line.strip()",
    answer: "Turning the function into a true generator keeps the `with` block alive until iteration finishes or closes.",
    explanation: "Returning a generator expression from inside `with open(...)` exits the context manager immediately, closing the file descriptor before the caller consumes a single line and triggering `ValueError: I/O operation on closed file`. Using `yield` turns `lines_from` into a generator function whose frame stays suspended inside the `with` block."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix generator double iteration crash",
    prompt: "Compute mean in a single pass over any iterator/generator.",
    code: "def mean(gen):\n    return sum(gen) / len(list(gen))",
    fixCode: "def mean(gen):\n    total = 0.0\n    count = 0\n    for x in gen:\n        total += x\n        count += 1\n    if count == 0:\n        raise ValueError('empty sequence')\n    return total / count",
    answer: "Single-pass accumulation keeps memory O(1) and handles empty iterators cleanly.",
    explanation: "A generator can only be consumed once: `sum(gen)` exhausts every element, leaving `list(gen)` empty (`[]`) and crashing with `ZeroDivisionError`. Accumulating `total` and `count` in a single loop works for any one-shot iterator in O(1) memory and lets you handle empty inputs explicitly."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix SQL injection with parameterized query",
    prompt: "Remove unsafe string interpolation from raw SQL.",
    code: "rows = await conn.fetch(f\"SELECT id FROM users WHERE role = '{role}'\")",
    fixCode: "rows = await conn.fetch('SELECT id FROM users WHERE role = $1', role)",
    answer: "Always bind query parameters separately from SQL text.",
    explanation: "Interpolating `role` via an f-string merges untrusted data directly into SQL syntax, enabling SQL injection payloads to alter query logic. Passing `$1` placeholders with separate bound arguments lets the database driver keep query code strictly separated from data."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix command injection in subprocess call",
    prompt: "Run ImageMagick safely without invoking a shell.",
    code: "subprocess.run(f'convert {src} {dst}', shell=True, check=True)",
    fixCode: "subprocess.run(['convert', src, dst], shell=False, check=True)",
    answer: "Pass an argument list with shell=False so metacharacters are never interpreted.",
    explanation: "Using `shell=True` with an interpolated command string passes the line through `/bin/sh`, where shell metacharacters like `;`, `&&`, or backticks execute arbitrary commands. Passing an argv list with `shell=False` invokes the executable directly via `execve` with zero shell parsing."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix unsafe YAML deserialization",
    prompt: "Prevent arbitrary object instantiation when loading user YAML.",
    code: "data = yaml.load(raw_yaml)",
    fixCode: "data = yaml.safe_load(raw_yaml)",
    answer: "safe_load restricts YAML parsing strictly to basic Python data types.",
    explanation: "In older or unsafe PyYAML configurations, `yaml.load()` can construct arbitrary Python objects via YAML tags, exposing a remote code execution vulnerability on untrusted input. `yaml.safe_load()` restricts parsing exclusively to harmless primitives, lists, and dicts."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix predictable token generation with secrets",
    prompt: "Fix this token generator to produce a cryptographically secure API token instead of using the predictable `random` module.",
    code: "token = ''.join(random.choices(string.hexdigits, k=32))",
    fixCode: "import secrets\ntoken = secrets.token_urlsafe(32)",
    answer: "secrets uses OS cryptographic randomness (os.urandom).",
    explanation: "The `random` module uses a deterministic Mersenne Twister PRNG whose internal state can be recovered from observed outputs, making it unsafe for API keys or session tokens. `secrets.token_urlsafe(32)` draws entropy from the OS cryptographic randomness source."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix timing side-channel in HMAC check",
    prompt: "Fix this webhook signature check so `sig_header` and `expected_hmac` are compared in constant time.",
    code: "if sig_header != expected_hmac:\n    raise HTTPException(401)",
    fixCode: "if not hmac.compare_digest(sig_header, expected_hmac):\n    raise HTTPException(401)",
    answer: "hmac.compare_digest compares all bytes in constant time.",
    explanation: "Standard `==` / `!=` string comparison short-circuits at the first differing byte, introducing tiny latency differences that attackers can measure statistically to guess a valid HMAC byte by byte. `hmac.compare_digest()` executes in constant time regardless of where the mismatch occurs."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix path traversal with pathlib.is_relative_to",
    prompt: "Block absolute paths and ../ escapes outside UPLOAD_DIR.",
    code: "target = os.path.join(UPLOAD_DIR, filename)\nreturn FileResponse(target)",
    fixCode: "base = Path(UPLOAD_DIR).resolve()\ntarget = (base / filename).resolve()\nif not target.is_relative_to(base):\n    raise HTTPException(status_code=400, detail='invalid path')\nreturn FileResponse(target)",
    answer: "Resolve both paths and verify containment with is_relative_to (Python 3.9+).",
    explanation: "`os.path.join(base, filename)` silently discards `base` if `filename` starts with `/` and permits `../` traversal outside the upload directory. Resolving canonical absolute paths and checking `target.is_relative_to(base)` blocks absolute paths, dot-dot escapes, and symlink breakouts."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix threading.local leak in asyncio middleware",
    prompt: "Fix this FastAPI middleware so request IDs are isolated per asyncio Task instead of leaking across coroutines.",
    code: "ctx = threading.local()\n@app.middleware('http')\nasync def mw(req, call_next):\n    ctx.req_id = req.headers.get('X-Request-ID', 'gen')\n    return await call_next(req)",
    fixCode: "request_id_var: contextvars.ContextVar[str] = contextvars.ContextVar('request_id', default='')\n\n@app.middleware('http')\nasync def mw(req, call_next):\n    token = request_id_var.set(req.headers.get('X-Request-ID', 'gen'))\n    try:\n        return await call_next(req)\n    finally:\n        request_id_var.reset(token)",
    answer: "ContextVar isolates values per asyncio Task and resets cleanly using the returned token.",
    explanation: "Because asyncio multiplexes many concurrent requests onto a single OS thread, `threading.local()` shares the same storage across interleaved coroutines and leaks one user's request ID into another's logs. `ContextVar` isolates state per asyncio Task, and `reset(token)` avoids leaking across reused contexts."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix FastAPI BackgroundTasks closed session",
    prompt: "Pass the ID instead of the request-scoped DB session.",
    code: "bg.add_task(process_invoice, db, invoice.id)",
    fixCode: "def process_invoice(invoice_id: int) -> None:\n    with SessionLocal() as db:\n        invoice = db.get(Invoice, invoice_id)\n        ...\n\nbg.add_task(process_invoice, invoice.id)",
    answer: "Background tasks execute after the request dependency cleans up its session.",
    explanation: "FastAPI tears down `yield` dependencies (closing the request DB session) before `BackgroundTasks` executes, causing `SessionClosed` or `DetachedInstanceError` inside the task. Passing only the primitive `invoice.id` and opening a fresh `SessionLocal()` isolates the background work cleanly."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix httpx client created per request via lifespan",
    prompt: "Reuse a single pooled AsyncClient across FastAPI requests.",
    code: "@app.get('/users')\nasync def users():\n    async with httpx.AsyncClient() as c:\n        return (await c.get('https://svc/users')).json()",
    fixCode: "@asynccontextmanager\nasync def lifespan(app: FastAPI):\n    async with httpx.AsyncClient(timeout=httpx.Timeout(5.0)) as client:\n        app.state.http = client\n        yield\n\napp = FastAPI(lifespan=lifespan)\n\n@app.get('/users')\nasync def users(request: Request):\n    return (await request.app.state.http.get('https://svc/users')).json()",
    answer: "Lifespan manages shared TCP/TLS connection pools cleanly for the app lifetime.",
    explanation: "Constructing `httpx.AsyncClient()` inside the route handler tears down its connection pool on every request, forcing repeated TCP/TLS handshakes and piling up `TIME_WAIT` sockets. Initializing a single client inside FastAPI's `lifespan` reuses keep-alive connections across the entire worker lifetime."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix FastAPI leaking ORM fields without response_model",
    prompt: "Strip password_hash and internal flags from API output.",
    code: "@app.get('/me')\nasync def me(user = Depends(get_current_user)):\n    return user",
    fixCode: "class UserPublic(BaseModel):\n    model_config = ConfigDict(from_attributes=True)\n    id: int\n    email: str\n\n@app.get('/me', response_model=UserPublic)\nasync def me(user = Depends(get_current_user)):\n    return user",
    answer: "Pydantic response_model explicitly allowlists public serialized fields.",
    explanation: "Returning an ORM model without `response_model` causes FastAPI to serialize all readable attributes—potentially exposing `password_hash`, tokens, or internal flags—and can trigger unexpected lazy loads. Declaring `UserPublic` with `from_attributes=True` enforces an explicit output allowlist."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Django wallet decrement race with F()",
    prompt: "Fix this Django wallet debit logic so concurrent requests cannot race and overdraw a balance in PostgreSQL.",
    code: "w = Wallet.objects.get(pk=wid)\nif w.balance >= amt:\n    w.balance -= amt\n    w.save()",
    fixCode: "updated = Wallet.objects.filter(pk=wid, balance__gte=amt).update(balance=F('balance') - amt)\nif updated == 0:\n    raise InsufficientFunds()",
    answer: "Conditional UPDATE with F() eliminates concurrent lost-update overdraws.",
    explanation: "Reading `w.balance` in Python, checking it, and writing back creates a TOCTOU race condition where two concurrent requests both observe enough balance and overdraw the wallet. Pushing both the `balance__gte=amt` predicate and `F('balance') - amt` decrement into a single atomic SQL `UPDATE` serializes debits in PostgreSQL."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Django queryset slice-then-filter error",
    prompt: "Apply filtering before taking the top 10 rows.",
    code: "qs = Article.objects.order_by('-created_at')[:10]\nqs = qs.filter(published=True)",
    fixCode: "qs = Article.objects.filter(published=True).order_by('-created_at')[:10]",
    answer: "Always place WHERE filters before LIMIT/OFFSET slicing.",
    explanation: "Slicing a Django QuerySet (`[:10]`) freezes its SQL `LIMIT`, after which chaining `.filter(...)` raises `TypeError: Cannot filter a query once a slice has been taken`. Applying `.filter()` before ordering and slicing generates the correct `WHERE ... ORDER BY ... LIMIT 10` query."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix fire-and-forget asyncio.create_task GC loss",
    prompt: "Retain strong references until background tasks finish.",
    code: "def spawn(coro):\n    asyncio.create_task(coro)",
    fixCode: "_background_tasks: set[asyncio.Task] = set()\n\ndef spawn(coro):\n    task = asyncio.create_task(coro)\n    _background_tasks.add(task)\n    task.add_done_callback(_background_tasks.discard)\n    return task",
    answer: "Keeping tasks in a set until completion prevents premature GC cancellation.",
    explanation: "The asyncio event loop retains only a weak reference to tasks created with `create_task()`, so unreferenced tasks can be garbage-collected mid-execution and silently vanish. Storing tasks in a module-level set and discarding them in a done callback keeps them alive until completion."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix gather leaking sibling task on error",
    prompt: "Cancel sibling async calls immediately when one raises (Python 3.11+).",
    code: "a, b = await asyncio.gather(fetch_a(), fetch_b())",
    fixCode: "async with asyncio.TaskGroup() as tg:\n    t1 = tg.create_task(fetch_a())\n    t2 = tg.create_task(fetch_b())\na, b = t1.result(), t2.result()",
    answer: "TaskGroup enforces structured concurrency and auto-cancels siblings on error.",
    explanation: "If one coroutine passed to `asyncio.gather()` fails, the exception propagates to the caller while sibling tasks keep running detached in the background, leaking resources or finishing unwanted writes. Python 3.11+ `asyncio.TaskGroup` cancels all siblings on failure and waits for cleanup before exiting."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Pydantic v2 validator missing return",
    prompt: "Fix this Pydantic v2 `@field_validator` so it actually returns the stripped, lowercased email address.",
    code: "@field_validator('email')\n@classmethod\ndef clean(cls, v: str) -> str:\n    v.strip().lower()",
    fixCode: "@field_validator('email')\n@classmethod\ndef clean(cls, v: str) -> str:\n    return v.strip().lower()",
    answer: "Validators must explicitly return the transformed value.",
    explanation: "In Pydantic v2, a `@field_validator` replaces the field value with whatever the method returns, so omitting `return` implicitly assigns `None` to the validated field. Explicitly returning `v.strip().lower()` persists the normalized string."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix unittest.mock patch target",
    prompt: "Mock send_mail properly when service.py does `from mailer import send_mail`.",
    code: "@patch('mailer.send_mail')\ndef test_signup(mock_send):\n    service.signup('a@b.com')\n    mock_send.assert_called_once()",
    fixCode: "@patch('service.send_mail')\ndef test_signup(mock_send):\n    service.signup('a@b.com')\n    mock_send.assert_called_once()",
    answer: "Patch where the symbol is imported and looked up, not where it is defined.",
    explanation: "Because `service.py` used `from mailer import send_mail`, it already holds its own local binding to the original function object; patching `mailer.send_mail` leaves `service.send_mail` untouched and executes the real mailer. Patching `service.send_mail` intercepts the exact namespace reference the code calls."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Lock release safety with `with`",
    prompt: "Fix this manual lock acquire/release pattern so a deadlock cannot happen if `update_state()` raises an exception.",
    code: "lock.acquire()\nupdate_state()\nlock.release()",
    fixCode: "with lock:\n    update_state()",
    answer: "Context manager always releases the lock on exception.",
    explanation: "If `update_state()` raises an exception between `lock.acquire()` and `lock.release()`, the release call is skipped and every subsequent thread waits on the lock forever. Using `with lock:` guarantees release during stack unwinding on both normal exit and exceptions."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix naive vs aware datetime comparison",
    prompt: "Fix this expiration check so both timestamps are timezone-aware UTC datetimes before comparison.",
    code: "if datetime.now() > token.expires_at:\n    raise TokenExpired()",
    fixCode: "now = datetime.now(timezone.utc)\nexpires = token.expires_at if token.expires_at.tzinfo else token.expires_at.replace(tzinfo=timezone.utc)\nif now > expires:\n    raise TokenExpired()",
    answer: "Always create and compare timezone-aware UTC datetimes.",
    explanation: "Comparing a timezone-naive `datetime.now()` against a timezone-aware timestamp raises `TypeError` in Python, and naive local times break across DST transitions or differently configured servers. Normalizing both sides to timezone-aware UTC makes expiration checks deterministic."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix requests missing timeout",
    prompt: "Add connect and read timeouts to avoid worker hangs.",
    code: "r = requests.get('https://api.example.com/data')",
    fixCode: "r = requests.get('https://api.example.com/data', timeout=(2.0, 5.0))\nr.raise_for_status()",
    answer: "Always specify bounded connect/read timeouts and check HTTP errors.",
    explanation: "By default, `requests.get()` configures no timeout (`timeout=None`), so a stalled upstream socket can block a Gunicorn/worker thread indefinitely and exhaust capacity. Separate `(connect, read)` timeouts bound hangs and `raise_for_status()` surfaces HTTP 4xx/5xx failures promptly."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix cooperative super() in inheritance chain",
    prompt: "Fix `Child.validate()` so it cooperates properly with multiple inheritance and Python's Method Resolution Order (MRO).",
    code: "class Child(Base):\n    def validate(self):\n        Base.validate(self)",
    fixCode: "class Child(Base):\n    def validate(self):\n        super().validate()",
    answer: "super() delegates along the runtime C3 MRO rather than hardcoding Base.",
    explanation: "Hardcoding `Base.validate(self)` bypasses Python's cooperative C3 Method Resolution Order, so under multiple inheritance a sibling mixin's `validate()` is skipped or a shared base runs twice. Calling `super().validate()` delegates cleanly to the next class in the runtime MRO."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix missing __hash__ on custom __eq__ class",
    prompt: "Allow UserKey to be placed in sets and dicts safely.",
    code: "class UserKey:\n    def __init__(self, tid, uid): self.tid, self.uid = tid, uid\n    def __eq__(self, o): return isinstance(o, UserKey) and (self.tid, self.uid) == (o.tid, o.uid)",
    fixCode: "@dataclass(frozen=True, slots=True)\nclass UserKey:\n    tid: str\n    uid: int",
    answer: "Frozen dataclass generates consistent immutable __eq__ and __hash__ automatically.",
    explanation: "In Python 3, defining `__eq__` without `__hash__` automatically sets `__hash__ = None`, making instances unhashable and breaking `set`/`dict` insertion. A frozen dataclass prevents post-insertion mutation and generates matching `__eq__` and `__hash__` implementations automatically."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix itertools.groupby unsorted input",
    prompt: "Group all items sharing a category even if non-adjacent.",
    code: "grouped = {k: list(v) for k, v in groupby(items, key=lambda x: x.cat)}",
    fixCode: "sorted_items = sorted(items, key=lambda x: x.cat)\ngrouped = {k: list(v) for k, v in groupby(sorted_items, key=lambda x: x.cat)}",
    answer: "groupby only clusters consecutive keys (or use defaultdict(list) for O(n) without sorting).",
    explanation: "`itertools.groupby()` only merges adjacent items sharing the same key, so non-consecutive matching records get split into multiple duplicate groups. Sorting by the same key first places equal categories side by side so each category appears once (alternatively, `defaultdict(list)` groups unsorted data in O(n))."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix unbounded @cache on dynamic IDs",
    prompt: "Prevent memory leaks with a bounded LRU cache.",
    code: "@functools.cache\ndef fetch_doc(doc_id: str) -> bytes: ...",
    fixCode: "@functools.lru_cache(maxsize=1024)\ndef fetch_doc(doc_id: str) -> bytes: ...",
    answer: "Bound cache size explicitly (or use Redis/TTLCache when TTL expiration is needed).",
    explanation: "`@functools.cache` behaves like `lru_cache(maxsize=None)`, retaining every distinct `doc_id` and its bytes payload in memory indefinitely until the process OOMs. Bounding with `maxsize=1024` evicts least-recently-used entries automatically."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix async function wrapped with @lru_cache",
    prompt: "Cache the resolved value instead of the coroutine object.",
    code: "@lru_cache(maxsize=64)\nasync def get_config(env: str):\n    return await load_config(env)",
    fixCode: "from async_lru import alru_cache\n\n@alru_cache(maxsize=64, ttl=60)\nasync def get_config(env: str):\n    return await load_config(env)",
    answer: "alru_cache handles concurrent callers and stores the resolved result with optional TTL.",
    explanation: "Standard `@lru_cache` memoizes the coroutine object returned by an `async def` call rather than its awaited result; awaiting the same cached coroutine a second time raises `RuntimeError: cannot reuse already awaited coroutine`. `@alru_cache` awaits and stores the resolved value safely across concurrent callers."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Django QuerySet.all() RAM explosion",
    prompt: "Stream 2 million rows using a server-side cursor.",
    code: "for user in User.objects.all():\n    export_row(user)",
    fixCode: "for user in User.objects.only('id', 'email').iterator(chunk_size=2000):\n    export_row(user)",
    answer: "only() + iterator(chunk_size) cuts RAM usage from gigabytes to a small batch.",
    explanation: "Iterating `User.objects.all()` caches every hydrated model instance (with every column) in Django's QuerySet cache in RAM, easily exhausting gigabytes on multi-million-row exports. `only()` narrows selected columns and `iterator(chunk_size=2000)` streams batches without retaining them in memory."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix defaultdict accidental insertion on read",
    prompt: "Fix `lookup(index, key)` so reading a missing key from a `defaultdict` does not insert an empty entry.",
    code: "def lookup(index, key):\n    return index[key]",
    fixCode: "def lookup(index, key):\n    return index.get(key, [])",
    answer: ".get() returns the default without inserting phantom keys.",
    explanation: "Indexing a missing key via `index[key]` on a `defaultdict` silently invokes its factory and inserts an empty list into the dict, causing unbounded memory growth on invalid or read-only lookups. Calling `.get(key, [])` returns a fallback without mutating the dictionary."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix duplicate Django signal registration",
    prompt: "Fix this Django `@receiver` registration so the `post_save` signal handler connects only once even across re-imports.",
    code: "@receiver(post_save, sender=Order)\ndef on_order(sender, instance, created, **kwargs): ...",
    fixCode: "@receiver(post_save, sender=Order, dispatch_uid='billing_on_order_created')\ndef on_order(sender, instance, created, **kwargs): ...",
    answer: "dispatch_uid prevents duplicate signal execution across double imports.",
    explanation: "If a signals module is imported via two different paths or reloaded, `@receiver` connects the same callback multiple times, firing duplicate side effects on every `post_save`. Supplying a unique `dispatch_uid` tells Django to deduplicate identical receiver registrations."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix pytest shared mutable module fixture",
    prompt: "Fix this pytest fixture so tests do not mutate a shared headers dictionary and cause order-dependent failures.",
    code: "@pytest.fixture(scope='module')\ndef headers():\n    return {'Accept': 'application/json'}",
    fixCode: "@pytest.fixture\ndef headers():\n    return {'Accept': 'application/json'}",
    answer: "Default function scope gives each test a clean isolated dict.",
    explanation: "A module-scoped pytest fixture returns the same mutable dict to every test in the file, so mutations made by one test silently corrupt subsequent tests and cause order-dependent failures. Default function scope rebuilds a fresh isolated dictionary for every test."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix subprocess pickle error with named function",
    prompt: "Make ProcessPoolExecutor work under macOS/Windows spawn mode.",
    code: "with ProcessPoolExecutor() as ex:\n    out = list(ex.map(lambda n: n * n, nums))",
    fixCode: "def square(n: int) -> int:\n    return n * n\n\nif __name__ == '__main__':\n    with ProcessPoolExecutor() as ex:\n        out = list(ex.map(square, nums))",
    answer: "Top-level named functions are picklable across spawned processes.",
    explanation: "Under the `spawn` multiprocessing start method (default on macOS and Windows), worker processes unpickle task callables by module path, which fails for anonymous `lambda` functions. A top-level named function is importable and picklable, and the `__main__` guard prevents recursive spawning."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix exception chaining context loss",
    prompt: "Preserve the underlying root cause traceback cleanly.",
    code: "try:\n    parse_json(raw)\nexcept json.JSONDecodeError:\n    raise ConfigError('invalid config')",
    fixCode: "try:\n    parse_json(raw)\nexcept json.JSONDecodeError as exc:\n    raise ConfigError('invalid config') from exc",
    answer: "`raise ... from exc` links explicit __cause__ for easier root-cause debugging.",
    explanation: "Raising a new `ConfigError` directly inside an `except` block chains the original exception only as implicit `__context__` rather than an intentional cause. `raise ... from exc` explicitly assigns `__cause__` so tracebacks clearly communicate that the JSON error triggered the config error."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix FastAPI Query mutable default",
    prompt: "Fix this FastAPI search endpoint to accept optional repeated `tag` query parameters without a mutable default list.",
    code: "@app.get('/search')\nasync def search(tag: list[str] = []): ...",
    fixCode: "@app.get('/search')\nasync def search(tag: Annotated[list[str], Query()] = ()): ...",
    answer: "Use an immutable default tuple or Field(default_factory=list) to avoid shared mutation.",
    explanation: "Defaulting a FastAPI parameter to a mutable list literal `[]` creates a single shared list object reused across invocations if mutated. Pairing `Annotated[list[str], Query()]` with an immutable tuple default `()` prevents cross-request state leakage while documenting repeated query params cleanly."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix ReDoS vulnerable regex",
    prompt: "Fix this regex pattern to eliminate catastrophic exponential backtracking (ReDoS) on malformed tag inputs.",
    code: "TAG_RE = re.compile(r'^([a-z0-9]+)+$')",
    fixCode: "TAG_RE = re.compile(r'^[a-z0-9]+$')",
    answer: "Eliminating nested quantifiers guarantees linear O(n) matching.",
    explanation: "Nested quantifiers like `([a-z0-9]+)+` trigger catastrophic exponential backtracking in Python's backtracking NFA regex engine on near-matching invalid inputs, pinning the CPU and GIL. Flattening to `[a-z0-9]+` matches the exact same language in linear O(n) time."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix blocking sync work inside asyncio def",
    prompt: "Offload CPU/blocking image resize without freezing the event loop.",
    code: "async def resize(path: str):\n    return make_thumbnail_sync(path)",
    fixCode: "async def resize(path: str):\n    return await asyncio.to_thread(make_thumbnail_sync, path)",
    answer: "asyncio.to_thread runs blocking functions on a worker thread pool.",
    explanation: "Running a synchronous CPU- or I/O-bound function directly inside `async def` blocks the event loop thread and stalls every concurrent coroutine. `asyncio.to_thread()` dispatches the blocking call to a worker thread pool and yields control while awaiting its completion."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix async generator connection leak on early break",
    prompt: "Ensure DB cursor/connection closes deterministically on break.",
    code: "async for row in stream_rows():\n    if found(row):\n        break",
    fixCode: "async with contextlib.aclosing(stream_rows()) as rows:\n    async for row in rows:\n        if found(row):\n            break",
    answer: "contextlib.aclosing explicitly calls await agen.aclose() on block exit.",
    explanation: "Breaking early out of an `async for` loop leaves the async generator suspended rather than finalized, keeping its acquired DB connection pinned until garbage collection eventually runs. Wrapping iteration in `contextlib.aclosing()` guarantees `await agen.aclose()` executes immediately on exit."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix SQLAlchemy AsyncSession MissingGreenlet after commit",
    prompt: "Access saved entity attributes safely after commit.",
    code: "maker = async_sessionmaker(engine)\n...\nsession.add(order)\nawait session.commit()\nreturn order.id",
    fixCode: "maker = async_sessionmaker(engine, expire_on_commit=False)\n...\nsession.add(order)\nawait session.commit()\nreturn order.id",
    answer: "expire_on_commit=False avoids implicit lazy reload I/O on attributes after commit.",
    explanation: "SQLAlchemy's default `expire_on_commit=True` marks every column expired as soon as `commit()` completes, so reading `order.id` afterwards attempts an implicit lazy SELECT that crashes with `MissingGreenlet` in async code. Setting `expire_on_commit=False` preserves already-loaded column values in memory."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix thread-unsafe dict counter",
    prompt: "Eliminate race condition across threads (including free-threaded Python 3.13).",
    code: "counts[key] = counts.get(key, 0) + 1",
    fixCode: "with counts_lock:\n    counts[key] = counts.get(key, 0) + 1",
    answer: "Protect compound read-modify-write dictionary operations with a Lock.",
    explanation: "The compound statement `counts[key] = counts.get(key, 0) + 1` compiles into separate read, add, and store bytecode steps; thread switches between them (or true parallelism in free-threaded Python 3.13) cause lost updates. Guarding the read-modify-write section with a `Lock` makes the increment atomic."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix Django bulk_create ignore_conflicts missing IDs",
    prompt: "Obtain persisted primary keys reliably on PostgreSQL.",
    code: "rows = Tag.objects.bulk_create([Tag(name=n) for n in names], ignore_conflicts=True)\nids = [r.id for r in rows]",
    fixCode: "Tag.objects.bulk_create([Tag(name=n) for n in names], ignore_conflicts=True)\nids = list(Tag.objects.filter(name__in=names).values_list('id', flat=True))",
    answer: "Re-query by unique natural key to retrieve all IDs reliably.",
    explanation: "PostgreSQL's `ON CONFLICT DO NOTHING` (generated by `ignore_conflicts=True`) omits conflicting rows from `RETURNING`, so Django cannot populate primary keys on the in-memory model instances and leaves `r.id` as `None`. Re-querying by the unique `name` column fetches all persisted IDs reliably."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix memory leak saving raw Exception tracebacks",
    prompt: "Keep recent error summaries without pinning huge frame locals.",
    code: "errors.append(exc)",
    fixCode: "errors.append({'type': type(exc).__name__, 'msg': str(exc), 'tb': traceback.format_exc()})",
    answer: "Formatted text drops references to live frame objects and local DataFrames.",
    explanation: "Retaining live `Exception` instances keeps their `__traceback__` frame chain alive, pinning every local variable from the call stack (such as huge DataFrames or request payloads) in memory. Recording plain strings via `traceback.format_exc()` drops frame references immediately."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix CancelledError swallowed in cleanup",
    prompt: "Run async cleanup on cancellation and always re-raise CancelledError.",
    code: "try:\n    await run_loop()\nexcept BaseException:\n    await cleanup()",
    fixCode: "try:\n    await run_loop()\nexcept asyncio.CancelledError:\n    await cleanup()\n    raise",
    answer: "Re-raising CancelledError preserves cooperative cancellation propagation.",
    explanation: "Catching `BaseException` without re-raising swallows `asyncio.CancelledError`, breaking cooperative cancellation, timeouts, and graceful shutdown. Catching `asyncio.CancelledError` specifically lets you run async cleanup and then re-raise so cancellation propagates cleanly."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix asyncio shared AsyncSession across gather",
    prompt: "Give each concurrent DB coroutine its own AsyncSession.",
    code: "u, o = await asyncio.gather(load_user(session, uid), load_orders(session, uid))",
    fixCode: "async def _user():\n    async with SessionLocal() as s: return await load_user(s, uid)\nasync def _orders():\n    async with SessionLocal() as s: return await load_orders(s, uid)\n\nu, o = await asyncio.gather(_user(), _orders())",
    answer: "Concurrent coroutines must never share a single SQLAlchemy AsyncSession.",
    explanation: "A single SQLAlchemy `AsyncSession` holds mutable connection/transaction state and is not safe for concurrent coroutines inside `asyncio.gather()`, triggering `InvalidRequestError` or corrupted protocol state. Opening a separate session per concurrent task isolates their transactions."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix Celery non-idempotent charge retry",
    prompt: "Protect payment charging against duplicate worker retries.",
    code: "@shared_task(autoretry_for=(TimeoutError,))\ndef charge(order_id):\n    stripe.charges.create(amount=get_amount(order_id))",
    fixCode: "@shared_task(bind=True, acks_late=True, autoretry_for=(TimeoutError,), retry_backoff=True, retry_jitter=True, max_retries=5)\ndef charge(self, order_id: int):\n    order = Order.objects.get(pk=order_id)\n    stripe.charges.create(amount=order.amount_cents, idempotency_key=f'order-charge-{order.id}')",
    answer: "Passing a stable idempotency key guarantees at-most-once billing across retries.",
    explanation: "With `acks_late=True` or transient network timeouts, a broker can redeliver the same Celery task even if Stripe already processed the first HTTP request, double-charging the customer. Passing a deterministic `idempotency_key` derived from the order ID lets Stripe deduplicate retries safely."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix Gunicorn/Celery pre-fork DB pool corruption",
    prompt: "Dispose inherited DB sockets after fork so children open clean connections.",
    code: "engine = create_engine(DB_URL)\n# forked workers reuse inherited engine directly",
    fixCode: "from sqlalchemy import event\n\n@event.listens_for(engine, 'connect')\ndef _record_pid(dbapi_conn, rec):\n    rec.info['pid'] = os.getpid()\n\n@event.listens_for(engine, 'checkout')\ndef _check_pid(dbapi_conn, rec, proxy):\n    if rec.info.get('pid') != os.getpid():\n        raise exc.DisconnectionError('Connection forked across PID')",
    answer: "PID validation (or calling engine.dispose() in post_fork) prevents cross-process socket corruption.",
    explanation: "Pre-forked Gunicorn/Celery workers inherit parent socket file descriptors and locked C-level pool mutexes, causing random deadlocks and corrupted PostgreSQL wire messages when children execute queries. Recording the creator PID and raising `DisconnectionError` on mismatch forces SQLAlchemy to discard forked sockets and reconnect cleanly."
  },

  // ==================== LOGICAL (74) ====================
  ["logical", "Easy", "Choosing list vs set vs dict for fast lookup", "Your script checks whether 50,000 incoming email addresses appear in a 100,000-entry blocklist. Runtime is minutes. Why and how do you fix it?", "Membership `email in list` is O(n), turning this into 5 billion comparisons. Converting `blocked = set(blocklist)` reduces each lookup to O(1) average, finishing in milliseconds."],
  ["logical", "Easy", "Streaming a 10GB log file on a 512MB container", "Calling `f.read().splitlines()` crashes your pod with OOMKill. How do you count ERROR lines safely?", "Iterate lazily line-by-line: `sum(1 for line in open(path) if 'ERROR' in line)` (inside a `with` block). Memory usage stays O(1) regardless of file size."],
  ["logical", "Easy", "When to return 401 vs 403 in FastAPI", "An authenticated non-admin user hits `DELETE /users/42`. Which HTTP status should your dependency raise?", "Raise `403 Forbidden` because authentication succeeded but authorization failed. Reserve `401 Unauthorized` (with `WWW-Authenticate: Bearer`) for missing, malformed, or expired credentials."],
  ["logical", "Easy", "Picking Pydantic vs dataclass vs TypedDict", "You are defining (a) an HTTP request body schema, (b) an internal domain object, and (c) typing an already-parsed JSON dict without wrapper overhead. Match them.", "HTTP request body: Pydantic `BaseModel` (runtime validation & OpenAPI). Internal domain entity: `@dataclass(slots=True)`. Static shape for plain dict: `TypedDict`."],
  ["logical", "Easy", "Handling optional JSON fields in PATCH endpoint", "A client sends `{'bio': ''}` to clear a bio vs `{}` meaning don't touch bio. How do you distinguish them in FastAPI?", "In simple terms: A client sending `bio: \"\"` wants to erase their bio, while omitting `bio` altogether means \"leave it alone.\" Pydantic v2 tracks which keys were actually included in the request so you can tell them apart. Technical detail: Inspect `payload.model_fields_set` or call `payload.model_dump(exclude_unset=True)` in Pydantic v2; only keys explicitly sent in the JSON payload are included, preventing omitted defaults from overwriting existing DB columns. Production best practice: iterate over `model_dump(exclude_unset=True)` when applying partial `PATCH` updates."],
  ["logical", "Easy", "Separating liveness and readiness in FastAPI", "Kubernetes restarts your FastAPI pod every time PostgreSQL undergoes a 10-second failover. Fix it.", "Point liveness probe to a trivial `/healthz` returning 200 without external dependencies; point readiness probe to `/readyz` verifying DB/Redis connectivity so K8s stops routing traffic without killing healthy pods."],
  ["logical", "Easy", "Handling secrets cleanly in Django/FastAPI", "Where should `DATABASE_URL` and `JWT_SECRET` live across dev, staging, and prod?", "Load from environment variables / secret manager via `pydantic-settings` (`BaseSettings`) or `django-environ`. Never commit `.env` or hardcoded secrets into git."],
  ["logical", "Easy", "Preventing circular imports cleanly", "Module `orders.py` imports `User` from `users.py` and `users.py` imports `Order` from `orders.py`, failing at startup. Fix it.", "Put type-only imports inside `if TYPE_CHECKING:` (with `from __future__ import annotations`), move shared contracts/DTOs into a lower-level module, or restructure along clean domain boundaries."],
  ["logical", "Easy", "Structuring pytest unit vs integration suites", "CI takes 12 minutes because every test spins up PostgreSQL and hits real networks. How do you speed it up?", "Mock HTTP boundaries (`respx`) and isolate pure business logic into fast unit tests; mark DB/integration tests with `@pytest.mark.integration` so developers run unit tests in seconds and CI splits suites in parallel."],
  ["logical", "Easy", "Why avoid mutable module-level state in FastAPI", "A global `RESULTS = []` dict/list accumulates items across users. What breaks in prod?", "Concurrent requests pollute each other's data, memory grows until OOM, and with multiple Gunicorn workers each process holds an inconsistent copy."],
  ["logical", "Easy", "Avoiding accidental float math in invoices", "Your Django checkout shows `19.99 * 3 = 59.970000000000006`. How do you fix it cleanly?", "In simple terms: Regular Python `float` numbers can't represent cents like `19.99` exactly in binary, which leaves ugly fractions like `.000000000000006`. Use Python's `Decimal` type (or store prices in integer cents) for exact money math. Technical detail: IEEE 754 binary64 floats introduce representation drift on base-10 decimals; `decimal.Decimal` (constructed from strings or Django `DecimalField`) performs exact base-10 arithmetic with explicit `.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)`. Production best practice: never use `float` for currency—use `Decimal` or integer minor units (`amount_cents`)."],
  ["logical", "Easy", "Choosing `def` vs `async def` in FastAPI", "Your endpoint queries a legacy synchronous `boto3` SDK. Should you declare it `async def` or `def`?", "Declare it plain `def` so FastAPI automatically runs it in the AnyIO worker threadpool without blocking the asyncio event loop (or offload explicitly with `await asyncio.to_thread(...)`)."],
  ["logical", "Easy", "Handling large CSV uploads in FastAPI", "A user uploads a 400MB CSV via `UploadFile` and `await file.read()` spikes RAM. Fix it.", "Stream chunks incrementally using `file.file` (SpooledTemporaryFile) / async chunk reads, or bypass the API entirely using pre-signed S3 upload URLs + async worker processing."],
  ["logical", "Easy", "Debugging flaky tests using current time", "A token-expiry test fails intermittently near midnight UTC. How do you make it deterministic?", "Freeze time using `time-machine` / `freezegun` or inject a `clock` callable dependency returning fixed UTC datetimes during tests."],
  ["logical", "Easy", "Safe dict lookup without KeyError crashes", "Incoming webhook JSON occasionally omits `metadata.customer_id`. How do you access it cleanly?", "Validate incoming webhooks with a Pydantic model using `Optional` defaults (preferred!), or chain `.get('metadata', {}).get('customer_id')` checking for None."],
  ["logical", "Medium", "Diagnosing FastAPI suddenly freezing for all users", "A single slow `/export` endpoint makes `/healthz` time out for every user on that Uvicorn worker. Why?", "An `async def` route is executing synchronous blocking I/O (`requests`, sync SQL, `time.sleep`) or heavy CPU work (Pandas/PDF/large JSON) directly on the single asyncio event loop thread! Move it to `to_thread`, `ProcessPoolExecutor`, or Celery."],
  ["logical", "Medium", "Choosing Uvicorn worker count in Kubernetes", "How should you configure Gunicorn/Uvicorn workers inside a 2-CPU-limit Kubernetes pod?", "Keep workers roughly equal to container CPU quota (e.g., 1–2 async Uvicorn workers for I/O-bound FastAPI; avoid spawning 16 workers which causes memory bloat, GIL/CFS throttling, and multiplied DB pool connections). Scale horizontally with more pods."],
  ["logical", "Medium", "Sizing SQLAlchemy pool across multiple workers", "You have 10 FastAPI pods × 2 workers = 20 processes, each with SQLAlchemy `pool_size=20, max_overflow=10`. Postgres crashes with 'too many clients'. Why?", "20 processes × 30 max connections = 600 potential connections against Postgres's default 100! Size per-worker pools conservatively (e.g., `pool_size=3, max_overflow=2`) and/or deploy PgBouncer in transaction pooling mode."],
  ["logical", "Medium", "Diagnosing growing Python memory leak in prod", "A FastAPI/Django worker starts at 120MB RSS and climbs to 2GB over 12 hours until OOMKilled. Walk through your diagnosis.", "Inspect unbounded caches (`@lru_cache(maxsize=None)`, module dicts), retained exception tracebacks, unclosed async generators, or native C extensions (Pandas/NumPy). Capture `tracemalloc` snapshot diffs in staging or attach Memray flamegraphs to identify allocating lines."],
  ["logical", "Medium", "Preventing CPU-bound GIL starvation in FastAPI", "Adding `async def` to an endpoint running bcrypt/image-resizing did NOT improve throughput across 4 cores. Why?", "Python's GIL prevents threads/event loops from executing Python bytecode in parallel across cores. Offload CPU-heavy work to a bounded `ProcessPoolExecutor` or separate Celery worker pool (note bcrypt C extensions may release GIL, though still CPU-bound)."],
  ["logical", "Medium", "Preventing duplicate checkout charges in Django", "A user taps Pay twice on flaky mobile Wi-Fi sending identical POST requests. How do you make it safe?", "Require an `Idempotency-Key` header persisted with a `UNIQUE` constraint inside `@transaction.atomic`. Return the stored response on duplicate keys and pass the same key downstream to Stripe."],
  ["logical", "Medium", "Fixing Django slow admin changelist", "Opening the Django Admin Orders page takes 18 seconds and runs 400 SQL queries. Fix it.", "Add `list_select_related = ('customer', 'shipping_address')`, replace heavy raw counts with custom fast count estimators on huge tables, index `list_filter`/`search_fields`, and use `raw_id_fields` / `autocomplete_fields` for large FK dropdowns."],
  ["logical", "Medium", "Zero-downtime column migration in Django + Postgres", "You need to add a `NOT NULL` column with a default and rename an existing column on a 100M-row table. Plan it safely.", "Remember `ALTER TABLE` locks can block production traffic! Add new column as nullable first (fast metadata-only in PG 11+ for constant defaults), deploy dual-write code, backfill in small chunks, validate NOT NULL using `CHECK (...) NOT VALID` then `VALIDATE CONSTRAINT`, and drop old column in a later deploy."],
  ["logical", "Medium", "Preventing Celery duplicate task execution", "With `acks_late=True`, a long 15-minute video task gets redelivered by Redis visibility timeout and runs twice concurrently. Fix it.", "Raise broker `visibility_timeout` above max task runtime, break long jobs into shorter idempotent checkpoints, store job status/lock in Postgres/Redis, and design every step to be idempotent."],
  ["logical", "Medium", "Isolating slow external API in Celery queues", "One customer's 10,000 bulk PDF jobs delay password-reset emails by 45 minutes. How do you fix it?", "Split Celery into priority queues (`critical` for password resets/OTP, `default`, `bulk` for PDFs/exports) served by dedicated worker pools so bulk bursts can never starve user-facing tasks."],
  ["logical", "Medium", "Handling cache stampede in Redis + FastAPI", "When a popular feed cache key expires, 1,000 concurrent requests hammer Postgres. How do you prevent it?", "Add random jitter to TTLs, use per-key Redis/in-process coalescing (lock / asyncio singleflight task map), or refresh hot keys proactively in the background before expiry."],
  ["logical", "Medium", "Preventing stale Django cache after rollback", "A signal updates Redis when `order.save()` runs, then a later step raises and rolls back PostgreSQL—leaving Redis showing a ghost order! Fix it.", "Never mutate external caches or publish events directly inside `post_save` inside a transaction. Wrap the invalidation/publish inside `transaction.on_commit(...)`."],
  ["logical", "Medium", "Debugging missing SQL queries from asyncpg/SQLAlchemy", "An endpoint feels slow (~900ms) but CPU is 5%. How do you pinpoint the bottleneck?", "Enable OpenTelemetry tracing spanning FastAPI, SQLAlchemy/asyncpg, Redis, and httpx outbound calls. Often it's sequential awaits (`await a(); await b(); await c();`) that could be parallelized via `TaskGroup`, or hidden N+1 queries."],
  ["logical", "Medium", "Designing graceful degradation on dashboard endpoint", "A dashboard aggregates Analytics (slow/optional), Balance (required), and Alerts (optional). How should you orchestrate in asyncio?", "Run all three concurrently with bounded per-call timeouts (`asyncio.timeout`). If Balance fails, return 5xx; if Analytics/Alerts fail or time out, return fallback empty/cached data with `degraded: true`."],
  ["logical", "Medium", "Preventing read-replica staleness after POST", "A user creates a post in Django and gets redirected to `/posts`, where their new post momentarily disappears (read replica lag). Fix it.", "Route reads for that user/session to the primary DB for ~2–5 seconds after a write, or return the created object directly from POST so the SPA renders it immediately without refetching."],
  ["logical", "Medium", "Resolving PostgreSQL deadlocks in Django batch job", "Two concurrent workers updating overlapping sets of `Product` rows occasionally crash with `DeadlockDetected`. Fix it.", "Always sort target row IDs in ascending order before calling `select_for_update()` or row-by-row updates so both workers acquire locks in identical order, preventing circular waits."],
  ["logical", "Medium", "Enforcing multi-tenant isolation in Django/FastAPI", "How do you prevent a forgotten `.filter(tenant_id=...)` from leaking another customer's rows?", "In simple terms: Relying on developers to remember `.filter(tenant_id=...)` on every single query is risky—one forgotten filter leaks another customer's data. Enforce tenant filtering automatically in both your app layer and inside PostgreSQL itself. Technical detail: Pair application-level scoped managers/dependencies with PostgreSQL Row-Level Security (RLS) policies, setting `SET LOCAL app.tenant_id = :tid` per transaction/session checkout so the database blocks cross-tenant reads/writes even if a query omits the filter. Production best practice: test RLS isolation with automated cross-tenant integration tests."],
  ["logical", "Medium", "Handling huge JSON export without OOM in FastAPI", "Exporting 1M rows as JSON takes 4GB RAM and crashes. Fix it.", "Stream NDJSON or CSV rows lazily using `StreamingResponse` backed by an async generator reading chunks from a server-side DB cursor (`yield_per` / `asyncpg` cursor)."],
  ["logical", "Medium", "Fixing flaky pytest async tests with Event Loop errors", "Tests randomly fail with `RuntimeError: Task attached to a different loop`. Why?", "A module- or session-scoped async fixture (like DB engine or httpx client) was created on event loop A while the next test created event loop B. Align fixture loop scopes (`loop_scope='session'` in pytest-asyncio 0.24+) or dispose/create clients cleanly per loop."],
  ["logical", "Medium", "Securing JWT logout & revocation", "Your FastAPI API uses stateless JWT access tokens. A user clicks 'Log out of all devices'. How do you invalidate active tokens immediately?", "Use short-lived access tokens (5–15 min) + stateful refresh tokens in DB/Redis. On logout-all, delete refresh tokens and increment `user.token_version` (checked via Redis cache) or add active `jti`s to a TTL denylist."],
  ["logical", "Medium", "Handling rate limiting across Uvicorn workers", "An in-memory dict rate limiter allows 8× the limit under 8 workers/pods and resets on deploy. Fix it.", "Move counters into Redis using an atomic Lua sliding-window or token-bucket script keyed by `user_id`/`tenant_id`/`ip`, returning HTTP `429` with `Retry-After` header."],
  ["logical", "Medium", "Debugging duplicate Django migrations in git merge", "Two teammates created `0014_add_a.py` and `0014_add_b.py` on separate branches and CI fails on conflicting leaf nodes. Resolve cleanly.", "Run `python manage.py makemigrations --merge` (or renumber your unmerged branch migration to depend on main's latest migration) and verify the resulting SQL with `sqlmigrate`."],
  ["logical", "Medium", "Designing safe webhook receiver in FastAPI", "Stripe retries webhooks up to 3 days on non-2xx. How do you process them reliably?", "1) Read raw body bytes and verify HMAC signature in constant time (`hmac.compare_digest`) + timestamp tolerance; 2) Record `event_id` with UNIQUE constraint for idempotency; 3) Enqueue heavy work to Celery/queue and return `200 OK` fast within seconds."],
  ["logical", "Medium", "Troubleshooting slow Pydantic validation on huge lists", "Validating a 50,000-element response list in FastAPI adds 800ms CPU overhead. How do you optimize?", "Paginate the endpoint (never return 50k items at once!), ensure Pydantic v2 is installed (Rust core is 5–20× faster than v1), or stream pre-serialized JSON chunks with `orjson` when output originates from trusted DB queries."],
  ["logical", "Medium", "Managing graceful shutdown in FastAPI/Uvicorn", "During Kubernetes deploys, active requests get killed with 502s. Configure graceful drain.", "Give Uvicorn `--timeout-graceful-shutdown 25`, Kubernetes `terminationGracePeriodSeconds: 30+`, and a `preStop` sleep (~5s) so Service stops sending new traffic while lifespan teardown closes DB/HTTP pools last."],
  ["logical", "Medium", "Debugging Python CPU spike with py-spy", "One Gunicorn worker is stuck at 100% CPU in production without restarting it. What tool gives instant insight?", "Attach `py-spy top --pid <pid>` or `py-spy record -o flame.svg --pid <pid>` (sampling profiler with minimal overhead and no code changes needed!) to inspect the exact Python stack frame."],
  ["logical", "Medium", "Avoiding slow OFFSET pagination on Django API", "Requesting `?page=5000` on a 5M-row table takes 6 seconds. Fix it.", "Switch DRF from `PageNumberPagination` to `CursorPagination` ordering by indexed `(-created_at, -id)`, keeping every page fast regardless of depth."],
  ["logical", "Medium", "Protecting password hashing from CPU DoS", "An attacker floods `/login` with 500 concurrent requests triggering bcrypt/Argon2 hashing, stalling FastAPI. Fix it.", "Run hashing in a bounded executor (`to_thread` with Semaphore, or separate auth pool), apply per-IP/account rate limiting before hashing, and keep bcrypt/Argon2 cost parameters tuned (~100–250ms)."],
  ["logical", "Medium", "Handling SSRF in Python URL-fetcher service", "Users supply a webhook or avatar URL that your FastAPI service fetches via `httpx`. What attacks must you block?", "Attackers can point to `http://169.254.169.254/` (AWS metadata) or internal services. Validate scheme (`https` only), resolve DNS and block private/loopback/link-local/reserved IPs, disable blind redirects (re-validate each hop!), and pin resolved IP or route via egress proxy."],
  ["logical", "Medium", "Preventing stale schema/OpenAPI drift", "Frontend devs keep hitting 422s because backend changed a FastAPI field without warning. Fix the workflow.", "Export FastAPI's generated `openapi.json` in CI, diff for breaking changes, and auto-generate TypeScript client types directly from OpenAPI on every build."],
  ["logical", "Medium", "Handling timezone DST ambiguity in Celery Beat", "A scheduled report set for 02:30 local time disappears once a year and duplicates once a year. Fix it.", "Always configure `CELERY_TIMEZONE = 'UTC'` and store/schedule all timestamps in UTC, converting to user timezone only at display or explicit calendar calculation time."],
  ["logical", "Medium", "Choosing asyncio.Semaphore vs Queue", "You need to download 50,000 image URLs from a partner API allowing max 20 concurrent requests without creating 50,000 Tasks upfront. Which pattern fits best?", "Use an `asyncio.Queue(maxsize=200)` with 20 fixed worker tasks reading URLs and writing results—bounded memory AND bounded concurrency (creating 50,000 tasks upfront wastes RAM even with a Semaphore)."],
  ["logical", "Medium", "Fixing Django signal recursion infinite loop", "Updating `instance.slug` inside a `post_save` signal calling `instance.save()` crashes with `RecursionError`. Fix it.", "In simple terms: Calling `instance.save()` inside a `post_save` signal fires `post_save` again, which calls `save()` again in an endless loop until Python crashes. Instead, compute the slug *before* saving, or use `.update()` which doesn't re-trigger signals. Technical detail: `instance.save()` inside a `post_save` receiver triggers recursive `post_save` dispatch until `RecursionError`. Production best practice: compute derived fields in `pre_save` or `Model.save()` before `super().save()`, or call `Model.objects.filter(pk=instance.pk).update(slug=...)`."],
  ["logical", "Medium", "Avoiding test flakiness from shared Redis/DB state", "Parallel pytest-xdist workers fail randomly on duplicate email errors. Fix it.", "Isolate tests by transactional rollback per test (Django `TestCase`/SQLAlchemy nested savepoint), unique randomized test values/UUIDs, and per-worker DB schemas/names (`gw0`, `gw1`) in xdist."],
  ["logical", "Medium", "Debugging CORS errors in FastAPI browser clients", "Requests succeed in curl and Swagger UI but fail from `http://localhost:5173`. Why?", "In simple terms: `curl` and Swagger run on the same origin or outside browser security rules, whereas a React/Vite app on port `5173` is a different origin so the browser blocks it unless FastAPI explicitly allows it. Technical detail: Browsers enforce Same-Origin Policy on cross-origin `fetch`/XHR requests (requiring `Access-Control-Allow-Origin` and preflight `OPTIONS` responses). Note that combining `allow_origins=['*']` with `allow_credentials=True` is rejected by browsers per the Fetch spec. Production best practice: configure FastAPI `CORSMiddleware` with explicit origin allowlists (e.g., `['http://localhost:5173']`)."],
  ["logical", "Medium", "Optimizing bulk pandas/CSV ingest into Postgres", "Inserting 200,000 rows via SQLAlchemy `session.add` loop takes 4 minutes. Speed it up.", "Use PostgreSQL `COPY FROM STDIN` (via `psycopg3` `copy()` or `asyncpg` `copy_records_to_table`) or SQLAlchemy Core bulk `execute(insert(Table), chunk_dicts)`—cutting runtime to a few seconds."],
  ["logical", "Medium", "Handling flaky third-party APIs cleanly", "A shipping API returns intermittent HTTP 503 for 2–3 seconds during deployments. Make your Python client resilient.", "Configure `tenacity` retries with exponential backoff + jitter on 502/503/504/TransportError ONLY (never 400/404!), capped total deadline, and circuit breaker fallback if outages persist."],
  ["logical", "Medium", "Managing Python dependency drift & supply-chain safety", "A fresh Docker build broke in prod even though no app code changed because a transitive package bumped a minor version. Prevent it.", "Always commit lockfiles (`uv.lock`, `poetry.lock`, or pinned `pip-compile` hashes), install with `--frozen` / `--require-hashes` in Docker, and scan deps with `pip-audit`."],
  ["logical", "Medium", "Avoiding `select_related` explosion vs `prefetch_related`", "Adding 5 chained `select_related` + `prefetch_related` joins on huge tables causes slow queries. How do you optimize?", "Inspect generated SQL with Django Debug Toolbar / `EXPLAIN ANALYZE`; prefer `only()`/`values()` for read-only views, drop unused columns/relations, and split heavy dashboard aggregates into dedicated SQL/materialized views."],
  ["logical", "Medium", "Preventing memory bloat when decoding untrusted zip/JSON", "A user uploads a 2MB zip file that expands to 20GB (zip bomb) crashing your Python worker. Defend against it.", "Track cumulative decompressed byte count while streaming chunks and abort immediately if exceeding a strict ceiling (plus enforce upload Content-Length limit at reverse proxy/app)."],
  ["logical", "Medium", "Diagnosing slow Python app import/cold start (Lambda/serverless)", "A FastAPI Lambda takes 6 seconds to cold-start before handling one request. How do you trim it?", "Measure with `python -X importtime`. Defer heavy optional imports (Pandas/SciPy/Boto subclients) lazily inside functions or split heavyweight ML code into a separate image; remove unused deps and consider precompiled bytecode (`-m compileall`)."],
  ["logical", "Medium", "Handling distributed lock safely in Python + Redis", "You want at most one Celery beat job instance executing a payroll sync across nodes. Design the lock.", "Acquire via `SET lock:payroll <unique_token> NX PX 60000`, renew TTL only while working if needed, and release via atomic Lua script checking token equality before `DEL`—plus make the payroll sync itself idempotent."],
  ["logical", "Medium", "Reducing database queries for permission checks", "Every DRF view hits DB 4 times checking user, org membership, role, and feature flags. Optimize it.", "Fetch user + memberships in one `select_related` query per request (or cache permission sets in Redis for 30–60s invalidated on role change) and attach onto `request` for reuse."],
  ["logical", "Medium", "Handling `asyncio` shutdown cleanly with open tasks", "On SIGTERM, in-flight asyncio tasks get abruptly destroyed leaving half-written state. Clean up properly.", "Cancel background tasks cleanly, await `asyncio.gather(*tasks, return_exceptions=True)` with a shutdown deadline, and close DB/HTTP pools in `lifespan` after active tasks drain."],
  ["logical", "Medium", "Choosing PostgreSQL JSONB vs normalized columns", "You need to store arbitrary third-party webhook payloads alongside searchable `event_type` and `created_at` fields in Django. Model it.", "Keep core queried/joined/constrained columns (`event_type`, `status`, `created_at`, `tenant_id`) as typed indexed relational columns, and store the variable raw payload inside a `JSONField` (PostgreSQL `jsonb`)."],
  ["logical", "Medium", "Preventing slow logging I/O blocking asyncio", "Under heavy load, writing synchronous log lines to disk/stdout stalls your async FastAPI worker. Fix it.", "Use Python's `logging.handlers.QueueHandler` + `QueueListener` running I/O in a background thread, keep log volume lean at INFO level, and batch/ship structured JSON asynchronously via OTel/vector agent."],
  ["logical", "Medium", "Designing pagination for unstable real-time activity feed", "Users see duplicate/missing notifications while paging through a live feed. Why and how do you fix?", "In simple terms: Page-number (`OFFSET`) pagination counts rows from the top—so if new posts arrive while a user scrolls, everything shifts down and they see duplicates. Using a cursor (like \"items older than the last post's timestamp and ID\") stays rock-solid. Technical detail: `OFFSET`/`LIMIT` shifts results whenever rows are inserted or deleted above the offset. Keyset (cursor) pagination filters on an immutable indexed tuple `(created_at, id) < (cursor_ts, cursor_id)` ordered `DESC`, giving O(log n) index seeks with zero duplicates. Production best practice: encode `(created_at, id)` as an opaque Base64 cursor token."],
  ["logical", "Medium", "Isolating customer file storage with pre-signed URLs", "Routing 200MB video uploads through FastAPI saturates workers and egress bandwidth. Improve the architecture.", "Have FastAPI authenticate the user, validate metadata, and return a short-lived S3 pre-signed PUT URL. The browser uploads straight to S3; S3 triggers an async event to start transcoding."],
  ["logical", "Hard", "Diagnosing intermittent MemoryError inside NumPy/Pandas API", "Container RSS climbs linearly across requests even though `gc.collect()` frees 0 Python objects and `tracemalloc` stays flat. Why?", "Native C allocator fragmentation (glibc `malloc` arenas holding freed pages) or leaked C-level buffers outside Python's tracemalloc! Run Memray with native tracing, check `MALLOC_ARENA_MAX=2` or `jemalloc`/`mimalloc`, and verify thread/C-buffer reuse."],
  ["logical", "Hard", "Building a safe multi-worker AI/LLM streaming endpoint", "Your FastAPI SSE endpoint streams LLM tokens to 500 concurrent clients. What could go wrong and how do you design it?", "Avoid buffering whole responses or blocking the loop; stream via `httpx.AsyncClient.stream()` + `StreamingResponse(..., media_type='text/event-stream')`; handle client disconnects promptly (`await request.is_disconnected()` / ASGI cancellation) so you stop paying for aborted LLM tokens; disable proxy buffering (`X-Accel-Buffering: no`)."],
  ["logical", "Hard", "Preventing silent data loss in Python asyncio TaskGroup", "A background consumer spawns child tasks inside a TaskGroup. One rare bad message raises ValueError, cancelling ALL healthy sibling tasks immediately! Fix it.", "Catch expected per-message application errors INSIDE the individual task coroutine (logging + routing bad messages to a DLQ), reserving TaskGroup propagation strictly for fatal system errors that should abort the whole group."],
  ["logical", "Hard", "Designing zero-downtime JWT key rotation in FastAPI", "Rotate RS256 signing keys with zero forced logouts across 12 FastAPI pods.", "Publish both old and new public keys with `kid` headers at `/.well-known/jwks.json`; cache JWKS with TTL and auto-refresh on unknown `kid` (rate-limited); switch issuer to sign with new `kid`; retire old key only after max access-token TTL expires."],
  ["logical", "Hard", "Scaling Python Django monolith reads 10x without rewriting", "Your Django API hits DB CPU ceiling at 500 RPS. Outline the highest-ROI progression before microservices.", "1) Fix N+1s (`select_related`/`prefetch_related`) + add missing composite indexes from `EXPLAIN ANALYZE`; 2) Add PgBouncer; 3) Cache hot read endpoints/fragments in Redis with jittered TTL; 4) Route heavy analytics/read traffic to PostgreSQL read replicas; 5) Replace heavy ORM serialization with `values()`/raw SQL projections; 6) Move async work to Celery."],
  ["logical", "Hard", "Handling backpressure when Kafka consumer lags behind", "A Python consumer keeps reading batches from Kafka into an unbounded asyncio Queue while DB writes fall behind, causing OOM. Fix it.", "Use a bounded queue (`maxsize`) so producers await when full, pause Kafka partition fetching (`consumer.pause()`/`resume()`) when lag buffer hits high-water mark, batch-upsert into PostgreSQL, and commit offsets ONLY after durable DB commit."],
  ["logical", "Hard", "Migrating Python 3.12 service toward free-threaded Python 3.13", "What risks must you evaluate before enabling `--disable-gil` in production?", "Check every C extension (NumPy, psycopg, cryptography, Rust/PyO3 libs) for free-threading support (otherwise loading one re-enables the GIL!); audit shared mutable dicts/lists/caches for thread safety (races previously masked by GIL become real!); benchmark single-thread overhead vs multicore gains."],
  ["logical", "Hard", "Debugging memory leak caused by Pandas/reference cycles with __del__", "A batch script looping over 1,000 tenant reports keeps RAM climbing until killed. What Python internals cause this?", "Reference cycles involving custom objects holding OS resources, global registries/caches, Pandas chained views retaining large base DataFrames, or exception tracebacks kept in error lists. Explicitly `.copy()` small derived DataFrames, drop refs, check `gc.get_objects()` / Memray."],
  ["logical", "Hard", "Designing idempotent multi-service Python saga", "Order creation (FastAPI), payment (Stripe), and inventory (Postgres service) must stay consistent when any step fails. Design it.", "Persist a saga record (`order_id`, `state`, `idempotency_key`) driving ordered steps via durable workflow/queue (Temporal or Celery state machine + Outbox). Each step is idempotent; failures trigger reverse compensating actions (release stock, refund charge)."],
  ["logical", "Hard", "Debugging subtle race in Django `get_or_create()`", "Under heavy concurrency, `Profile.objects.get_or_create(user=u)` still raises `IntegrityError` occasionally. Why and how do you make it airtight?", "Two requests both run SELECT (not found), then both run INSERT—Django catches IntegrityError only when `defaults` don't cause conflicting partial/unique indexes or inside broken PG atomic blocks! Always enforce DB `UNIQUE` constraint and wrap inside its own nested `transaction.atomic()` savepoint if inside an outer transaction."],
  ["logical", "Hard", "Eliminating p99 latency spikes from Python cyclic GC", "Latency flamegraphs show periodic 80ms pauses across all workers matching gen-2 GC collections. How do you mitigate?", "Profile allocation volume first (cut temp dicts/objects, use `__slots__`, dataclasses, reuse buffers). Tune `gc.set_threshold(...)` cautiously, or in pre-fork Gunicorn/Celery apps call `gc.collect(); gc.freeze()` right after startup so immortal imported module objects are never scanned in every gen-2 cycle!"],

  // ==================== THEORY (74) ====================
  ["theory", "Easy", "Python object model: everything is an object", "What does 'everything is an object' mean in Python?", "In simple terms: In Python, numbers, strings, functions, and even classes are all real objects you can store in variables, put in lists, or pass into other functions. Nothing is a second-class \"primitive\" hidden from inspection. Technical detail: Every runtime entity in Python is a `PyObject` with an identity (`id()`), a type (`type()`), and a reference count (or immortal/biased refcount); functions and classes are first-class objects that can be created, passed, returned, and introspected dynamically."],
  ["theory", "Easy", "Dynamic vs Strong typing", "Why is Python described as dynamically AND strongly typed?", "In simple terms: \"Dynamically typed\" means you don't have to declare variable types ahead of time—the value itself knows its type at runtime. \"Strongly typed\" means Python won't silently mash incompatible types together, like adding `'1' + 2`. Technical detail: Variables are untyped name bindings resolved at runtime (dynamic typing), while operations enforce strict type compatibility and raise `TypeError` rather than performing implicit coercions like JavaScript's `'1' + 2 -> '12'` (strong typing)."],
  ["theory", "Easy", "Interpreted vs Bytecode-compiled Python", "Is Python purely interpreted or compiled? Walk through what CPython actually executes from `.py` source to bytecode.", "In simple terms: Python isn't purely interpreted line-by-line from text—it first compiles your `.py` file into compact instructions called bytecode (saved in `__pycache__`) and then runs those instructions in the Python Virtual Machine. Technical detail: CPython parses and compiles `.py` source into platform-independent `.pyc` bytecode cached in `__pycache__`, executing it on the stack-based Python Virtual Machine (PVM); Python 3.11+ adds an adaptive specializing interpreter (PEP 659) to speed up hot opcodes."],
  ["theory", "Easy", "Name binding vs variables as boxes", "How do Python variables differ from C/Java primitive variables?", "In simple terms: In C or Java, a variable is like a fixed-size box holding a value. In Python, a variable is just a sticky-note label pointing to an object in memory—reassigning `a = 2` simply moves the label to a new object. Technical detail: Python names bind references in namespace dictionaries (or fast local slot arrays) to heap objects; rebinding `a = 2` updates the reference rather than mutating the previous object in place (unlike C/Java primitive assignment)."],
  ["theory", "Easy", "Hashability requirements in Python", "What makes an object hashable and usable as a dict key?", "In simple terms: To use an object as a dictionary key or put it in a `set`, Python needs a reliable way to file it in a bucket (`__hash__`) and compare it (`__eq__`), and its hash value must never change while it's in the dictionary. Technical detail: Hashable objects must implement `__hash__()` returning an `int` invariant over their lifetime and `__eq__()` obeying `a == b => hash(a) == hash(b)`. Defining `__eq__` without `__hash__` sets `__hash__ = None` in Python 3, making instances unhashable."],
  ["theory", "Easy", "First-class and higher-order functions", "Explain first-class functions in Python with examples.", "In simple terms: Because functions are ordinary objects in Python, you can assign a function to a variable, pass it to `sorted(key=...)`, or return a new function from inside another function. Technical detail: First-class functions support assignment, collection storage, passing as arguments to higher-order functions (`map`, `filter`, `sorted`), and returning newly constructed functions from factories/decorators."],
  ["theory", "Easy", "Closures and free variables", "What is a closure in Python, how are free variables stored in cells, and how do late-binding gotchas arise?", "In simple terms: A closure is an inner function that remembers variables from its outer function even after the outer function has finished running. Just be careful inside loops, because closures look up the variable's *current* value when called, not its old value! Technical detail: Free variables referenced by a nested function are stored in `cell` objects in `fn.__closure__`, keeping enclosing lexical bindings alive after the outer frame exits; late-binding gotchas happen when loop closures share the same cell."],
  ["theory", "Easy", "Iterables vs Iterators vs Generators", "Compare iterables, iterators, and generators in Python, highlighting the dunder protocols and memory behavior of each.", "In simple terms: An iterable is anything you can loop over (like a `list`), an iterator is the bookmark that hands you one item at a time, and a generator is an easy way to write an iterator using `yield` so you don't load everything into memory at once. Technical detail: Iterables implement `__iter__()` returning an iterator; iterators implement `__iter__()` (returning `self`) and `__next__()` (single-pass, raising `StopIteration` when exhausted); generators (`yield` functions or `(x for x in seq)`) compile into resumable frame iterators with O(1) memory."],
  ["theory", "Easy", "Namespaces and dictionaries", "What is a Python namespace and where are they stored?", "In simple terms: A namespace is Python's phonebook that maps variable names to the objects they point to. Modules, classes, and objects each keep their own dictionary (`__dict__`) so names in one place don't collide with names in another. Technical detail: Namespaces map identifier strings to object references—typically stored in `__dict__` on modules, classes, and instances (unless `__slots__` is used), while function locals use a fast fixed-size array (`co_varnames`) rather than a dict."],
  ["theory", "Easy", "Single vs double underscore conventions", "Explain `_var`, `__var`, and `__var__` naming conventions in Python.", "In simple terms: A single leading underscore (`_temp`) is a polite note saying \"internal use only.\" A double leading underscore (`__secret`) inside a class renames the attribute to prevent accidental clashes in subclasses, while `__dunder__` names belong to Python itself. Technical detail: `_var` is a privacy convention (excluded from `from m import *`); `__var` triggers name mangling to `_ClassName__var`; `__var__` (dunder) is reserved for Python data-model protocols (`__init__`, `__eq__`, etc.)."],
  ["theory", "Easy", "Duck typing philosophy", "What is duck typing and how does Python support it statically?", "In simple terms: \"Duck typing\" means Python cares about what an object can *do* (does it have `.read()`?) rather than what class it inherits from. For static type checkers like mypy, `typing.Protocol` brings that same flexibility with compile-time safety. Technical detail: Runtime duck typing relies on dynamic attribute/method lookup rather than nominal inheritance. `typing.Protocol` (PEP 544) enables structural subtyping statically, so any class implementing the required methods satisfies the `Protocol` without inheriting from it."],
  ["theory", "Easy", "Short-circuit evaluation", "How do Python's `and` and `or` short-circuit?", "In simple terms: `and` and `or` stop early as soon as they know the answer, and they actually return one of the original values—not just `True` or `False`. For example, `name or 'Guest'` gives `'Guest'` if `name` is empty. Technical detail: `A and B` evaluates `A` and returns `A` if falsy without evaluating `B`, else returns `B`. `A or B` returns `A` if truthy without evaluating `B`, else returns `B`."],
  ["theory", "Easy", "None singleton", "Why is `None` compared with `is` rather than `==`?", "In simple terms: There is only one `None` object in the entire Python program, so `x is None` checks directly if `x` is that exact singleton. Using `== None` can be slower or tricked by custom classes that override `==`. Technical detail: `None` is the sole instance of `NoneType`. Custom `__eq__` implementations can return `True` for `None` or raise exceptions, whereas `is None` is a fast, un-overridable pointer/identity check recommended by PEP 8."],
  ["theory", "Easy", "List vs deque complexity", "Compare time complexity of list vs `collections.deque` operations.", "In simple terms: A Python `list` is great for grabbing items by index or adding/removing at the end, but slow when inserting or popping from the front because everything else has to shift. `collections.deque` is fast at *both* ends, making it ideal for queues. Technical detail: `list` provides O(1) indexing and O(1) amortized right-end `append`/`pop`, but O(n) `insert(0, x)`/`pop(0)`. `deque` (doubly-linked block array) gives O(1) `append`/`pop` at both ends and O(n) middle indexing."],
  ["theory", "Easy", "PEP 8 and Ruff/Black ecosystem", "Why do modern Python teams pair PEP 8 with Ruff and mypy/pyright?", "In simple terms: PEP 8 is Python's style guide, and tools like Ruff and mypy/pyright enforce formatting, catch common bugs, and check types automatically so teams don't waste time arguing over style in code reviews. Technical detail: Ruff provides ultra-fast Rust-based linting and formatting (replacing flake8/isort/black/pyupgrade), while mypy/pyright perform static type analysis before runtime to catch `None` dereferences, wrong signatures, and invalid unions early."],
  ["theory", "Medium", "CPython dict compact layout (Python 3.6+)", "How did Python 3.6+ dicts cut memory usage and preserve order?", "In simple terms: Older Python dicts wasted memory with empty table gaps and scrambled key order. Since Python 3.6+, dicts store keys and values in a tight, packed list in the exact order you added them, using a small index table to look them up fast. Technical detail: Modern CPython dicts split a sparse hash-index array (mapping probed slots to entry indices) from a dense compact `entries` array storing `(hash, key, value)` in insertion order, cutting memory ~20–25% and guaranteeing insertion-order iteration (3.7+)."],
  ["theory", "Medium", "Python list over-allocation growth strategy", "How does CPython achieve amortized O(1) `list.append()`?", "In simple terms: Every time you `append()` to a Python list, it doesn't resize the array by just 1 slot—that would be way too slow. Instead, it reserves extra empty slots ahead of time so most appends are instant. Technical detail: When capacity is full, CPython reallocates using `new_size + (new_size >> 3) + 6` (~12.5% growth), amortizing copy cost across many appends to achieve O(1) amortized time."],
  ["theory", "Medium", "Timsort algorithm characteristics", "What makes Python's Timsort ideal for real-world data?", "In simple terms: Real-world lists are often already partially sorted, and Timsort is smart enough to spot those sorted chunks and merge them quickly instead of starting from scratch. It also keeps equal items in their original relative order. Technical detail: Timsort is an adaptive, stable hybrid of merge sort and insertion sort; it identifies natural monotonic runs, achieving O(n) best-case on nearly sorted data and O(n log n) worst-case with guaranteed stability."],
  ["theory", "Medium", "C3 Linearization rules", "What two properties does Python's C3 MRO guarantee?", "In simple terms: With multiple inheritance, Python uses C3 Linearization to build one predictable lookup order (`__mro__`). It guarantees left-to-right parent order is respected and children always come before parents—or refuses to run if the hierarchy contradicts itself. Technical detail: C3 MRO guarantees local precedence (`class D(B, C)` searches `B` before `C`) and monotonicity (parent MRO orderings never invert in subclasses); inconsistent hierarchies raise `TypeError: Cannot create a consistent method resolution order`."],
  ["theory", "Medium", "Attribute lookup chain (`__getattribute__` vs `__getattr__`)", "Trace the exact order Python resolves `obj.attr`.", "In simple terms: When you read `obj.attr`, Python checks special data descriptors on the class first, then the object's own `__dict__`, then regular class attributes and methods, and finally falls back to `__getattr__` if nothing matched. Technical detail: `__getattribute__` resolves `obj.attr` in order: 1) data descriptors (`__get__` + `__set__`/`__delete__`) on `type(obj).__mro__`; 2) `obj.__dict__`; 3) non-data descriptors and class attributes on MRO; 4) `__getattr__(self, name)` fallback, else `AttributeError`."],
  ["theory", "Medium", "How functions become bound methods", "Explain how `obj.method()` automatically receives `self` in Python using the descriptor protocol on functions.", "In simple terms: Regular functions in a class have a hidden `__get__` hook. When you access `obj.method`, that hook automatically wraps the function with `obj` pre-filled as the first argument (`self`). Technical detail: Python functions are non-data descriptors implementing `__get__(self, obj, objtype)`. Accessing `obj.method` invokes `func.__get__(obj, type(obj))` to return a bound `method` object currying `obj` as `self`, whereas `Cls.method` returns the plain function."],
  ["theory", "Medium", "Generator vs Coroutine internals", "How are Python coroutines (`async def`) related to generators?", "In simple terms: Both generators (`yield`) and async coroutines (`async def`) are functions that can pause mid-way and resume right where they left off. With `await`, a coroutine pauses and hands control to the event loop until your network or DB call is ready. Technical detail: Both compile to heap-allocated frame objects preserving locals across suspensions. `await` yields a `Future` to the event loop, which resumes the coroutine via `.send()` once the OS selector signals I/O readiness."],
  ["theory", "Medium", "GIL switching interval and I/O release", "How does CPython share CPU fairly among threads under the GIL?", "In simple terms: Even though the GIL lets only one thread run Python bytecode at a time, CPython automatically drops the GIL whenever a thread waits on network/disk I/O or runs heavy C libraries like NumPy. For pure Python math, it switches threads every 5 milliseconds. Technical detail: CPython releases the GIL around blocking OS syscalls and many C extensions; for pure bytecode, a thread yields the GIL after `sys.getswitchinterval()` (default 5ms) when another thread is waiting."],
  ["theory", "Medium", "Python `__call__` vs closure vs class", "When should you model a callable object as a class with `__call__`?", "In simple terms: Use a closure when you just need a tiny, simple function wrapper. Use a class with `__call__` when your callable needs to hold multiple settings, expose helper methods like `.reset()`, or be easy to inspect and type-check. Technical detail: Implementing `__call__` on a class gives callable instances structured mutable state, extra methods (`.stats()`, `.reset()`), inheritance, and clear static typing, whereas closures shine for lightweight single-purpose wrappers."],
  ["theory", "Medium", "Weak references and `weakref` module", "How do weak references break reference cycles in Python?", "In simple terms: A normal variable keeps an object alive in memory as long as it points to it. A `weakref` lets you point to an object (like in a cache) *without* blocking the garbage collector from deleting it when nobody else needs it. Technical detail: `weakref.ref(obj)` does not increment `ob_refcnt`, breaking reference cycles (e.g., parent back-pointers, observer registries) and allowing caches like `WeakValueDictionary` to reclaim entries automatically once strong references drop to zero."],
  ["theory", "Medium", "Circular references and `__del__` (PEP 442)", "How did PEP 442 (Python 3.4+) improve finalization of cyclic garbage?", "In simple terms: Years ago, two objects pointing to each other with custom `__del__` cleanup methods couldn't be freed by Python's garbage collector and leaked forever. PEP 442 fixed this so Python can safely finalize and clean up those cycles. Technical detail: PEP 442 (Python 3.4+) introduced two-phase finalization (`tp_finalize`) marking objects as finalized before breaking cycles, eliminating `gc.garbage` leaks for cyclic `__del__` objects—though `with` context managers remain best practice."],
  ["theory", "Medium", "Variance in Python typing (Covariant, Contravariant, Invariant)", "Why is `list[Dog]` NOT a subtype of `list[Animal]`?", "In simple terms: Even though a `Dog` is an `Animal`, a `list[Dog]` cannot be treated as a `list[Animal]` because someone could insert a `Cat` into it! Read-only containers like `Sequence[Dog]` *are* safe to treat as `Sequence[Animal]`. Technical detail: Mutable containers like `list[T]` are invariant to preserve type soundness on writes; `Sequence[T]` is covariant (`Sequence[Dog]` <= `Sequence[Animal]`); and `Callable[[Arg], Ret]` is contravariant in `Arg` and covariant in `Ret`."],
  ["theory", "Medium", "PEP 563 & PEP 649 postponed annotations", "Why can forward references like `def next(self) -> Node:` fail without `from __future__ import annotations`?", "In simple terms: Normally Python evaluates type hints the moment a class is defined, so referencing `Node` inside `Node` itself fails because `Node` doesn't exist yet. `from __future__ import annotations` turns hints into strings until needed, and Python 3.14 makes them lazy automatically. Technical detail: PEP 563 (`from __future__ import annotations`) postpones evaluation by storing annotations as strings (requiring `get_type_hints()` resolution for runtime tools like Pydantic); PEP 649 (Python 3.14) evaluates annotations lazily via `__annotate__` functions."],
  ["theory", "Medium", "FastAPI architecture (Starlette + Pydantic)", "How do Starlette and Pydantic divide responsibilities inside FastAPI?", "In simple terms: FastAPI sits on top of two libraries: Starlette handles all the web server plumbing (routing, WebSockets, middleware), while Pydantic handles reading, validating, and converting JSON data at high speed. Technical detail: Starlette provides the ASGI foundation (routing, middleware, `StreamingResponse`, `BackgroundTasks`, `TestClient`), and Pydantic (`pydantic-core` in Rust) handles runtime validation, coercion, serialization, and OpenAPI JSON Schema generation."],
  ["theory", "Medium", "Pydantic v2 Rust core speedups", "Why is Pydantic v2 drastically faster than v1?", "In simple terms: Pydantic v1 did all its data checking in pure Python, which got slow on large JSON payloads. Pydantic v2 rewrote its core validation engine in compiled Rust, making it many times faster. Technical detail: Pydantic v2's `pydantic-core` executes validation and serialization in Rust, avoiding per-field Python call/recursion overhead and serializing JSON directly from Rust bytes via `model_dump_json()`."],
  ["theory", "Medium", "FastAPI `yield` dependency execution order", "When does cleanup code after `yield` inside a FastAPI dependency execute?", "In simple terms: Everything after `yield` in a FastAPI dependency acts like a `finally` cleanup block—it runs right after your endpoint finishes building the response. Note that it closes *before* `BackgroundTasks` run, so don't pass that DB session to a background task! Technical detail: In FastAPI 0.106+, `yield` dependency teardown executes immediately after response generation (unwinding multiple dependencies in LIFO order) and before `BackgroundTasks` complete."],
  ["theory", "Medium", "Django ORM Evaluation & N+1 theory", "Explain how Django avoids duplicate SQL on repeated loop iteration vs indexing.", "In simple terms: Looping over a Django `QuerySet` once saves the rows in memory so looping over the same `QuerySet` again runs zero extra SQL. However, calling `.count()`, `.exists()`, or slicing a fresh `QuerySet` hits the database again. Technical detail: Full iteration populates `_result_cache`, making repeat loops free. By contrast, `.exists()`, `.count()`, chaining `.filter()`, or slicing an unevaluated QuerySet issues new SQL, and un-prefetched relations trigger N+1 queries."],
  ["theory", "Medium", "Django `values()` vs `only()` vs `defer()`", "Compare Django ORM's `values()`, `only()`, and `defer()` helpers and explain when to prefer each for query projection.", "In simple terms: `values()` skips building full Django model objects and just returns lightweight dicts—great for fast read-only exports. `only()` and `defer()` still return model objects with fewer columns loaded, but reading a skipped field later triggers an extra DB query! Technical detail: `values()`/`values_list()` bypass model instantiation for minimal memory/CPU overhead. `only()`/`defer()` project SQL columns onto Model instances; accessing a deferred field later triggers a synchronous lazy `SELECT` (N+1 risk)."],
  ["theory", "Medium", "Django middleware ordering traps", "Why does middleware ordering in `settings.MIDDLEWARE` matter?", "In simple terms: Django middleware wraps your view like layers of an onion: requests travel top-to-bottom through `settings.MIDDLEWARE`, and responses travel back bottom-to-top. Put security first, sessions before auth, and CSRF after sessions so each layer has what it needs. Technical detail: Request hooks execute top-down and response/exception hooks unwind bottom-up; `SecurityMiddleware` must run early, `SessionMiddleware` before `AuthenticationMiddleware`, and `CsrfViewMiddleware` after sessions."],
  ["theory", "Medium", "Django `ContentTypes` and GenericForeignKey tradeoffs", "What are the drawbacks of Django's `GenericForeignKey`?", "In simple terms: `GenericForeignKey` lets one table point to any other table, which sounds flexible—but the database can't enforce valid links, can't cascade-delete, and can't use fast SQL `JOIN`s. Explicit foreign keys are almost always cleaner and faster. Technical detail: `ContentTypes` + `GenericForeignKey` stores `(content_type_id, object_id)` without DB foreign-key constraints, losing referential integrity, `ON DELETE CASCADE`, and `select_related()` joins. Prefer explicit nullable FKs or dedicated join tables."],
  ["theory", "Medium", "SQLAlchemy Identity Map & Unit of Work", "Explain the Identity Map and Unit of Work patterns in SQLAlchemy.", "In simple terms: SQLAlchemy's Identity Map makes sure loading the same row twice in one session gives you the exact same Python object. Its Unit of Work tracks all your edits in memory and automatically sends the SQL inserts, updates, and deletes in the right order on commit. Technical detail: The Identity Map guarantees one Python instance per `(class, pk)` within a `Session`; the Unit of Work tracks dirty/new/deleted state and flushes topological-ordered SQL respecting foreign-key dependencies."],
  ["theory", "Medium", "ASGI vs WSGI concurrency math", "Why can 1 Uvicorn ASGI worker handle 10,000 idle WebSockets while 1 Gunicorn sync WSGI worker handles 1?", "In simple terms: A sync WSGI worker dedicates an entire thread or process to each user—so 1 idle WebSocket ties up a whole worker. An ASGI worker uses OS event notifications so one thread can juggle 10,000 idle connections using tiny coroutine frames. Technical detail: Sync WSGI binds an OS thread/process per active connection (megabytes of stack RAM). ASGI multiplexes thousands of non-blocking sockets on one event loop via `epoll`/`kqueue`, paying only small coroutine frame memory per connection."],
  ["theory", "Medium", "uvloop performance advantage", "Why do FastAPI production deployments install `uvloop`?", "In simple terms: `uvloop` swaps out Python's built-in pure-Python event loop for a super-fast C/Cython one built on `libuv` (the same engine Node.js uses), boosting FastAPI throughput with zero code changes. Technical detail: `uvloop` is a Cython drop-in `asyncio` event loop replacement wrapping `libuv`, cutting event-loop scheduling and I/O polling overhead for significantly higher RPS on Linux/macOS."],
  ["theory", "Medium", "Python bytecode caching (`.pyc`) & `__pycache__`", "When does CPython recompile a `.py` file to `.pyc`?", "In simple terms: Python saves compiled bytecode in `__pycache__` (`.pyc` files) so it doesn't have to re-parse your `.py` files every time you start the app. It only recompiles when the `.py` file's timestamp/size changes or you upgrade Python. Technical detail: CPython checks the source file's mtime and size (or content hash under PEP 552 deterministic `.pyc`s) and the magic Python version number in the `.pyc` header, recompiling only on mismatch."],
  ["theory", "Medium", "Python `import` machinery and `sys.modules`", "Walk through step-by-step what Python's import machinery does when you execute `import foo`, including `sys.modules` caching.", "In simple terms: When you run `import foo`, Python first checks `sys.modules` to see if `foo` is already loaded. If not, it finds the file, registers an empty module in `sys.modules` *before* running its code (so circular imports don't loop forever), and executes it. Technical detail: `import foo` checks `sys.modules['foo']` cache first; on miss, `sys.meta_path` finders locate a `ModuleSpec`, `sys.modules['foo']` is populated before body execution (preventing infinite recursion on cycles), and bytecode executes in the module's `__dict__`."],
  ["theory", "Medium", "Exception groups (`except*`) in Python 3.11+", "How does `except*` differ from standard `except`?", "In simple terms: When running multiple async tasks concurrently, more than one task can fail at once, producing an `ExceptionGroup`. Python 3.11's `except*` lets you handle each matching error type separately out of that group while letting unhandled ones bubble up. Technical detail: Unlike `except` (which matches at most one branch), multiple `except* ExcType:` clauses can execute against a single `ExceptionGroup` (e.g., from `asyncio.TaskGroup`), splitting matched sub-exceptions and re-raising remaining unmatched ones."],
  ["theory", "Medium", "pytest assertion introspection", "How does pytest show rich diffs from plain `assert a == b`?", "In simple terms: Standard `unittest` forces you to use `self.assertEqual(a, b)` to get nice error messages. `pytest` lets you write plain `assert a == b` by rewriting your test code behind the scenes during collection to capture what both sides evaluated to. Technical detail: At import/collection time, pytest's assertion rewriter transforms `assert` AST nodes into helper calls that record intermediate subexpression values on failure, producing rich diffs with zero boilerplate."],
  ["theory", "Medium", "pytest `conftest.py` scoping rules", "How does fixture discovery work across nested `conftest.py` files?", "In simple terms: `conftest.py` is where you put shared pytest fixtures without having to `import` them in every test file. Any test in that folder or its subfolders can use them automatically, and deeper subfolders can override outer fixtures. Technical detail: Pytest discovers `conftest.py` files hierarchically from root to test directory; fixtures are injected by parameter name into sibling and descendant test modules, with nearer `conftest.py` definitions shadowing outer ones."],
  ["theory", "Medium", "Python `memoryview` and buffer protocol", "How does `memoryview` enable zero-copy slicing of binary data?", "In simple terms: Normally slicing `big_bytes[1000:2000]` copies 1,000 bytes into a brand-new object. Wrapping it in `memoryview(big_bytes)[1000:2000]` creates a zero-copy window directly into the original memory. Technical detail: `memoryview` exposes the CPython buffer protocol (`bytes`, `bytearray`, `array`, NumPy arrays), supporting O(1) zero-copy slicing and in-place views without allocating or copying underlying buffers."],
  ["theory", "Medium", "Python `enum.Enum` vs `IntEnum` vs `StrEnum`", "Compare `enum.Enum`, `enum.IntEnum`, and `enum.StrEnum` in Python—when is each appropriate for APIs and serialization?", "In simple terms: Plain `Enum` members never accidentally equal strings or ints, making them safest for internal logic. `IntEnum` acts like an `int` (handy for numeric flags), and `StrEnum` (Python 3.11+) acts like a `str` so it serializes cleanly to JSON and databases. Technical detail: `Enum` provides strict nominal identity; `IntEnum` subclasses `int` (risking unintended equality with raw ints); `StrEnum` subclasses `str`, formatting directly as its string value in JSON/HTTP/SQL without `.value`."],
  ["theory", "Medium", "Structural pattern matching internals", "How does Python evaluate structural pattern matching (`match/case`) under the hood, and what are its performance characteristics?", "In simple terms: `match/case` checks patterns from top to bottom and stops at the first match—it never \"falls through\" like C's `switch`. Because it destructures objects and runs optional `if` guards, it's checked sequentially rather than via a C jump table. Technical detail: Structural pattern matching (PEP 634) evaluates class/sequence/mapping patterns and guard clauses (`if cond`) sequentially top-to-bottom without fallthrough, trading C-style dense jump tables for expressive destructuring."],
  ["theory", "Medium", "Copy-on-write and `os.fork()` in CPython", "Why does CPython reference counting break OS copy-on-write memory sharing after `fork()`?", "In simple terms: When a web server forks workers, Linux tries to share read-only memory pages between parent and child. Surprisingly, just *reading* a Python object updates its reference count in memory, forcing Linux to copy that whole memory page! `gc.freeze()` stops that churn. Technical detail: Touching `ob_refcnt` during reads/GC marks copy-on-write 4KB OS pages dirty after `os.fork()`, inflating RSS. Calling `gc.freeze()` (Python 3.7+) moves startup objects to a permanent generation so GC stops mutating their headers."],
  ["theory", "Medium", "PEP 695 generic syntax & `type` aliases", "What changed with generics in Python 3.12?", "In simple terms: Before Python 3.12, writing generic classes or functions required creating separate `TypeVar('T')` objects at the top of the file. PEP 695 lets you write `def first[T](items: list[T]) -> T:` inline, making generic code much cleaner. Technical detail: PEP 695 introduces scoped `[T]` type-parameter syntax on functions/classes (`class Box[T]:`) and lazy `type Alias = ...` statements, eliminating manual `TypeVar` boilerplate and forward-reference issues in type aliases."],
  ["theory", "Medium", "String formatting performance & security", "Why must SQL or shell strings never use f-strings?", "In simple terms: Never use f-strings to build SQL queries or shell commands—they paste raw user text straight into the command without escaping, letting attackers inject malicious SQL or shell code. Always use parameterized queries or argument lists. Technical detail: f-strings evaluate expressions and interpolate unescaped values directly into command strings, causing SQL, shell, or template injection. Production best practice: pass bound parameters to DB drivers and `list[str]` args to `subprocess.run(..., shell=False)`."],
  ["theory", "Medium", "Python `__slots__` memory layout", "How much memory can `__slots__` save on millions of small objects?", "In simple terms: Every normal Python object carries a hidden dictionary (`__dict__`) to store its attributes, which uses a lot of extra RAM. Adding `__slots__ = ('x', 'y')` removes that dictionary and stores fields in a compact fixed layout, cutting memory by 40–60%. Technical detail: Eliminating per-instance `__dict__` hash tables (~100–240 bytes each) in favor of fixed C-struct-like slot descriptors significantly reduces memory footprint and speeds attribute access for millions of small objects."],
  ["theory", "Medium", "Packaging: `pyproject.toml` vs `setup.py`", "Why did the Python ecosystem standardize on `pyproject.toml`?", "In simple terms: Old `setup.py` files were arbitrary Python scripts that had to be *executed* just to read a package's name and dependencies. `pyproject.toml` is a clean, static config file that works across modern build tools, Ruff, pytest, and mypy. Technical detail: `pyproject.toml` (PEP 518/621) replaces imperative `setup.py` with declarative metadata, pluggable build backends (`hatchling`, `setuptools`, `maturin`), and unified `[tool.*]` configuration."],
  ["theory", "Medium", "ASGI Lifespan Protocol", "What events make up the ASGI lifespan protocol?", "In simple terms: The ASGI lifespan protocol lets a server like Uvicorn tell your app \"we're starting up\" (so you can open DB pools) and \"we're shutting down\" (so you can close them cleanly) before any user requests arrive or after they finish. Technical detail: The ASGI server sends `lifespan.startup` (expecting `startup.complete` or `startup.failed` to abort boot) and `lifespan.shutdown` (expecting `shutdown.complete` after releasing pools/clients)—exposed in FastAPI via `lifespan=`."],
  ["theory", "Medium", "Django `ATOMIC_REQUESTS` tradeoffs", "Why do many high-scale Django teams turn OFF `ATOMIC_REQUESTS = True`?", "In simple terms: `ATOMIC_REQUESTS = True` wraps every web request in one big database transaction, which keeps a DB connection tied up even while rendering templates or calling slow external APIs. High-scale teams turn it off and use `@transaction.atomic` only around the actual DB writes. Technical detail: Global `ATOMIC_REQUESTS` holds DB connections open across non-DB I/O and template/JSON rendering, and consumes transaction IDs even on read-only `GET`s. Prefer explicit, tight `@transaction.atomic` blocks in service functions."],
  ["theory", "Medium", "Python `contextlib` power utilities", "Name four useful `contextlib` helpers beyond `@contextmanager` and describe a practical production use case for each.", "In simple terms: Beyond `@contextmanager`, `contextlib` has handy shortcuts: `suppress` ignores expected errors cleanly, `ExitStack` manages a dynamic list of `with` blocks, `aclosing` safely closes async generators, and `nullcontext` acts as a no-op placeholder. Technical detail: `ExitStack`/`AsyncExitStack` manages variable numbers of context managers; `suppress(FileNotFoundError)` replaces `try/except: pass`; `aclosing`/`closing` guarantees deterministic `.aclose()`/`.close()`; `nullcontext(val)` simplifies conditional `with` blocks."],
  ["theory", "Medium", "CPython `immortal` objects (PEP 683, Python 3.12)", "What problem do immortal objects solve in CPython 3.12+?", "In simple terms: Objects like `None`, `True`, and `False` are never deleted, yet Python used to update their reference counts millions of times a second—slowing down multi-core caches and forked workers. Python 3.12 marks them \"immortal\" so their counts never change. Technical detail: PEP 683 sets a sentinel refcount on immortal objects (`None`, `True`, `False`, small ints, static strings) so `Py_INCREF`/`Py_DECREF` skip mutating their headers, preventing cache-line bouncing and copy-on-write page dirties."],
  ["theory", "Medium", "Python `decimal.Decimal` vs `fractions.Fraction`", "When choose `Decimal` vs `Fraction` vs `float`?", "In simple terms: Use `float` for fast scientific/ML math where tiny rounding differences are fine, `Decimal` for money where exact base-10 cents matter, and `Fraction` when you need exact ratios like `1/3` without any rounding at all. Technical detail: `float` maps to hardware IEEE 754 binary64; `decimal.Decimal` provides configurable exact base-10 arithmetic and rounding modes for finance; `fractions.Fraction` stores exact numerator/denominator pairs for rational arithmetic."],
  ["theory", "Medium", "asyncio `Future` vs `Task`", "Explain the relationship between Coroutine, Future, and Task.", "In simple terms: A coroutine is a pauseable `async` function, a `Future` is an empty box waiting for a future result, and a `Task` is the wrapper that actually schedules and drives a coroutine on the event loop until its box is filled. Technical detail: Calling an `async def` returns a Coroutine. A `Future` is a low-level awaitable holding pending result/exception state. `Task` subclasses `Future`, scheduling coroutine `.send()` steps on the event loop as awaited futures resolve."],
  ["theory", "Medium", "Python `pickle` security model", "Why is `pickle` fundamentally unsafe for untrusted network payloads?", "In simple terms: `pickle` is not a plain data format like JSON—it's a mini programming language that can run arbitrary Python functions while unpacking data. Never unpickle data from users, cookies, or untrusted queues! Technical detail: Pickle is a stack-based VM bytecode format; its `__reduce__` hook lets payloads invoke arbitrary callables (`os.system`, `eval`) during `pickle.loads()`. Treat pickle strictly as an internal trusted format and use JSON/Pydantic/Protobuf for untrusted boundaries."],
  ["theory", "Hard", "CPython Adaptive Specializing Interpreter (PEP 659)", "How did Python 3.11–3.12 boost performance 20–60% without a full JIT?", "In simple terms: Starting in Python 3.11, CPython watches which lines run most often and swaps generic instructions for specialized fast ones—like replacing a generic `+` with an integer-only `+`—making Python 20–60% faster without a full JIT. Technical detail: PEP 659's adaptive specializing interpreter rewrites hot generic opcodes (e.g., `BINARY_OP`, `LOAD_ATTR`) in place into type-specialized quickened opcodes (`BINARY_OP_ADD_INT`, `LOAD_ATTR_INSTANCE_VALUE`) with cheap inline type guards and deoptimization fallback."],
  ["theory", "Hard", "Subinterpreters (PEP 554 / PEP 684) vs Multiprocessing", "How do per-interpreter GIL subinterpreters compare to OS processes?", "In simple terms: Normally, running Python on multiple CPU cores requires spawning heavy separate OS processes. Subinterpreters (Python 3.12+) let you run multiple isolated Python interpreters inside *one* process, each with its own independent GIL, using much less memory. Technical detail: Per-interpreter GIL subinterpreters (PEP 554 / PEP 684) enable true multicore CPU parallelism within a single process with lower memory footprint and faster startup than `multiprocessing`, while preserving stronger isolation than shared-memory threads."],
  ["theory", "Hard", "Biased Reference Counting in Free-Threaded Python (PEP 703)", "How does free-threaded Python avoid atomic contention on every object's refcount?", "In simple terms: In Python's experimental no-GIL mode, having threads constantly use expensive CPU locks to update every object's reference count would be too slow. Biased reference counting lets an object's \"owner\" thread update a fast private count without locks, while other threads use a shared atomic count. Technical detail: PEP 703 splits `ob_refcnt` into a thread-local non-atomic count (fast-path for the owning thread) and a shared atomic count (for non-owning threads), avoiding atomic RMW contention on single-thread-owned objects."],
  ["theory", "Hard", "CPython pymalloc small-object allocator", "How does CPython avoid calling OS `malloc` for every tiny object?", "In simple terms: Asking the operating system for memory every time you create a tiny integer or string would be painfully slow. Instead, CPython grabs big 256KB chunks up front and hands out small <=512-byte objects from pre-sized pools almost instantly. Technical detail: `pymalloc` manages small objects (<= 512 bytes) via a hierarchy of 256KB Arenas -> 4KB Pools -> 8-byte-aligned fixed-size Blocks, reducing `malloc` overhead and fragmentation (though arenas only return to OS RSS when completely empty)."],
  ["theory", "Hard", "Metaclass conflict and resolution", "What causes `TypeError: metaclass conflict` and how is it fixed?", "In simple terms: Every class has a \"metaclass\" that builds it. If you inherit from two parent classes that have two different, unrelated metaclasses, Python doesn't know which builder to use and raises a `metaclass conflict`—which you fix by making a combined metaclass or using `__init_subclass__`. Technical detail: Python requires a single most-derived metaclass for a subclass; inheriting from two classes with incompatible metaclasses (e.g., `ABCMeta` and a custom metaclass) raises `TypeError: metaclass conflict`. Fix with `class Combined(MetaA, MetaB): pass` or replace custom metaclasses with `__init_subclass__`."],
  ["theory", "Hard", "Generational GC threshold tuning", "What do the three numbers in `gc.get_threshold()` (default 700, 10, 10) mean?", "In simple terms: Python frees most objects immediately when their reference count hits zero, so its generational garbage collector only exists to clean up circular references. The `(700, 10, 10)` numbers control how many new container objects must pile up before Python scans young, middle, or all objects for cycles. Technical detail: `gc.get_threshold()` `(700, 10, 10)` triggers Gen-0 collection when `(allocs - deallocs) > 700`, Gen-1 after 10 Gen-0 runs, and Gen-2 (full cyclic heap scan) after 10 Gen-1 runs; non-cyclic objects are freed deterministically by refcounting."],
  ["theory", "Hard", "asyncio event loop selector mechanics", "How does `epoll`/`kqueue` allow asyncio to wait on 50,000 sockets with near-zero CPU?", "In simple terms: Instead of wasting CPU asking 50,000 sockets \"are you ready yet?\" in a loop, `asyncio` hands the whole list to the operating system (`epoll`/`kqueue`) and goes to sleep. The OS wakes Python up only when specific sockets actually have data! Technical detail: `asyncio` registers non-blocking socket FDs with the OS kernel readiness multiplexer (`epoll` on Linux, `kqueue` on macOS/BSD), letting the single event-loop thread sleep with near-zero CPU until the kernel returns ready FDs."],
  ["theory", "Hard", "CPython Tier-2 Copy-and-Patch JIT (Python 3.13)", "How does Python 3.13's experimental JIT differ from traditional tracing JITs?", "In simple terms: Traditional JIT compilers are huge and hard to maintain for every CPU type. Python 3.13's experimental copy-and-patch JIT pre-builds tiny machine-code templates at compile time and simply stitches them together and fills in the blanks at runtime. Technical detail: Python 3.13's Tier-2 JIT lowers hot bytecode traces to micro-ops (`uop`s) and concatenates pre-compiled LLVM native code stencils (copy-and-patch), patching runtime constants/addresses without shipping a full runtime compiler backend."],
  ["theory", "Hard", "Django `Migration` dependency graph & squashing", "How does Django determine migration execution order and what risks come with `squashmigrations`?", "In simple terms: Django builds a dependency graph from each migration's `dependencies` list so tables are always created in the right order. `squashmigrations` combines dozens of old migrations into one fast file, though custom `RunPython` functions can break if they aren't updated carefully. Technical detail: Migrations form a DAG via `dependencies = [...]`. `squashmigrations` merges files with `replaces = [...]` for backward compatibility; pitfalls include non-elidable `RunPython` hooks or references to models/fields renamed in later migrations."],
  ["theory", "Hard", "Cooperative cancellation theory in asyncio", "Why is asyncio cancellation cooperative rather than preemptive?", "In simple terms: Cancelling an `asyncio` task doesn't abruptly kill it in the middle of a line like pulling a plug—it politely raises `CancelledError` at the task's next `await`. That keeps data from getting half-corrupted, though an infinite `while True` loop with no `await` can't be cancelled. Technical detail: `task.cancel()` schedules `CancelledError` injection at the next `await` suspension point (cooperative cancellation), preventing inconsistent state from preemptive thread termination while leaving non-yielding CPU loops uncancellable."],
  ["theory", "Hard", "FastAPI streaming vs ASGI backpressure semantics", "How does Starlette `StreamingResponse` coordinate backpressure with Uvicorn?", "In simple terms: When streaming a huge file with `StreamingResponse`, FastAPI doesn't read the whole file into memory at once. It waits if the client's network connection is slow, only pulling the next chunk from your generator once the socket buffer has room. Technical detail: Starlette's `StreamingResponse` awaits `send({'type': 'http.response.body', 'body': chunk, 'more_body': True})`; Uvicorn applies backpressure by pausing `send()` whenever the OS socket write buffer exceeds its high-water mark."],
  ["theory", "Hard", "Frame evaluation API (PEP 523) & debuggers/profilers", "How do Python 3.12's `sys.monitoring` API (PEP 669) improve over `sys.settrace`?", "In simple terms: Old debuggers and coverage tools used `sys.settrace`, which ran a Python function on every single line and slowed programs down 10–30x. Python 3.12's `sys.monitoring` hooks only into the specific events you care about, making tools dramatically faster. Technical detail: `sys.monitoring` (PEP 669) replaces global `sys.settrace` callbacks with targeted, per-code-object bytecode event hooks that can be enabled/disabled dynamically, cutting debugger, profiler, and coverage overhead dramatically."],
  ["theory", "Hard", "Greenlets (gevent / SQLAlchemy async bridge)", "How does SQLAlchemy 2.0 let synchronous ORM internals run inside asyncio?", "In simple terms: SQLAlchemy's core ORM logic was originally written as synchronous Python code. Rather than duplicating the entire codebase for `async`, SQLAlchemy 2.0 uses `greenlet` to pause the sync ORM call stack whenever an `await` hits the async database driver. Technical detail: `greenlet_spawn` / `await_only` bridges `asyncio` coroutines with synchronous ORM internals via lightweight `greenlet` context switches, suspending and resuming the ORM stack cleanly across async driver I/O."],
  ["theory", "Hard", "PEP 673 `Self`, `ParamSpec`, and decorator typing", "How do you type a decorator without losing the wrapped function's parameter signature?", "In simple terms: If you type a decorator with `Callable[..., Any]`, your IDE forgets what arguments the wrapped function takes. Using `ParamSpec` (or PEP 695 `[**P, R]`) preserves the exact parameter names, types, and return type of the original function. Technical detail: `ParamSpec` captures a callable's full parameter specification (positional/keyword args and defaults) and pairs with `TypeVar` `R` (or `def wrap[**P, R](fn: Callable[P, R]) -> Callable[P, R]`) so mypy/pyright and IDEs retain exact signatures; `Self` (PEP 673) cleanly types fluent/classmethod return types."],
  ["theory", "Hard", "Dictionary key-sharing PEP 412", "How does CPython share dict memory across instances of the same class?", "In simple terms: When you create a million `User` objects that all have the same attribute names (`name`, `email`), Python doesn't repeat those key names in a million separate dictionaries. It stores the keys once on the class and gives each object a tiny array of just its values. Technical detail: PEP 412 key-sharing dictionaries store a single shared `dk_entries` key/hash table on the class when attributes are assigned consistently in `__init__`, while each instance holds only a compact values array, cutting per-instance RAM."],
  ["theory", "Hard", "Zero-downtime Python API contract evolution", "What rules keep FastAPI/Pydantic contracts backward compatible for mobile clients?", "In simple terms: Mobile apps update slowly, so you can't just rename or delete an API field without breaking older app versions. Always add new fields as optional with defaults, keep old fields working via aliases, and only remove them after old clients upgrade. Technical detail: Backward-compatible Pydantic/FastAPI evolution requires: adding new fields strictly as optional with defaults; never renaming, removing, or narrowing types/enums in place; supporting deprecated aliases; and retiring breaking changes via versioned `/v2` routes after monitoring client telemetry."],
];
