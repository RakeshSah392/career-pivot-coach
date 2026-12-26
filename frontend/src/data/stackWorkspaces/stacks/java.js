/**
 * java.js — Java / Spring Boot Interview Question Bank (518 unique questions)
 * Sections: common | pattern | predict_output | find_bug | fix_code | logical | theory
 */

export const STACK_QUESTIONS = [
  // ==================== COMMON (74) ====================
  ["common","Easy","JDK vs JRE vs JVM","Explain the relationship and differences between JDK, JRE, and JVM.","JVM executes bytecode and provides memory management and platform independence. JRE bundles the JVM plus standard runtime libraries needed to run Java apps. JDK includes the JRE plus development tools like javac, javadoc, jdb, and jarsigner (since Java 11, standalone JRE distributions were deprecated in favor of jlink custom runtimes)."],
  ["common","Easy","String vs StringBuilder vs StringBuffer","When should you choose String, StringBuilder, or StringBuffer?","String is immutable and ideal for constants, map keys, and thread-safe sharing. StringBuilder is mutable and unsynchronized, making it fastest for single-threaded loops and concatenation. StringBuffer is mutable and synchronized on its methods, adding locking overhead for legacy thread-safe use cases."],
  ["common","Easy","equals() vs == operator","What is the difference between == and equals() in Java?","== compares primitive values directly and compares object references (memory addresses) for reference types. equals() checks logical equality; Object.equals() defaults to == unless overridden by a class like String, Integer, or a custom domain entity."],
  ["common","Easy","hashCode() and equals() contract","State the contract between hashCode() and equals() and why breaking it breaks hash-based collections.","If a.equals(b) is true, a.hashCode() must equal b.hashCode(). Unequal objects may share a hash code (collision), though good distribution keeps lookups O(1). Breaking the contract causes HashMap/HashSet to look in the wrong bucket and fail to retrieve or deduplicate logically equal keys."],
  ["common","Easy","Method overloading vs overriding","Compare method overloading and method overriding in Java.","Overloading defines multiple methods in the same class with the same name but different parameter lists and is resolved at compile time (static polymorphism). Overriding redefines an inherited instance method in a subclass with the same signature (covariant return allowed) and is resolved at runtime via dynamic dispatch."],
  ["common","Easy","Abstract class vs Interface","How do abstract classes and interfaces differ in modern Java (Java 8+)?","A class can extend only one abstract class but implement multiple interfaces. Abstract classes can hold instance fields (mutable state) and constructors. Interfaces define contracts with public static final constants, abstract methods, default/static methods, and private helper methods (Java 9+), without instance state."],
  ["common","Easy","final, finally, and finalize()","Explain the roles of final, finally, and finalize().","final marks a variable constant (reference or primitive), prevents method overriding, or prevents class inheritance. finally is a try-block clause that executes after try/catch for cleanup (though try-with-resources is preferred). finalize() is a deprecated Object hook removed in newer JDKs because GC timing is unpredictable; use AutoCloseable or Cleaner instead."],
  ["common","Easy","Checked vs unchecked exceptions","What distinguishes checked exceptions from unchecked exceptions?","Checked exceptions (subclasses of Exception other than RuntimeException) must be declared with throws or caught at compile time, representing recoverable external conditions like IOException. Unchecked exceptions (RuntimeException and Error) are not enforced by the compiler and represent programming bugs or JVM failures."],
  ["common","Easy","ArrayList vs LinkedList","Compare ArrayList and LinkedList in performance and memory.","ArrayList uses a contiguous Object[] array giving O(1) random access, better CPU cache locality, and amortized O(1) append. LinkedList uses doubly-linked nodes giving O(1) insert/remove at known iterator positions but O(n) random indexing and higher per-element memory overhead; in practice ArrayList is almost always preferred."],
  ["common","Easy","HashMap vs Hashtable vs ConcurrentHashMap","Compare HashMap, Hashtable, and ConcurrentHashMap in terms of thread safety, null handling, and performance.","HashMap is unsynchronized and allows one null key and null values. Hashtable is legacy, synchronizes every method on the table lock, and forbids nulls. ConcurrentHashMap provides high-concurrency thread safety using CAS and per-bin synchronized blocks (Java 8+), forbids null keys/values, and supports lock-free reads."],
  ["common","Easy","HashSet vs TreeSet vs LinkedHashSet","When would you pick HashSet, LinkedHashSet, or TreeSet?","HashSet is backed by a HashMap with O(1) average operations and no ordering guarantees. LinkedHashSet preserves insertion order using a doubly-linked list across entries. TreeSet is backed by a TreeMap (Red-Black tree), keeping elements sorted in O(log n) time."],
  ["common","Easy","Comparable vs Comparator","What is the difference between Comparable and Comparator, and when should you implement each in Java?","Comparable<T> defines a class's natural ordering via compareTo(T o) inside the class itself (e.g., String, LocalDate). Comparator<T> defines external, custom, or multiple orderings via compare(T a, T b), enabling sorting without modifying the target class and easy chaining with comparing() and thenComparing()."],
  ["common","Easy","static keyword uses","Where can the static keyword be used in Java?","static applies to fields (shared per class), methods (invoked without an instance, no this reference), initializer blocks (executed once at class initialization), nested classes (do not hold an implicit reference to the outer instance), and static imports."],
  ["common","Easy","Java String pool","What is the String Constant Pool and where does it live?","The String pool stores unique interned String literals to save memory. Since Java 7 it resides on the main heap rather than PermGen, allowing unused interned strings to be garbage collected. Literals enter it automatically; new String(\"x\") creates a separate heap object unless intern() is called."],
  ["common","Easy","Autoboxing and unboxing","What are autoboxing and unboxing and what pitfalls exist?","Autoboxing converts primitives to wrapper objects (int -> Integer via Integer.valueOf), and unboxing converts wrappers back to primitives (intValue). Pitfalls include NullPointerException when unboxing null, hidden heap allocations inside tight loops, and == comparing wrapper identity instead of numeric value outside the [-128, 127] cache."],
  ["common","Easy","Pass-by-value in Java","Is Java pass-by-value or pass-by-reference for primitives and object references? Explain with an example.","Java is strictly pass-by-value. Primitives copy the value itself. Objects pass a copy of the reference value; you can mutate the object's fields through that reference, but reassigning the parameter inside the method never updates the caller's variable."],
  ["common","Easy","Access modifiers in Java","List Java's four access modifiers and their visibility scopes.","private is visible only within the declaring class. Package-private (no keyword) is visible within the same package. protected adds visibility to subclasses in other packages (via subclass reference). public is visible everywhere."],
  ["common","Easy","Shallow copy vs deep copy","Explain shallow copy versus deep copy in Java.","A shallow copy duplicates the outer object and copies references to nested mutable objects, so mutating a nested object affects both copies. A deep copy recursively duplicates nested mutable objects so the two graphs are fully independent; prefer copy constructors or static factory methods over Cloneable."],
  ["common","Easy","try-with-resources statement","How does the try-with-resources statement improve resource management and exception handling in Java?","Any resource implementing AutoCloseable declared in try(...) is automatically closed in reverse declaration order when the block exits, even if an exception is thrown. If both the try body and close() throw, the primary exception propagates and the close exception is attached via getSuppressed()."],
  ["common","Easy","Constructor chaining","How does constructor chaining work using this() and super()?","this(...) calls another constructor in the same class and super(...) invokes a superclass constructor. Either must be the very first statement in a constructor, preventing both from appearing together. If omitted, the compiler inserts an implicit super() call."],
  ["common","Easy","Java Records","What are Java records (Java 16+) and what do they generate?","A record is a concise immutable data carrier declaring a canonical constructor, private final fields, accessor methods named after components (x(), not getX()), equals(), hashCode(), and toString(). Records are implicitly final, cannot extend other classes, and can implement interfaces or add compact validation constructors."],
  ["common","Easy","Sealed classes and interfaces","What problem do sealed classes solve in Java 17+?","Sealed classes and interfaces restrict which classes or records can extend or implement them using a permits clause. Each permitted subtype must be final, sealed, or non-sealed. This models closed algebraic domains and allows exhaustive pattern matching in switch expressions without a default branch."],
  ["common","Easy","var local variable type inference","Where can var be used in Java 10+ and what are its limits?","var infers the static type of initialized local variables, enhanced for-loop variables, try-with-resources variables, and lambda parameters (Java 11+). It cannot be used for fields, method parameters, return types, uninitialized locals, or initialized solely to null; bytecode remains strongly typed."],
  ["common","Easy","Text blocks in Java","How do Java text blocks (Java 15+) handle indentation and formatting?","Delimited by triple double quotes \"\"\", text blocks preserve multi-line strings while automatically stripping incidental leading whitespace based on the leftmost non-blank line or closing delimiter. They support \\s to retain trailing spaces and trailing \\ to suppress a newline."],
  ["common","Easy","Default methods in interfaces","Why were default methods added to interfaces in Java 8?","Default methods allow adding new methods (like List.sort or Collection.stream) to existing interfaces without breaking legacy implementations. If a class inherits two conflicting default methods from two interfaces, it must override the method and can delegate explicitly via InterfaceName.super.method()."],
  ["common","Medium","Spring Bean lifecycle","Walk through the major phases of a Spring Bean's lifecycle.","Spring instantiates the bean, populates dependencies (DI), invokes Aware callbacks (BeanNameAware, ApplicationContextAware), runs BeanPostProcessor.postProcessBeforeInitialization, calls @PostConstruct / InitializingBean.afterPropertiesSet / custom init-method, runs postProcessAfterInitialization (where AOP proxies are created), serves the bean, and on shutdown invokes @PreDestroy / DisposableBean.destroy / custom destroy-method."],
  ["common","Medium","Spring Bean scopes","What bean scopes exist in Spring and which is the default?","Default is singleton (one instance per ApplicationContext, NOT per JVM). prototype creates a new instance on every request (Spring does not run destroy callbacks for prototypes). Web scopes include request, session, application (ServletContext), and websocket."],
  ["common","Medium","Constructor vs Setter vs Field injection","Why is constructor injection recommended over field injection in Spring?","Constructor injection enforces required dependencies, enables final immutable fields, prevents partially constructed beans, makes circular dependencies fail fast at startup, and lets unit tests instantiate the class with plain new and mocks without reflection or a Spring context."],
  ["common","Medium","@Component vs @Service vs @Repository vs @Controller","Explain the differences between Spring stereotype annotations.","All are specializations of @Component detected by component scanning. @Service denotes business logic semantically. @Repository marks persistence beans and enables Spring's PersistenceExceptionTranslationPostProcessor to convert vendor SQL/JPA exceptions into DataAccessException. @Controller handles web requests and view resolution (@RestController combines it with @ResponseBody)."],
  ["common","Medium","@SpringBootApplication annotation","What three Spring annotations does @SpringBootApplication compose, and what role does each one play?","It combines @SpringBootConfiguration (alias for @Configuration), @EnableAutoConfiguration (conditionally registers beans from META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports), and @ComponentScan (scans the current package and subpackages)."],
  ["common","Medium","Spring Boot Auto-Configuration","How does Spring Boot decide which beans to auto-configure?","Auto-configuration classes use @Conditional annotations such as @ConditionalOnClass, @ConditionalOnMissingBean, @ConditionalOnProperty, and @ConditionalOnWebApplication. If a required library is on the classpath and the user hasn't defined a custom bean, Spring Boot registers a sensible default."],
  ["common","Medium","ApplicationContext vs BeanFactory","Compare BeanFactory and ApplicationContext in Spring, highlighting the extra capabilities ApplicationContext provides.","BeanFactory is the basic IoC container providing lazy dependency injection. ApplicationContext extends BeanFactory and adds eager singleton initialization at startup, internationalization (MessageSource), event publishing (ApplicationEventPublisher), resource loading, environment profiles, and AOP/web integration."],
  ["common","Medium","@Qualifier vs @Primary","How do you resolve NoUniqueBeanDefinitionException when multiple beans share a type?","@Primary marks one bean as the default candidate when no qualifier is specified. @Qualifier(\"beanName\") explicitly selects a specific bean at the injection site and takes precedence over @Primary. Injecting a List<MyInterface> or Map<String, MyInterface> injects all matching beans."],
  ["common","Medium","Spring Boot Starters","What is a Spring Boot starter and why is it useful?","A starter is a curated Maven/Gradle descriptor (e.g., spring-boot-starter-web, spring-boot-starter-data-jpa) grouping compatible transitive dependencies managed by Spring Boot's BOM, eliminating version conflicts and boilerplate dependency setup."],
  ["common","Medium","Spring Profiles","How do Spring Profiles manage environment-specific configuration?","Profiles activate beans (@Profile(\"prod\")) or property files (application-prod.yml) conditionally based on spring.profiles.active. You can group profiles via spring.profiles.group and set external overrides via environment variables or command-line flags without rebuilding the JAR."],
  ["common","Medium","Java Streams lazy evaluation","Explain intermediate vs terminal operations in Java Streams.","Intermediate operations (map, filter, flatMap, peek, sorted) return a new Stream and are lazy—nothing runs until a terminal operation triggers the pipeline. Terminal operations (collect, toList, reduce, forEach, findFirst, count) trigger fused single-pass execution and consume the stream so it cannot be reused."],
  ["common","Medium","map() vs flatMap()","What is the difference between map() and flatMap() in Streams and Optional?","map() applies a 1-to-1 transformation (Stream<T> -> Stream<R>, or Optional<T> -> Optional<R>). flatMap() applies a 1-to-many or nested transformation and flattens one level (Stream<T> -> Stream<R> from T -> Stream<R>, or avoids Optional<Optional<R>>)."],
  ["common","Medium","Optional best practices","How should Optional<T> be used—and avoided—in Java APIs?","Use Optional as a return type to signal a possibly absent result and compose with map, flatMap, filter, and orElseGet (lazy). Avoid Optional for fields, method parameters, collections (return empty collections instead), serialization, and calling bare get() without checking."],
  ["common","Medium","orElse() vs orElseGet()","When is orElseGet() preferred over orElse() in Optional?","orElse(expr) eagerly evaluates expr even when the Optional is present, wasting work or triggering side effects. orElseGet(supplier) evaluates the Supplier lazily only when the Optional is empty. Use orElse() only for cheap constants or precomputed values."],
  ["common","Medium","Functional interfaces in java.util.function","Name the four core functional interfaces and their signatures.","Predicate<T>: T -> boolean (test). Function<T, R>: T -> R (apply). Consumer<T>: T -> void (accept). Supplier<T>: () -> T (get). Specialized primitive versions like IntPredicate and ToLongFunction avoid boxing overhead."],
  ["common","Medium","Method references","What are the four kinds of method references in Java?","Static method (Integer::parseInt), instance method of a particular object (System.out::println), instance method of an arbitrary object of a type (String::toLowerCase), and constructor reference (ArrayList::new)."],
  ["common","Medium","Runnable vs Callable","Compare Runnable and Callable in Java concurrency.","Runnable.run() returns void and cannot throw checked exceptions. Callable<V>.call() returns a value V and can throw checked exceptions; submitted to an ExecutorService, it returns a Future<V> holding the result or wrapped ExecutionException."],
  ["common","Medium","Future vs CompletableFuture","Why is CompletableFuture usually preferred over Future?","Future only supports blocking get(), cancel(), and isDone() with no chaining or composition. CompletableFuture implements CompletionStage, supporting non-blocking callbacks (thenApply, thenCompose, thenCombine), exception recovery (exceptionally, handle), and combining many async tasks (allOf, anyOf)."],
  ["common","Medium","synchronized vs ReentrantLock","When would you choose ReentrantLock over synchronized?","synchronized is concise, releases automatically on exception, and is JVM-optimized. ReentrantLock adds tryLock() with timeout, lockInterruptibly(), optional fairness policy, multiple Condition queues, and lock acquisition/release across separate scopes (must always unlock in finally)."],
  ["common","Medium","volatile keyword in Java","What guarantees does volatile provide—and what does it NOT provide?","volatile guarantees visibility (reads/writes go through main memory barriers) and prevents reordering across the volatile access (happens-before). It does NOT guarantee atomicity for compound actions like count++ (use AtomicInteger or locks for that)."],
  ["common","Medium","ThreadLocal use cases and leaks","What is ThreadLocal and why does it leak in thread pools?","ThreadLocal stores per-thread isolated state (e.g., request trace IDs, Spring SecurityContext). Because pooled worker threads outlive individual requests, forgetting to call remove() retains objects indefinitely in the thread's ThreadLocalMap and can leak data between unrelated requests."],
  ["common","Medium","CountDownLatch vs CyclicBarrier","Differentiate CountDownLatch and CyclicBarrier in Java concurrency, including reusability and typical use cases.","CountDownLatch is single-use: one or more threads await() until other threads call countDown() to reach zero. CyclicBarrier is reusable: N parties wait for each other at a common barrier point, optionally triggering a barrier action when all arrive, then reset for the next phase."],
  ["common","Medium","Semaphore in Java","How does java.util.concurrent.Semaphore work, and when would you use it in a backend service?","Semaphore manages a fixed number of permits. Threads call acquire() (blocking if zero permits remain) and release() in a finally block. It is ideal for bounding concurrent access to expensive resources like external API clients or connection pools."],
  ["common","Medium","ExecutorService shutdown vs shutdownNow","Compare shutdown() and shutdownNow() on an ExecutorService.","shutdown() stops accepting new tasks while letting already submitted and queued tasks finish. shutdownNow() attempts to interrupt active tasks and returns unstarted queued tasks. Standard graceful shutdown calls shutdown(), awaits termination, and falls back to shutdownNow()."],
  ["common","Medium","Virtual Threads (Java 21)","What are virtual threads and when do they shine?","Virtual threads (Project Loom) are lightweight JVM-managed threads multiplexed over a small ForkJoinPool of carrier platform threads. When a virtual thread blocks on I/O, it unmounts so the carrier serves others—ideal for high-throughput I/O-bound microservices, not CPU-bound computation."],
  ["common","Medium","Spring @Transactional basics","How does @Transactional work under the hood in Spring, and what are its default rollback rules?","Spring wraps the bean in a dynamic proxy (JDK or CGLIB) that opens/joins a transaction before the method executes, commits on normal return, and rolls back on unchecked (RuntimeException/Error) exceptions by default (configure rollbackFor for checked exceptions)."],
  ["common","Medium","Spring Transaction Propagation","Explain REQUIRED, REQUIRES_NEW, and NESTED propagation levels.","REQUIRED (default) joins an existing transaction or creates a new one. REQUIRES_NEW always suspends the current transaction and starts an independent one (commits/rolls back separately). NESTED creates a JDBC savepoint inside the current transaction allowing partial rollback."],
  ["common","Medium","JPA Entity Lifecycle states","Name the four JPA entity lifecycle states.","Transient (new object, not tracked, no DB row), Managed/Persistent (tracked inside Persistence Context, dirty-checked on flush), Detached (previously managed, Persistence Context closed or cleared), and Removed (scheduled for DELETE on flush/commit)."],
  ["common","Medium","Hibernate First-Level vs Second-Level Cache","Compare Hibernate’s first-level and second-level caches in terms of scope, lifecycle, and invalidation.","L1 cache is bound to the EntityManager/Session, enabled automatically, and deduplicates entities within one transaction. L2 cache spans multiple sessions at the SessionFactory level, is opt-in (e.g., Ehcache, Hazelcast, Redis), and requires careful invalidation for shared writes."],
  ["common","Medium","Lazy vs Eager fetching in JPA","What are the default fetch types in JPA and their tradeoffs?","@ManyToOne and @OneToOne default to EAGER; @OneToMany and @ManyToMany default to LAZY. EAGER often pulls excessive joins or triggers hidden extra selects; best practice is LAZY everywhere and explicitly fetching needed associations per query using JOIN FETCH or @EntityGraph."],
  ["common","Medium","Spring Data JPA @Query vs Derived Queries","When should you use derived query methods vs @Query (JPQL/native)?","Derived queries (findByEmailAndActiveTrue) are concise for simple 1–2 predicate lookups. @Query gives full control over complex joins, JOIN FETCH, projections, bulk @Modifying updates, and vendor-specific native SQL features like PostgreSQL JSONB or CTEs."],
  ["common","Medium","Exception handling in Spring REST APIs","How do @RestControllerAdvice and @ExceptionHandler standardize API errors?","@RestControllerAdvice applies cross-cutting exception handlers across controllers. Combined with @ExceptionHandler, it converts domain exceptions into structured HTTP responses (such as RFC 7807 ProblemDetail introduced in Spring Boot 3) without duplicating try/catch blocks."],
  ["common","Medium","Spring Security Filter Chain","Describe how an HTTP request passes through Spring Security.","Incoming requests hit DelegatingFilterProxy -> FilterChainProxy -> ordered SecurityFilterChain filters (CORS, CSRF, auth filters like BearerTokenAuthenticationFilter, ExceptionTranslationFilter, AuthorizationFilter). Verified Authentication is placed in SecurityContextHolder (ThreadLocal) for the request."],
  ["common","Medium","Spring Boot Actuator","What features does Spring Boot Actuator provide for production?","Actuator exposes operational endpoints such as /actuator/health (with Kubernetes liveness/readiness probes), /metrics (Micrometer -> Prometheus), /info, /env, /threaddump, and /loggers. Sensitive endpoints should be restricted or exposed only on an internal management port."],
  ["common","Medium","JUnit 5 @Mock vs @MockBean vs @MockitoBean","Compare @Mock, @InjectMocks, and Spring's @MockitoBean (@MockBean).","@Mock creates a plain Mockito mock for fast unit tests without Spring. @InjectMocks instantiates the class under test and injects mocks. @MockitoBean (Spring Boot 3.4+, replacing deprecated @MockBean) replaces a real bean inside the Spring ApplicationContext for slice/integration tests."],
  ["common","Medium","Spring Boot Test Slices","Why use @WebMvcTest or @DataJpaTest instead of @SpringBootTest?","Test slices load only the relevant Spring layer—@WebMvcTest loads controllers, filters, and MockMvc; @DataJpaTest configures JPA, embedded/Testcontainers DB, and rolls back each test—running in seconds instead of booting the entire application context."],
  ["common","Medium","Serializable and serialVersionUID","Why declare an explicit serialVersionUID on Serializable classes?","If omitted, Java computes a hash from class structure; adding a field or changing a method breaks deserialization of older payloads with InvalidClassException. Note that native Java serialization has known security risks—prefer JSON, Protobuf, or Avro for wire formats."],
  ["common","Medium","ArrayDeque vs Stack class","Why should you use ArrayDeque instead of java.util.Stack?","Stack extends synchronized Vector, adding unnecessary lock overhead and exposing random-access list methods that violate LIFO semantics. ArrayDeque is unsynchronized, resizable-array backed, faster for both stack and queue operations, and forbids null elements."],
  ["common","Medium","Immutable collections in Java","Compare List.of(), Collections.unmodifiableList(), and List.copyOf() in terms of mutability, nulls, and defensive copying.","Collections.unmodifiableList(list) is a live read-only view; mutating the backing list still mutates the view. List.of(...) creates a truly immutable list forbidding nulls. List.copyOf(coll) makes a defensive immutable copy (no copy if already an immutable list from List.of/copyOf)."],
  ["common","Medium","Java Module System (JPMS)","What problem did the Java Platform Module System (Java 9) introduce?","JPMS (module-info.java) enables strong encapsulation of internal packages, explicit module dependencies (requires/exports), reliable startup checks for missing dependencies, and smaller custom runtime images via jlink."],
  ["common","Hard","Memory visibility and happens-before","Name five key happens-before edges in the Java Memory Model.","Program order within a thread; monitor unlock before subsequent lock on the same monitor; volatile write before subsequent volatile read of the same variable; Thread.start() before actions in the started thread; all actions in a thread before another thread returns from join() on it."],
  ["common","Hard","WeakReference vs SoftReference vs PhantomReference","Compare Strong, Soft, Weak, and Phantom references in Java.","Strong references block GC. SoftReference is cleared only under memory pressure (legacy memory-sensitive caches). WeakReference is cleared at the next GC cycle once no strong references remain (WeakHashMap keys, ThreadLocal keys). PhantomReference never returns its referent via get() and is used with ReferenceQueue for safe post-mortem native cleanup."],
  ["common","Hard","ClassLoader delegation model","Explain Java’s parent-delegation ClassLoader model and why frameworks like servlet containers sometimes override it.","ClassLoaders delegate loadClass() upward first (App -> Platform -> Bootstrap) before attempting to load a class locally. This prevents user code from spoofing core classes like java.lang.String. Servlet containers and OSGi selectively invert delegation for per-app isolation."],
  ["common","Hard","Dynamic Proxy: JDK vs CGLIB","How does Spring choose between JDK dynamic proxies and CGLIB?","JDK dynamic proxy generates a class implementing the target's interfaces (java.lang.reflect.Proxy). CGLIB generates a runtime subclass overriding non-final methods. Spring Boot 2+/3+ defaults to proxyTargetClass=true (CGLIB) so beans can be injected by concrete class or interface."],
  ["common","Hard","G1GC vs ZGC vs Shenandoah","Compare G1GC, ZGC, and Shenandoah garbage collectors.","G1GC (default) splits the heap into regions with predictable pause-time goals (~10–200ms) balancing throughput and latency. ZGC (with generational mode in Java 21+) and Shenandoah perform concurrent relocation using colored pointers/load barriers for sub-millisecond pauses on huge heaps."],
  ["common","Hard","Spring Circular Dependency resolution","How does Spring resolve setter circular dependencies—and why do constructor cycles fail?","Spring exposes early singleton object references via a three-level cache (singletonObjects, earlySingletonObjects, singletonFactories) before property population completes. Constructor cycles cannot be resolved because neither object exists yet to pass into the other's constructor; Spring Boot 2.6+ also disallows circular references by default."],
  ["common","Hard","JpaRepository save() vs saveAndFlush()","What is the behavioral difference between save() and saveAndFlush()?","save() persists/merges the entity in the Persistence Context, deferring SQL INSERT/UPDATE until flush (transaction commit or auto-flush before a query). saveAndFlush() forces immediate SQL synchronization inside the current transaction—useful to catch constraint violations immediately or pass generated state to native SQL, though not committed yet."],
  ["common","Hard","BeanPostProcessor vs BeanFactoryPostProcessor","Distinguish BeanFactoryPostProcessor from BeanPostProcessor in the Spring container startup lifecycle.","BeanFactoryPostProcessor runs early on BeanDefinition metadata before beans are instantiated (e.g., PropertySourcesPlaceholderConfigurer resolving ${...}). BeanPostProcessor wraps every bean instance around its initialization phase to modify or proxy it (e.g., @Autowired processing, @Transactional proxies)."],
  ["common","Hard","Safe publication in Java","What does safe publication mean and how do you guarantee it?","Safe publication ensures another thread sees a fully constructed object's fields rather than default/partially initialized values. Achieve it via static initializer, final fields (properly constructed without leaking this), volatile field reference, AtomicReference, or guarded by a shared lock."],

  // ==================== PATTERN (74) ====================
  ["pattern","Easy","Builder pattern with fluent API","How do you cleanly construct an immutable Java object with many optional parameters?","Use a static nested Builder class with required args in the Builder constructor, fluent setter methods returning this, and a build() method that validates invariants before returning the immutable target object (or use Lombok @Builder / records with compact constructors)."],
  ["pattern","Easy","Static factory method pattern","When should you prefer static factory methods over public constructors in Java?","Static factories (e.g., LocalDate.of, List.of, Optional.ofNullable) give descriptive names, can return cached instances or subtypes, simplify generic type inference, and allow hiding concrete implementation classes."],
  ["pattern","Easy","Enum Singleton pattern","Why is a single-element enum considered the safest Singleton pattern in Java?","Joshua Bloch's enum Singleton guarantees thread-safe lazy initialization, protects against serialization creating a second instance, and blocks reflection attacks via Constructor.newInstance()."],
  ["pattern","Easy","Strategy pattern with Map dispatch","How do you replace a long if/else chain of algorithms in Spring Boot?","Define a PaymentStrategy interface with a type() method, implement each strategy as a @Component, inject List<PaymentStrategy> into the service constructor, and index them into an immutable Map<PaymentType, PaymentStrategy> for O(1) lookup (Open/Closed Principle)."],
  ["pattern","Easy","Template Method pattern","How does Spring use the Template Method pattern in JdbcTemplate and RestTemplate?","The base template controls the invariant workflow (open connection, prepare statement, execute, translate exceptions, close resources) while callers supply only the varying steps via callbacks like RowMapper or lambda extractors."],
  ["pattern","Easy","Defensive copying pattern","How do you keep a Java class truly immutable when it holds mutable fields like Date or List?","Copy mutable inputs in the constructor (List.copyOf(items) or new Date(d.getTime())) and return unmodifiable views or defensive copies from getters so callers cannot mutate internal state."],
  ["pattern","Easy","Optional chaining pattern","How do you safely traverse nested nullable objects without deeply nested if-checks?","Chain Optional.ofNullable(order).map(Order::getCustomer).map(Customer::getAddress).map(Address::getZip).orElse(\"UNKNOWN\"), keeping transformation declarative and null-safe."],
  ["pattern","Easy","Grouping with Collectors.groupingBy","How do you group a List<Employee> by department and count each group using Streams?","Use employees.stream().collect(Collectors.groupingBy(Employee::dept, Collectors.counting())) which produces Map<String, Long> in a single pass."],
  ["pattern","Easy","Multi-key sorting with Comparator chaining","How do you sort orders by status priority, then newest createdAt, with nulls last?","Chain Comparator.comparing(Order::status).thenComparing(Order::createdAt, Comparator.nullsLast(Comparator.reverseOrder())) and pass it to list.sort() or stream().sorted()."],
  ["pattern","Easy","Partitioning with Collectors.partitioningBy","When should you prefer partitioningBy() over groupingBy()?","Use partitioningBy(predicate) when splitting into exactly two boolean buckets (true/false); it always populates both true and false keys even if one bucket is empty, avoiding null-list checks."],
  ["pattern","Easy","Frequency map with Map.merge()","How do you count word frequencies in Java 8+ concisely?","Loop over words calling counts.merge(word, 1, Integer::sum). It eliminates verbose containsKey/get/put boilerplate and executes atomically on ConcurrentHashMap."],
  ["pattern","Easy","Grouping values with computeIfAbsent()","How do you build a Map<String, List<Order>> without null checks?","Call map.computeIfAbsent(customerId, k -> new ArrayList<>()).add(order). It creates the list lazily only when the key is absent and avoids allocating unused ArrayLists."],
  ["pattern","Easy","Early return guard clauses","How do guard clauses simplify Java service methods?","Validate preconditions (null checks, permissions, invalid state) at the top and return or throw immediately, keeping the happy path flat and reducing nested indentation."],
  ["pattern","Easy","Java record DTO pattern","How do you prevent leaking JPA entities from Spring controllers?","Map entities to dedicated Java record DTOs (e.g., UserResponse(Long id, String email)) at the service/controller boundary using MapStruct or static from() factories—preventing lazy-loading crashes, circular JSON, and mass-assignment vulnerabilities."],
  ["pattern","Easy","Try-with-resources custom AutoCloseable","How do you ensure custom locks or temp files always release cleanly?","Wrap the resource or scope in a class implementing AutoCloseable (override close() without throwing checked Exception if possible) and use try (var scope = acquire()) { ... }."],
  ["pattern","Easy","Custom checked/unchecked domain exception hierarchy","How should you structure domain exceptions in a Spring Boot app?","Create a base DomainException extending RuntimeException carrying an error code/HTTP mapping, with specific subclasses (OrderNotFoundException, InsufficientFundsException) handled uniformly in @RestControllerAdvice."],
  ["pattern","Easy","Immutable value object pattern","What characterizes a clean Java Value Object (e.g., Money)?","Make it immutable (final/record), validate invariants in the constructor (same currency, non-null BigDecimal), compare by value (equals/hashCode), and return new instances from arithmetic methods like add()."],
  ["pattern","Easy","Enum with polymorphic behavior","How can a Java enum replace switch statements over enum constants?","Declare an abstract method on the enum and override it in each constant body (e.g., Operation.ADD { apply(a, b) { return a + b; } }), forcing every new enum value to define its behavior at compile time."],
  ["pattern","Easy","Stream Collectors.toMap collision handling","How do you convert a List<User> into a Map<String, User> safely?","Always provide a merge function in Collectors.toMap(User::email, Function.identity(), (existing, replacement) -> existing) to prevent IllegalStateException on duplicate keys."],
  ["pattern","Easy","Collecting stream results into immutable List","How should you collect a Stream into an unmodifiable list in Java 16+?","Use stream.toList() (concise, unmodifiable, allows nulls) or Collectors.toUnmodifiableList() (forbids nulls). Note stream.toList() avoids mutating the returned list unexpectedly."],
  ["pattern","Medium","Chain of Responsibility in Spring","How do you build a validation/approval pipeline in Spring Boot?","Define a Handler interface with handle(Context) and inject an @Order-annotated List<Handler> into an orchestrator that iterates through them (or links next pointers), allowing new rules to be added without modifying existing handlers."],
  ["pattern","Medium","Decorator pattern in Java I/O and Spring","How does the Decorator pattern appear in Java standard libraries?","java.io wraps streams dynamically: new BufferedInputStream(new DataInputStream(new FileInputStream(f))). Each decorator implements InputStream, delegates to the wrapped instance, and layers buffering, decompression, or caching transparently."],
  ["pattern","Medium","Observer pattern with Spring ApplicationEvent","How do you decouple post-commit side effects inside a Spring Boot monolith?","Publish a record event via ApplicationEventPublisher.publishEvent(new OrderPlacedEvent(id)). Handle it with @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT) (optionally @Async) so emails/notifications fire only after the DB transaction commits."],
  ["pattern","Medium","Transactional Outbox pattern in Spring Boot","How do you reliably publish a Kafka event alongside a PostgreSQL write?","Inside a single @Transactional method, write both the business row and an outbox_events row to PostgreSQL. A separate relay (Debezium CDC or polling scheduler with SKIP LOCKED) publishes unsent rows to Kafka and marks them sent, guaranteeing at-least-once delivery without 2PC."],
  ["pattern","Medium","Saga Orchestration pattern in Spring","How do you handle distributed transactions across Order, Payment, and Inventory services?","Use a state-machine orchestrator persisting saga step state in a DB. Execute local transactions sequentially; on failure, invoke idempotent compensating transactions in reverse order (refund payment, release stock)."],
  ["pattern","Medium","Idempotency Key pattern in Spring REST","How do you make POST /payments idempotent against client retries?","Accept an Idempotency-Key header, store (key, requestHash, status, responseBody) with a UNIQUE constraint in PostgreSQL/Redis inside the transaction. Duplicate keys with matching hash replay the stored response; mismatched hashes return 409/422."],
  ["pattern","Medium","Optimistic Locking pattern with @Version","How do you prevent lost updates on concurrent entity edits in JPA?","Add a @Version Long version field to the entity. Hibernate includes WHERE version = ? on UPDATE; if 0 rows match, it throws OptimisticLockException (Spring ObjectOptimisticLockingFailureException). Return HTTP 409 or retry carefully."],
  ["pattern","Medium","Pessimistic Locking pattern in Spring Data JPA","When do you use @Lock(LockModeType.PESSIMISTIC_WRITE) in JPA?","When contention is high and retrying conflicts is too expensive (e.g., deducting finite inventory or balance). Hibernate emits SELECT ... FOR UPDATE, holding a row lock until transaction commit—always acquire locks in consistent primary-key order to prevent deadlocks."],
  ["pattern","Medium","Specification pattern for dynamic JPA queries","How do you implement multi-filter search APIs cleanly in Spring Data JPA?","Extend JpaSpecificationExecutor<T> and compose reusable Specification<T> predicates (hasStatus, createdAfter, minTotal) using Specification.where(...).and(...). Always avoid building JPQL strings via concatenation."],
  ["pattern","Medium","Projection pattern (DTO & Interface) in JPA","How do you avoid loading full entities for read-only list views?","Use Spring Data interface-based closed projections or JPQL constructor expressions ('SELECT new com.app.OrderSummary(o.id, o.total) FROM Order o') to fetch only needed columns and bypass Hibernate dirty-checking overhead."],
  ["pattern","Medium","EntityGraph pattern to eliminate N+1","How do you fetch associations selectively without global EAGER fetching?","Keep relations LAZY and annotate repository queries with @EntityGraph(attributePaths = {\"items\", \"customer\"}) or write explicit JOIN FETCH in JPQL for endpoints needing those child rows."],
  ["pattern","Medium","Batch Insert pattern with Hibernate","How do you insert 50,000 rows efficiently in Spring Data JPA?","Disable GenerationType.IDENTITY (use SEQUENCE with allocationSize=50), configure hibernate.jdbc.batch_size=50 and hibernate.order_inserts=true, and periodically call entityManager.flush() and clear() every batch so the L1 cache doesn't cause OutOfMemoryError."],
  ["pattern","Medium","Keyset (Cursor) Pagination pattern","How do you paginate millions of rows in Spring Boot without slow OFFSET?","Pass the last seen (createdAt, id) tuple and query WHERE (createdAt, id) < (:ts, :id) ORDER BY createdAt DESC, id DESC LIMIT :size with a matching composite index—keeping every page O(log n) instead of scanning skipped rows."],
  ["pattern","Medium","Circuit Breaker pattern with Resilience4j","How do you protect a Spring Boot service from a failing downstream API?","Annotate the client call with @CircuitBreaker(name = \"payments\", fallbackMethod = \"fallback\"). Once failure rate exceeds a threshold over a sliding window, the breaker opens and fails fast, transitioning to half-open periodically to probe recovery."],
  ["pattern","Medium","Retry with Exponential Backoff & Jitter","How do you configure safe retries in Spring Boot?","Combine Resilience4j @Retry with exponential backoff and random jitter ONLY on idempotent operations and transient exceptions (timeouts, 502/503/504)—never retry 4xx validation errors or non-idempotent charges without an idempotency key."],
  ["pattern","Medium","Bulkhead pattern for thread pool isolation","How do you keep one slow dependency from exhausting all Tomcat threads?","Use Resilience4j @Bulkhead (semaphore or dedicated thread-pool type) per downstream service so a spike in slow inventory calls caps its own concurrency and leaves threads free for healthy endpoints."],
  ["pattern","Medium","CompletableFuture fan-out / fan-in pattern","How do you fetch user profile, orders, and recommendations in parallel in Java?","Dispatch independent calls with CompletableFuture.supplyAsync(..., ioExecutor), combine with CompletableFuture.allOf(...).orTimeout(2, TimeUnit.SECONDS), and read results via join(). Always pass a bounded custom executor instead of ForkJoinPool.commonPool() for blocking I/O."],
  ["pattern","Medium","Producer-Consumer with BlockingQueue","How do you decouple bursty producers from slower consumers in Java?","Use a bounded ArrayBlockingQueue or LinkedBlockingQueue(capacity). Producers call put() (applying backpressure when full) and consumers call take(), eliminating manual wait/notify loops."],
  ["pattern","Medium","Producer-Consumer poison pill shutdown","How do you gracefully stop worker threads consuming from a BlockingQueue?","Enqueue one unique static POISON_PILL sentinel item per consumer thread after producers finish. When a consumer dequeues POISON_PILL, it exits its loop cleanly (do not swallow interrupts)."],
  ["pattern","Medium","Read-Write lock cache pattern","How do you optimize a read-heavy in-memory lookup map in Java?","Guard a HashMap with ReentrantReadWriteLock: readers acquire readLock() concurrently, writers acquire writeLock() exclusively. For even simpler high-throughput cases, swap an immutable Map via AtomicReference or use Caffeine."],
  ["pattern","Medium","Double-Checked Locking pattern","How do you correctly implement lazy thread-safe initialization with double-checked locking?","Mark the field volatile (prevents partially constructed reference publication), check null outside synchronized, lock on the monitor, check null again, and construct the instance. For class-level singletons, prefer the Initialization-on-Demand Holder idiom instead."],
  ["pattern","Medium","Initialization-on-Demand Holder idiom","How does the static holder idiom provide lazy lock-free singletons?","Place the singleton instance inside a private static nested class (Holder). The JVM loads and initializes Holder only on first access to getInstance(), guaranteeing thread safety via class initialization locks with zero runtime synchronization cost."],
  ["pattern","Medium","Bounded ThreadPoolExecutor pattern","How do you safely configure a ThreadPoolExecutor in Java?","Avoid Executors.newFixedThreadPool/newCachedThreadPool (unbounded queue or unbounded threads risk OOM). Construct ThreadPoolExecutor explicitly with corePoolSize, maxPoolSize, keepAliveTime, a bounded queue, named ThreadFactory, and an explicit RejectedExecutionHandler (e.g., CallerRunsPolicy)."],
  ["pattern","Medium","Worker Context Propagation (MDC) pattern","How do you preserve SLF4J MDC trace IDs across async threads in Spring?","Use a TaskDecorator on ThreadPoolTaskExecutor that captures MDC.getCopyOfContextMap() on the submitting thread, restores it inside the worker task before execution, and calls MDC.clear() in finally. For Java 21+, Micrometer Context Propagation automates this across virtual threads/Reactor."],
  ["pattern","Medium","Spring AOP Cross-Cutting Logging/Timing","How do you log execution time of @Service methods cleanly without polluting business code?","Define an @Aspect @Component with an @Around(\"@annotation(LogExecutionTime)\") advice wrapping ProceedingJoinPoint.proceed() in try/finally measuring System.nanoTime()."],
  ["pattern","Medium","ProblemDetail (RFC 7807) API error pattern","How do you return consistent, machine-readable REST errors in Spring Boot 3?","Extend ResponseEntityExceptionHandler in @RestControllerAdvice and return ProblemDetail.forStatusAndDetail(status, message) with custom properties (errorCode, traceId, fieldErrors). Enable spring.mvc.problemdetails.enabled=true."],
  ["pattern","Medium","Bean Validation Groups pattern","How do you enforce different validation rules on POST (create) vs PUT (update)?","Define marker interfaces CreateGroup and UpdateGroup, annotate DTO fields with groups = CreateGroup.class (e.g., @Null(groups = CreateGroup.class) on id), and trigger with @Validated(CreateGroup.class) on controller methods."],
  ["pattern","Medium","Custom Spring ConstraintValidator pattern","How do you validate a complex business rule declaratively on a request DTO?","Define a custom annotation annotated with @Constraint(validatedBy = MyValidator.class) and implement ConstraintValidator<MyAnnotation, T>. Since Spring instantiates validators through its container, you can inject helper services if needed."],
  ["pattern","Medium","Externalized typed config (@ConfigurationProperties)","Why prefer @ConfigurationProperties records over scattered @Value annotations?","@ConfigurationProperties binds hierarchical YAML sections into one immutable validated (@Validated) record/class with IDE metadata, JSR-303 startup validation, and easy grouping/reuse across beans."],
  ["pattern","Medium","Spring Security Stateless JWT filter pattern","How do you configure a stateless JWT API in Spring Security 6?","Disable sessions (SessionCreationPolicy.STATELESS), disable CSRF (if strictly Bearer-header based, never cookies), configure oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults())), and enforce route authorization with requestMatchers."],
  ["pattern","Medium","Spring Security Method-Level Authorization","How do you enforce object ownership checks beyond URL roles?","Enable @EnableMethodSecurity and use @PreAuthorize(\"#userId == authentication.name or hasRole('ADMIN')\") or delegate complex rules to a bean via @PreAuthorize(\"@authz.canEditOrder(#orderId, authentication)\")."],
  ["pattern","Medium","Adapter pattern for third-party APIs","How do you shield domain logic from an external SDK like Stripe?","Define a domain PaymentGateway interface using your own value objects (Money, PaymentResult). Implement StripePaymentGatewayAdapter translating between domain types and Stripe SDK exceptions/DTOs."],
  ["pattern","Medium","Facade pattern in Spring services","How do you simplify a controller that needs to orchestrate 5 domain services?","Introduce a cohesive CheckoutFacade service combining pricing, inventory reservation, payment, and notification behind one transactional/orchestrated entry point, keeping controllers thin."],
  ["pattern","Medium","Hexagonal (Ports & Adapters) package layout","How do you organize a Spring Boot service for framework independence?","Keep pure domain entities/use cases in the core with zero Spring/JPA annotations. Define inbound/outbound Port interfaces, and implement REST controllers, JPA repositories, and Kafka clients in outer Adapter packages."],
  ["pattern","Medium","Spring Cache-Aside pattern with @Cacheable","How do you implement cache-aside cleanly in Spring Boot?","Enable @EnableCaching with RedisCacheManager, annotate reads with @Cacheable(value=\"users\", key=\"#id\", unless=\"#result == null\"), updates with @CachePut, and deletes with @CacheEvict. Avoid calling @Cacheable methods via self-invocation (this)."],
  ["pattern","Medium","Feature Flag pattern with Spring","How do you safely roll out a new pricing engine in Spring Boot?","Inject a FeatureToggleService or Unleash/LaunchDarkly client (or conditional bean property) behind a clean facade, gating the new strategy dynamically without redeploying and keeping the fallback path tested."],
  ["pattern","Medium","Testcontainers integration test pattern","How do you run real PostgreSQL/Kafka tests in Spring Boot reliably?","Use @SpringBootTest with @Testcontainers and @Container static PostgreSQLContainer with Spring Boot 3.1+ @ServiceConnection—automatically wiring JDBC URL/credentials without manual DynamicPropertySource boilerplate."],
  ["pattern","Medium","Object Mother / Test Data Builder pattern","How do you keep JUnit 5 test setup readable as entities grow?","Create fluent builders or factory methods like anOrder().withStatus(PAID).withTotal(new BigDecimal(\"50.00\")).build() returning sensible defaults so each test highlights only the fields relevant to its assertion."],
  ["pattern","Medium","Structured logging correlation pattern","How do you trace a request across Spring MVC and RestClient/WebClient calls?","Use Micrometer Tracing + OpenTelemetry bridge; it automatically injects W3C traceparent headers on outbound HTTP calls and populates traceId/spanId into SLF4J MDC logs."],
  ["pattern","Medium","Graceful degradation with Optional fallback chains","How do you check cache -> DB -> remote API cleanly?","Compose fetchFromCache(id).or(() -> fetchFromDb(id)).or(() -> fetchFromRemote(id)) (Java 9+ Optional.or), ensuring each fallback runs lazily only if the previous tier returned empty."],
  ["pattern","Medium","Virtual Thread per-task pattern (Java 21)","How do you enable virtual threads cleanly in Spring Boot 3.2+?","Set spring.threads.virtual.enabled=true to serve Tomcat requests and @Async tasks on virtual threads. Avoid synchronized blocks wrapping blocking I/O (in JDK 21–23 pinning occurs; JDK 24 JEP 491 fixes this)—prefer ReentrantLock."],
  ["pattern","Medium","Stream Gatherers / sliding window pattern","How do you process streams in fixed batches or sliding windows in Java?","In Java 24+ (preview in 22/23), use stream.gather(Gatherers.windowFixed(100)) or windowSliding(3). On older JDKs, chunk lists via index slicing (IntStream.range) or a custom Collector/Spliterator."],
  ["pattern","Medium","Null Object pattern","How does the Null Object pattern eliminate repetitive null checks?","Return a safe no-op implementation of an interface (e.g., Discount.NONE returning BigDecimal.ZERO or MetricsRecorder.NOOP) instead of null so callers invoke methods unconditionally."],
  ["pattern","Medium","Copy-On-Write pattern for listener lists","How do you iterate event listeners safely while listeners register/unregister concurrently?","Store listeners in CopyOnWriteArrayList: reads/iterations are lock-free over an immutable snapshot array with zero ConcurrentModificationException, while rare writes copy the backing array."],
  ["pattern","Hard","StructuredTaskScope ShutdownOnFailure (Java 21+)","How does Structured Concurrency simplify parallel fan-out compared to CompletableFuture?","Inside try (var scope = new StructuredTaskScope.ShutdownOnFailure()), fork() subtasks; if any fails, sibling subtasks are cancelled automatically, join().throwIfFailed() surfaces the error, and no subtask can leak past the try block."],
  ["pattern","Hard","StampedLock optimistic read pattern","How does StampedLock achieve higher read throughput than ReentrantReadWriteLock?","Call long stamp = lock.tryOptimisticRead(), copy the needed fields into locals, then check lock.validate(stamp). If no writer intervened, return with zero atomic writes/contention; otherwise fall back to lock.readLock()."],
  ["pattern","Hard","Flyweight pattern in JVM classes","Where does the JDK use the Flyweight pattern internally?","Integer.valueOf(-128..127), Boolean.TRUE/FALSE, Character.valueOf(0..127), Enum constants, and the String Constant Pool reuse immutable shared instances to drastically cut heap allocation."],
  ["pattern","Hard","CQRS pattern in Spring Boot","How do you implement lightweight CQRS inside a Spring Boot service?","Separate Write/Command services (using rich JPA aggregates, invariants, and transactions) from Read/Query services (using JdbcClient, jOOQ, or native SQL projections directly into record DTOs)—avoiding ORM overhead on complex dashboards."],
  ["pattern","Hard","Two-Phase Lock-Free State Transition with AtomicReference","How do you update a composite immutable state object without locks?","Wrap fields in an immutable record State(int count, boolean closed) stored in AtomicReference<State>. Loop reading cur = ref.get(), computing next = ..., and retrying until ref.compareAndSet(cur, next) succeeds."],
  ["pattern","Hard","Rate Limiter (Token Bucket) in Spring","How do you implement distributed per-tenant rate limiting in Spring Cloud/Boot?","Execute an atomic Lua script on Redis (via Bucket4j or Spring Cloud Gateway RequestRateLimiter) updating tokens and lastRefillTimestamp in one round-trip, returning 429 Too Many Requests with Retry-After."],
  ["pattern","Hard","Multi-tenant Discriminator vs Schema-per-Tenant","Compare Hibernate multi-tenancy patterns in Spring Boot SaaS.","Discriminator (shared table + tenant_id + Postgres RLS) scales to tens of thousands of tenants cheaply. Schema-per-tenant isolates data cleanly with migrations per schema (moderate scale). Database-per-tenant maximizes isolation for enterprise compliance at higher operational cost."],
  ["pattern","Hard","Dynamic Bean Registration with ImportBeanDefinitionRegistrar","How do Spring frameworks register dynamic client proxies (like Feign or Repositories)?","Implement ImportBeanDefinitionRegistrar to scan packages/interfaces during configuration parsing and programmatically register BeanDefinition entries backed by a FactoryBean creating JDK/CGLIB proxies."],
  ["pattern","Hard","Phaser multi-phase barrier pattern","When is Phaser preferred over CyclicBarrier or CountDownLatch for coordinating multi-phase concurrent tasks?","Phaser supports dynamic registration/deregistration of parties at runtime, multiple phases with custom onAdvance() termination logic, and hierarchical trees of phasers to reduce contention across many threads."],
  ["pattern","Hard","Spring Reactive Backpressure with Project Reactor","How do you prevent OOM when consuming fast streams in Spring WebFlux?","Never collect unbounded Flux streams into memory. Apply backpressure operators like onBackpressureBuffer(max, DROP_OLDEST), limitRate(prefetch), flatMap(fn, concurrency), or reactive streaming directly to HTTP response/SSE."],

  // ==================== PREDICT_OUTPUT (74) ====================
  {
    section: "predict_output", difficulty: "Easy",
    title: "Integer cache boundary (127 vs 128)",
    prompt: "What does this Java snippet print when comparing autoboxed Integer values at the 127 vs 128 boundary?",
    code: "Integer a = 127, b = 127;\nInteger c = 128, d = 128;\nSystem.out.println((a == b) + \" \" + (c == d));",
    answer: "true false",
    explanation: "Integer.valueOf caches instances in [-128, 127], so a and b share the same object reference. 128 allocates two distinct Integer objects, so == is false."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "String pool literal vs new String()",
    prompt: "Predict the console output when comparing String pool literals with a String created via new String().",
    code: "String s1 = \"java\";\nString s2 = \"ja\" + \"va\";\nString s3 = new String(\"java\");\nSystem.out.println((s1 == s2) + \" \" + (s1 == s3) + \" \" + (s1 == s3.intern()));",
    answer: "true false true",
    explanation: "Constant folding interns \"ja\" + \"va\" at compile time to the same pool entry as s1. new String() allocates a separate heap object. intern() returns the pooled reference."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "String concatenation precedence",
    prompt: "What is printed by these two lines?",
    code: "System.out.println(1 + 2 + \"3\");\nSystem.out.println(\"1\" + 2 + 3);",
    answer: "33\n123",
    explanation: "+ evaluates left-to-right: 1 + 2 adds to 3 before concatenating \"3\". In the second line, \"1\" + 2 becomes \"12\", then \"12\" + 3 becomes \"123\"."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Pass-by-value object reassignment",
    prompt: "What does this Java code print after mutating and reassigning a StringBuilder parameter inside a method?",
    code: "static void change(StringBuilder sb) {\n  sb.append(\"!\");\n  sb = new StringBuilder(\"reset\");\n}\npublic static void main(String[] args) {\n  StringBuilder s = new StringBuilder(\"hi\");\n  change(s);\n  System.out.println(s);\n}",
    answer: "hi!",
    explanation: "The object mutation append(\"!\") is visible to the caller, but reassigning the local parameter reference sb does not affect the caller's variable s."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "try-catch-finally return override",
    prompt: "What value does test() return when both the try and finally blocks contain return statements?",
    code: "static int test() {\n  try {\n    return 1;\n  } catch (Exception e) {\n    return 2;\n  } finally {\n    return 3;\n  }\n}\nSystem.out.println(test());",
    answer: "3",
    explanation: "A return inside finally always overrides any pending return value (or exception) from try or catch—avoid returning from finally in real code."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "finally modifying primitive return",
    prompt: "What does compute() return when a finally block reassigns a primitive local variable after return?",
    code: "static int compute() {\n  int x = 10;\n  try {\n    return x;\n  } finally {\n    x = 20;\n  }\n}\nSystem.out.println(compute());",
    answer: "10",
    explanation: "The return value 10 is copied onto the return slot before finally executes. Reassigning local variable x to 20 does not alter the already-saved return value."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Pre-increment vs post-increment",
    prompt: "Predict the exact console output of combining pre-increment and post-increment on the same variable.",
    code: "int i = 5;\nint result = i++ + ++i;\nSystem.out.println(result + \" \" + i);",
    answer: "12 7",
    explanation: "i++ yields 5 (i becomes 6), then ++i increments i to 7 and yields 7. 5 + 7 = 12, and final i is 7."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Static field shared across instances",
    prompt: "What value gets printed after instantiating two Counter objects that increment a shared static field?",
    code: "class Counter {\n  static int count = 0;\n  Counter() { count++; }\n}\nnew Counter();\nnew Counter();\nSystem.out.println(Counter.count);",
    answer: "2",
    explanation: "count is static (class-level), so both constructor invocations increment the same shared variable."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "String immutability with concat",
    prompt: "What is printed to stdout after calling concat() on an immutable String without reassigning it?",
    code: "String s = \"hello\";\ns.concat(\" world\");\nSystem.out.println(s);",
    answer: "hello",
    explanation: "String is immutable. concat() returns a new String object that is discarded because its return value is not assigned."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Array.asList fixed-size backing",
    prompt: "What does this code print to stdout after modifying an element through a list returned by Arrays.asList()?",
    code: "String[] arr = {\"a\", \"b\", \"c\"};\nList<String> list = Arrays.asList(arr);\nlist.set(1, \"z\");\nSystem.out.println(arr[1]);",
    answer: "z",
    explanation: "Arrays.asList returns a fixed-size List view backed directly by arr. Mutating via set() modifies the underlying array (though add()/remove() throws UnsupportedOperationException)."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Switch expression arrow syntax",
    prompt: "What does this Java 14+ switch expression output?",
    code: "int day = 3;\nString label = switch (day) {\n  case 1, 2, 3 -> \"early\";\n  case 4, 5 -> \"late\";\n  default -> \"weekend\";\n};\nSystem.out.println(label);",
    answer: "early",
    explanation: "Arrow switch cases do not fall through and return a value directly."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Default boolean and int field values",
    prompt: "What is printed for uninitialized instance fields?",
    code: "class Box {\n  int n;\n  boolean flag;\n  String text;\n}\nBox b = new Box();\nSystem.out.println(b.n + \" \" + b.flag + \" \" + b.text);",
    answer: "0 false null",
    explanation: "JVM zero-initializes instance fields: numeric primitives to 0, boolean to false, and references to null."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Overload resolution with null",
    prompt: "Which overloaded method is selected and printed when passing a literal null argument in Java?",
    code: "static void f(Object o) { System.out.println(\"Object\"); }\nstatic void f(String s) { System.out.println(\"String\"); }\npublic static void main(String[] args) {\n  f(null);\n}",
    answer: "String",
    explanation: "Java picks the most specific applicable overload at compile time. String is a subtype of Object, so f(String) wins."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Static method hiding vs overriding",
    prompt: "What does this Java inheritance snippet print when invoking a hidden static method through a parent reference?",
    code: "class A { static void greet() { System.out.println(\"A\"); } }\nclass B extends A { static void greet() { System.out.println(\"B\"); } }\nA ref = new B();\nref.greet();",
    answer: "A",
    explanation: "Static methods are hidden, not overridden. Dispatch uses the compile-time reference type (A), not the runtime object type (B)."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Field hiding vs polymorphism",
    prompt: "What value gets printed when accessing an instance field declared in both Parent and Child through a Parent reference?",
    code: "class Parent { int x = 10; }\nclass Child extends Parent { int x = 20; }\nParent p = new Child();\nSystem.out.println(p.x);",
    answer: "10",
    explanation: "Fields are never polymorphic in Java; field access resolves statically using the declared reference type Parent."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Stream lazy execution with no terminal op",
    prompt: "What is printed to stdout when a Java Stream pipeline has intermediate operations without a terminal operation?",
    code: "List.of(1, 2, 3).stream()\n  .map(x -> {\n    System.out.println(\"map \" + x);\n    return x * 2;\n  });\nSystem.out.println(\"done\");",
    answer: "done",
    explanation: "Intermediate operations like map() are lazy. Without a terminal operation (like toList() or count()), the pipeline never executes."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Stream vertical element processing",
    prompt: "In what exact order are the filter and map log lines printed during Stream pipeline execution?",
    code: "List.of(1, 2).stream()\n  .filter(x -> { System.out.print(\"F\" + x + \" \"); return x > 0; })\n  .map(x -> { System.out.print(\"M\" + x + \" \"); return x * 10; })\n  .findFirst();",
    answer: "F1 M1 ",
    explanation: "Streams process elements vertically (depth-first) and short-circuit on findFirst(), so element 2 is never even touched."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Optional orElse eager evaluation",
    prompt: "What is printed to stdout when Optional.orElse() receives a method call while the Optional is present?",
    code: "static String fallback() {\n  System.out.println(\"fallback called\");\n  return \"default\";\n}\nString v = Optional.of(\"ok\").orElse(fallback());\nSystem.out.println(v);",
    answer: "fallback called\nok",
    explanation: "orElse() evaluates its argument eagerly before checking whether the Optional is present. Use orElseGet(Main::fallback) for lazy evaluation."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Optional orElseGet lazy evaluation",
    prompt: "What is printed to stdout when Optional.orElseGet() receives a method reference while the Optional is present?",
    code: "static String fallback() {\n  System.out.println(\"fallback called\");\n  return \"default\";\n}\nString v = Optional.of(\"ok\").orElseGet(() -> fallback());\nSystem.out.println(v);",
    answer: "ok",
    explanation: "Because the Optional holds \"ok\", the Supplier passed to orElseGet() is never invoked."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "HashSet duplicate element add()",
    prompt: "What boolean values does this snippet print when adding a duplicate String element to a HashSet?",
    code: "Set<String> set = new HashSet<>();\nboolean b1 = set.add(\"go\");\nboolean b2 = set.add(\"go\");\nSystem.out.println(b1 + \" \" + b2 + \" \" + set.size());",
    answer: "true false 1",
    explanation: "Set.add() returns true only if the element was not already present; inserting a duplicate returns false and leaves size unchanged."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Map.put return value",
    prompt: "What values are printed by consecutive Map.put() calls for the same key in a HashMap?",
    code: "Map<String, Integer> m = new HashMap<>();\nSystem.out.println(m.put(\"a\", 1));\nSystem.out.println(m.put(\"a\", 2));",
    answer: "null\n1",
    explanation: "Map.put() returns the previous value associated with the key, or null if there was no prior mapping."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "String equals vs StringBuilder equals",
    prompt: "Predict the boolean output when calling equals() on two distinct StringBuilder instances with identical text.",
    code: "StringBuilder a = new StringBuilder(\"hi\");\nStringBuilder b = new StringBuilder(\"hi\");\nSystem.out.println(a.equals(b));",
    answer: "false",
    explanation: "StringBuilder does NOT override Object.equals(), so equals() performs reference identity comparison (==)."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Division by zero: int vs double",
    prompt: "What happens at runtime when dividing floating-point literals 1.0 and 0.0 by 0.0 in Java?",
    code: "System.out.println(1.0 / 0.0);\nSystem.out.println(0.0 / 0.0);",
    answer: "Infinity\nNaN",
    explanation: "IEEE 754 floating-point division by zero produces Infinity or NaN instead of throwing ArithmeticException (which only integer division throws)."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Short-circuit logical &&",
    prompt: "What value of x is printed after evaluating a short-circuiting logical && expression whose left side is false?",
    code: "int x = 0;\nif (false && (++x > 0)) {\n  System.out.println(\"in\");\n}\nSystem.out.println(x);",
    answer: "0",
    explanation: "Because the left operand of && is false, Java short-circuits and never evaluates ++x > 0."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Bitwise & non-short-circuiting",
    prompt: "What value of x is printed after evaluating a non-short-circuiting boolean & expression whose left side is false?",
    code: "int x = 0;\nif (false & (++x > 0)) {\n  System.out.println(\"in\");\n}\nSystem.out.println(x);",
    answer: "1",
    explanation: "Single & on booleans always evaluates both operands, so ++x executes even though the condition evaluates to false."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "List.remove(int) vs remove(Object)",
    prompt: "What list contents are printed after calling remove(1) on a List<Integer> containing [10, 20, 30]?",
    code: "List<Integer> nums = new ArrayList<>(List.of(10, 20, 30));\nnums.remove(1);\nSystem.out.println(nums);",
    answer: "[10, 30]",
    explanation: "Passing primitive int 1 selects List.remove(int index), removing index 1 (value 20). To remove the value 1, call remove(Integer.valueOf(1))."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Java Record equality and toString",
    prompt: "What does this Java snippet print when checking equality and toString() on two identical record instances?",
    code: "record Point(int x, int y) {}\nPoint p1 = new Point(2, 3);\nPoint p2 = new Point(2, 3);\nSystem.out.println(p1.equals(p2) + \" \" + p1);",
    answer: "true Point[x=2, y=3]",
    explanation: "Records auto-generate value-based equals/hashCode and a canonical toString() format Type[field=val, ...]."
  },
  {
    section: "predict_output", difficulty: "Easy",
    title: "Switch fall-through without break",
    prompt: "What characters get printed when a classic switch statement omits break after the matching case label?",
    code: "int n = 1;\nswitch (n) {\n  case 1: System.out.print(\"A\");\n  case 2: System.out.print(\"B\"); break;\n  default: System.out.print(\"C\");\n}",
    answer: "AB",
    explanation: "Classic colon switch falls through from case 1 into case 2 until break is reached."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Class & instance initialization order",
    prompt: "In what exact order are characters printed across static blocks, instance initializers, and constructors?",
    code: "class Base {\n  static { System.out.print(\"A\"); }\n  { System.out.print(\"B\"); }\n  Base() { System.out.print(\"C\"); }\n}\nclass Sub extends Base {\n  static { System.out.print(\"D\"); }\n  { System.out.print(\"E\"); }\n  Sub() { System.out.print(\"F\"); }\n}\nnew Sub();",
    answer: "ADBCEF",
    explanation: "Static initializers run parent-first (A, D) once at class load; then instance initializer + constructor run for Base (B, C), then Sub (E, F)."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Constructor calling overridden method",
    prompt: "What does this snippet print when a superclass constructor invokes a method overridden by its subclass?",
    code: "class Parent {\n  Parent() { show(); }\n  void show() { System.out.println(\"Parent\"); }\n}\nclass Child extends Parent {\n  int x = 42;\n  void show() { System.out.println(\"Child \" + x); }\n}\nnew Child();",
    answer: "Child 0",
    explanation: "Dynamic dispatch invokes Child.show(), but Child's instance field initializer (x = 42) has NOT run yet while inside Parent's constructor—so x is still 0!"
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Static initializer order with field",
    prompt: "What values are printed when static fields and static initializer blocks execute in declaration order?",
    code: "class Init {\n  static int a = 5;\n  static { a += 3; }\n  static int b = a * 2;\n  static { System.out.println(a + \" \" + b); }\n}\nClass.forName(\"Init\");",
    answer: "8 16",
    explanation: "Static fields and static blocks execute strictly in textual source order: a=5, a=8, b=16, then print."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "String.split trailing empty strings",
    prompt: "What array lengths are printed by String.split(\",\") with default limit versus limit -1 on trailing commas?",
    code: "String[] p1 = \"a,b,,\".split(\",\");\nString[] p2 = \"a,b,,\".split(\",\", -1);\nSystem.out.println(p1.length + \" \" + p2.length);",
    answer: "2 4",
    explanation: "split(regex) with default limit 0 drops trailing empty strings. Passing limit -1 retains all trailing empties: [\"a\", \"b\", \"\", \"\"]."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "HashMap with broken hashCode()",
    prompt: "What is printed when looking up an equal key in a HashMap whose Key class breaks the hashCode() contract?",
    code: "class Key {\n  int id;\n  Key(int id) { this.id = id; }\n  public boolean equals(Object o) { return o instanceof Key k && k.id == id; }\n}\nMap<Key, String> m = new HashMap<>();\nm.put(new Key(1), \"val\");\nSystem.out.println(m.get(new Key(1)));",
    answer: "null",
    explanation: "Because hashCode() is not overridden, Object.hashCode() returns different hashes for the two distinct Key instances, so HashMap checks different buckets."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "HashMap mutating key after insert",
    prompt: "What does this snippet print when a mutable List key is modified after being inserted into a HashMap?",
    code: "List<String> key = new ArrayList<>(List.of(\"a\"));\nMap<List<String>, String> m = new HashMap<>();\nm.put(key, \"found\");\nkey.add(\"b\");\nSystem.out.println(m.get(key) + \" \" + m.size());",
    answer: "null 1",
    explanation: "Mutating the key changed its hashCode() after insertion. The entry sits in the old bucket, so lookup fails with null while size remains 1 (effectively leaked)."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Stream flatMap with Optional/List",
    prompt: "What list contents get printed after flattening nested lists (including an empty list) with Stream.flatMap()?",
    code: "List<List<Integer>> data = List.of(List.of(1, 2), List.of(), List.of(3));\nList<Integer> out = data.stream()\n  .flatMap(Collection::stream)\n  .toList();\nSystem.out.println(out);",
    answer: "[1, 2, 3]",
    explanation: "flatMap merges each inner list's stream into one flat stream, automatically omitting empty lists."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Stream Collectors.toMap merge",
    prompt: "What map contents does this snippet print when Collectors.toMap() merges duplicate string-length keys?",
    code: "Map<Integer, String> m = Stream.of(\"a\", \"bb\", \"cc\", \"d\")\n  .collect(Collectors.toMap(String::length, s -> s, (x, y) -> x + \",\" + y));\nSystem.out.println(m.get(2));",
    answer: "bb,cc",
    explanation: "Keys are string lengths. When \"bb\" and \"cc\" collide on key 2, the merge function concatenates them into \"bb,cc\"."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Stream peek() skipped by count() (Java 9+)",
    prompt: "What is printed on Java 9+ when a Stream pipeline calls peek() immediately before the count() terminal operation?",
    code: "long c = List.of(\"a\", \"b\", \"c\").stream()\n  .peek(System.out::print)\n  .count();\nSystem.out.println(\" count=\" + c);",
    answer: " count=3",
    explanation: "Since Java 9, count() optimizes out stateless intermediate stages (including peek!) when the spliterator already knows the exact size (SIZED)."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Collectors.groupingBy with downstream counting",
    prompt: "What map contents are printed when grouping strings by length with Collectors.counting() as the downstream collector?",
    code: "Map<Integer, Long> res = Stream.of(\"go\", \"to\", \"java\")\n  .collect(Collectors.groupingBy(String::length, Collectors.counting()));\nSystem.out.println(res.get(2) + \" \" + res.get(4));",
    answer: "2 1",
    explanation: "Two words have length 2 (\"go\", \"to\") and one word has length 4 (\"java\")."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Collectors.partitioningBy empty bucket",
    prompt: "What map contents are printed by Collectors.partitioningBy() when no stream elements match the predicate?",
    code: "Map<Boolean, List<Integer>> m = Stream.of(2, 4)\n  .collect(Collectors.partitioningBy(n -> n % 2 != 0));\nSystem.out.println(m.containsKey(true) + \" \" + m.get(true).size());",
    answer: "true 0",
    explanation: "partitioningBy always creates both true and false keys even when one partition has no matching elements."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "LinkedHashMap access-order eviction",
    prompt: "Which keys remain in this access-order LinkedHashMap after reading entries and exceeding the eviction threshold?",
    code: "Map<String, Integer> lru = new LinkedHashMap<>(4, 0.75f, true) {\n  protected boolean removeEldestEntry(Map.Entry<String, Integer> e) {\n    return size() > 2;\n  }\n};\nlru.put(\"a\", 1);\nlru.put(\"b\", 2);\nlru.get(\"a\");\nlru.put(\"c\", 3);\nSystem.out.println(lru.keySet());",
    answer: "[a, c]",
    explanation: "With accessOrder=true, lru.get(\"a\") promotes \"a\" to most-recently-used, so inserting \"c\" evicts \"b\"."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "TreeSet custom comparator equality",
    prompt: "What is the final printed size of a TreeSet whose custom Comparator compares strings only by length?",
    code: "Set<String> s = new TreeSet<>(Comparator.comparingInt(String::length));\ns.add(\"cat\");\ns.add(\"dog\");\ns.add(\"lion\");\nSystem.out.println(s.size());",
    answer: "2",
    explanation: "TreeSet defines equality via compare(a, b) == 0, NOT equals(). Because \"cat\" and \"dog\" both have length 3, \"dog\" is treated as a duplicate and rejected."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "PriorityQueue iteration vs poll order",
    prompt: "In what exact order do consecutive poll() calls return elements from this Java PriorityQueue?",
    code: "PriorityQueue<Integer> pq = new PriorityQueue<>();\npq.addAll(List.of(30, 10, 20));\nSystem.out.println(pq.poll() + \" \" + pq.poll() + \" \" + pq.poll());",
    answer: "10 20 30",
    explanation: "PriorityQueue is a min-heap by default, so repeated poll() calls yield elements in ascending natural order (though iterator()/toString() is NOT guaranteed sorted)."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Generic type erasure overload/cast",
    prompt: "What boolean is printed when comparing getClass() of ArrayList<String> and ArrayList<Integer> at runtime?",
    code: "List<String> strings = new ArrayList<>();\nList<Integer> ints = new ArrayList<>();\nSystem.out.println(strings.getClass() == ints.getClass());",
    answer: "true",
    explanation: "Due to generic type erasure, both parameterized types share the single runtime class java.util.ArrayList."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "try-with-resources close order",
    prompt: "In what exact order are close() messages printed when exiting a try-with-resources block with multiple resources?",
    code: "class Res implements AutoCloseable {\n  String name;\n  Res(String n) { name = n; }\n  public void close() { System.out.print(name); }\n}\ntry (var r1 = new Res(\"1\"); var r2 = new Res(\"2\")) {\n  System.out.print(\"B\");\n}",
    answer: "B21",
    explanation: "The try body runs first (B), then resources close automatically in reverse declaration order (2 then 1)."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Suppressed exception in try-with-resources",
    prompt: "What exception message and suppressed count are printed?",
    code: "try (AutoCloseable r = () -> { throw new IllegalStateException(\"close\"); }) {\n  throw new RuntimeException(\"body\");\n} catch (Exception e) {\n  System.out.println(e.getMessage() + \" \" + e.getSuppressed().length);\n}",
    answer: "body 1",
    explanation: "Unlike manual finally blocks, try-with-resources preserves the primary exception (\"body\") and attaches the close() exception as suppressed."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "CompletableFuture.thenApply vs exception",
    prompt: "What is printed when a CompletableFuture pipeline throws inside thenApply() and recovers with exceptionally()?",
    code: "String res = CompletableFuture.supplyAsync(() -> \"ok\")\n  .thenApply(s -> { throw new RuntimeException(\"boom\"); })\n  .exceptionally(ex -> \"recovered\")\n  .join();\nSystem.out.println(res);",
    answer: "recovered",
    explanation: "exceptionally() catches the upstream CompletionException cause and provides the fallback result \"recovered\"."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "BigDecimal equals vs compareTo",
    prompt: "Predict the console output when comparing BigDecimal(\"1.0\") and BigDecimal(\"1.00\") with equals() and compareTo().",
    code: "BigDecimal a = new BigDecimal(\"1.0\");\nBigDecimal b = new BigDecimal(\"1.00\");\nSystem.out.println(a.equals(b) + \" \" + (a.compareTo(b) == 0));",
    answer: "false true",
    explanation: "BigDecimal.equals() compares both numeric value AND scale (1 vs 2), whereas compareTo() compares numeric value only."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Map.computeIfAbsent returning null",
    prompt: "What is printed when Map.computeIfAbsent() executes a mapping lambda that returns null for a missing key?",
    code: "Map<String, String> m = new HashMap<>();\nm.computeIfAbsent(\"k\", k -> null);\nSystem.out.println(m.containsKey(\"k\") + \" \" + m.size());",
    answer: "false 0",
    explanation: "When the mapping function returns null, computeIfAbsent() records NO mapping in the map."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Map.merge removing a key on null",
    prompt: "What is printed when Map.merge() executes a remapping function that returns null for an existing key?",
    code: "Map<String, Integer> m = new HashMap<>();\nm.put(\"a\", 1);\nm.merge(\"a\", 5, (oldV, newV) -> null);\nSystem.out.println(m.containsKey(\"a\") + \" \" + m.size());",
    answer: "false 0",
    explanation: "If the remapping function in Map.merge() returns null, the existing key entry is removed from the map."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Stream reduce with wrong parallel identity",
    prompt: "What is printed in sequential vs intuition?",
    code: "int sum = List.of(1, 2, 3).stream().reduce(10, Integer::sum);\nint par = List.of(1, 2, 3).parallelStream().reduce(10, Integer::sum);\nSystem.out.println(sum + \" \" + (par > sum));",
    answer: "16 true",
    explanation: "The identity must satisfy identity + x == x (0 for sum). With 10, sequential adds 10 once (16), while parallel applies 10 to every split chunk, inflating the result (> 16)."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Regex replaceAll vs replace",
    prompt: "What strings get printed when calling replace(\".\", \"-\") versus replaceAll(\".\", \"-\") on an IP address?",
    code: "String ip = \"1.2.3.4\";\nSystem.out.println(ip.replace(\".\", \"-\"));\nSystem.out.println(ip.replaceAll(\".\", \"-\"));",
    answer: "1-2-3-4\n-------",
    explanation: "replace() treats arguments as literal characters; replaceAll() interprets the first argument as a regex where . matches every character."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "String.format locale-independent length",
    prompt: "What exact string is printed when formatting integer 7 with zero-padding specifier \"%04d\"?",
    code: "System.out.println(String.format(\"%04d\", 7));",
    answer: "0007",
    explanation: "%04d zero-pads an integer to a minimum width of 4 characters."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "List.copyOf mutating original list",
    prompt: "What is printed when mutating the source list after creating both List.copyOf() and Collections.unmodifiableList()?",
    code: "List<String> src = new ArrayList<>(List.of(\"x\"));\nList<String> copy = List.copyOf(src);\nList<String> view = Collections.unmodifiableList(src);\nsrc.add(\"y\");\nSystem.out.println(copy.size() + \" \" + view.size());",
    answer: "1 2",
    explanation: "List.copyOf creates an independent immutable snapshot. Collections.unmodifiableList wraps src as a live view, so additions to src remain visible."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Default method conflict resolution",
    prompt: "What string does class C print when resolving inherited default methods from interface hierarchy A -> B?",
    code: "interface A { default String hi() { return \"A\"; } }\ninterface B extends A { default String hi() { return \"B\"; } }\nclass C implements A, B {}\nSystem.out.println(new C().hi());",
    answer: "B",
    explanation: "Because B extends A, B's default method is more specific and wins automatically without requiring C to override it."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Varargs overload vs fixed arg",
    prompt: "Which overloaded method runs and what gets printed when calling f(1, 2) with fixed-arg and varargs overloads?",
    code: "static void f(int a, int b) { System.out.println(\"fixed\"); }\nstatic void f(int... a) { System.out.println(\"varargs\"); }\npublic static void main(String[] args) { f(1, 2); }",
    answer: "fixed",
    explanation: "Overload resolution prefers exact fixed-arity matches over boxing or varargs."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "ReentrantLock hold count",
    prompt: "What hold counts are printed as a thread acquires and releases a ReentrantLock multiple times?",
    code: "ReentrantLock lock = new ReentrantLock();\nlock.lock();\nlock.lock();\nSystem.out.print(lock.getHoldCount() + \" \");\nlock.unlock();\nSystem.out.println(lock.isHeldByCurrentThread());",
    answer: "2 true",
    explanation: "ReentrantLock allows the same thread to re-acquire it; each lock() must be paired with an unlock() before the lock is fully released."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "LocalDate immutability",
    prompt: "What day-of-month value is printed after calling plusDays(5) on an immutable LocalDate without reassigning it?",
    code: "LocalDate d = LocalDate.of(2026, 1, 10);\nd.plusDays(5);\nSystem.out.println(d.getDayOfMonth());",
    answer: "10",
    explanation: "All java.time classes (LocalDate, Instant, Duration) are immutable; plusDays(5) returns a new instance that must be assigned."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Deque push vs add order",
    prompt: "What values are printed by pollFirst() and pollLast() after mixing push() and add() on an ArrayDeque?",
    code: "Deque<Integer> d = new ArrayDeque<>();\nd.push(1);\nd.push(2);\nd.add(3);\nSystem.out.println(d.pollFirst() + \" \" + d.pollLast());",
    answer: "2 3",
    explanation: "push() inserts at the head (LIFO stack), yielding [2, 1]. add() appends at the tail (FIFO queue), yielding [2, 1, 3]."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Pattern matching for instanceof scope",
    prompt: "What is printed when using pattern matching for instanceof combined with a short-circuiting && length guard?",
    code: "Object obj = \"spring\";\nif (obj instanceof String s && s.length() > 3) {\n  System.out.println(s.toUpperCase());\n}",
    answer: "SPRING",
    explanation: "Flow-sensitive pattern variable s is guaranteed bound on the right side of && and inside the if block."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Spring @Transactional self-invocation",
    prompt: "When caller invokes service.outer(), does inner() run in REQUIRES_NEW?",
    code: "@Service\nclass OrderService {\n  public void outer() {\n    this.inner();\n  }\n  @Transactional(propagation = Propagation.REQUIRES_NEW)\n  public void inner() {\n    System.out.println(TransactionSynchronizationManager.isActualTransactionActive());\n  }\n}",
    answer: "false",
    explanation: "Calling this.inner() directly bypasses the Spring AOP proxy, so @Transactional(REQUIRES_NEW) is completely ignored and no transaction starts."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Spring @Transactional checked exception default",
    prompt: "Is the DB insert rolled back when service.create() runs?",
    code: "@Transactional\npublic void create() throws IOException {\n  repo.save(new Item(\"book\"));\n  throw new IOException(\"disk full\");\n}",
    answer: "No — the transaction commits!",
    explanation: "By default Spring rolls back ONLY on unchecked exceptions (RuntimeException and Error). Checked exceptions like IOException commit unless rollbackFor = IOException.class is specified."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Spring singleton bean shared state",
    prompt: "What happens if two HTTP requests hit this controller concurrently?",
    code: "@RestController\nclass CalcController {\n  private int count = 0;\n  @GetMapping(\"/hit\")\n  int hit() { return ++count; }\n}",
    answer: "Race condition (lost updates / duplicate return values)",
    explanation: "Spring controllers are singletons shared across Tomcat worker threads. ++count is a non-atomic read-modify-write; use AtomicInteger or avoid mutable instance state."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Record compact constructor normalization",
    prompt: "What does this snippet print after instantiating a Java record with a normalizing compact constructor?",
    code: "record Email(String value) {\n  Email { value = value.trim().toLowerCase(); }\n}\nSystem.out.println(new Email(\"  A@B.COM \").value());",
    answer: "a@b.com",
    explanation: "Compact constructors execute normalization/validation before the compiler automatically assigns the modified parameter values to the final fields."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Thread.run() vs Thread.start()",
    prompt: "What thread name is printed when invoking Thread.run() directly instead of calling Thread.start()?",
    code: "Thread t = new Thread(() -> System.out.println(Thread.currentThread().getName()));\nt.run();",
    answer: "main",
    explanation: "Calling run() directly executes the Runnable synchronously on the caller's thread (main). Only start() spawns a new OS/virtual thread."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "HashMap compute on existing vs missing",
    prompt: "What map values are printed after calling HashMap.compute() on both an existing key and a missing key?",
    code: "Map<String, Integer> m = new HashMap<>(Map.of(\"x\", 2));\nm.compute(\"x\", (k, v) -> v == null ? 1 : v * 10);\nm.compute(\"y\", (k, v) -> v == null ? 1 : v * 10);\nSystem.out.println(m.get(\"x\") + \" \" + m.get(\"y\"));",
    answer: "20 1",
    explanation: "compute() always invokes the remapping lambda: for \"x\", v is 2 (-> 20); for \"y\", v is null (-> 1)."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Arrays.equals vs Arrays.deepEquals",
    prompt: "What booleans are printed when comparing two 2D int arrays with Arrays.equals() versus Arrays.deepEquals()?",
    code: "int[][] a = {{1, 2}};\nint[][] b = {{1, 2}};\nSystem.out.println(Arrays.equals(a, b) + \" \" + Arrays.deepEquals(a, b));",
    answer: "false true",
    explanation: "Arrays.equals compares outer array elements using == for inner int[] references (different objects). deepEquals compares nested array contents recursively."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Stream.of on primitive int array",
    prompt: "What counts are printed when wrapping a primitive int[] array in Stream.of() versus Arrays.stream()?",
    code: "int[] nums = {1, 2, 3};\nSystem.out.println(Stream.of(nums).count() + \" \" + Arrays.stream(nums).count());",
    answer: "1 3",
    explanation: "Stream.of(nums) treats the entire int[] as a single element Stream<int[]>. Arrays.stream(nums) returns an IntStream of the 3 primitives."
  },
  {
    section: "predict_output", difficulty: "Medium",
    title: "Enum comparison and ordinal",
    prompt: "What is printed when reading an enum constant’s ordinal() and comparing it against Enum.valueOf() with ==?",
    code: "enum Color { RED, GREEN, BLUE }\nSystem.out.println(Color.RED.ordinal() + \" \" + (Color.GREEN == Color.valueOf(\"GREEN\")));",
    answer: "0 true",
    explanation: "Enum constants are singletons within a classloader (safe for ==) and ordinals are 0-based."
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "Ternary operator autoboxing NPE",
    prompt: "What happens at runtime when evaluating nested ternary expressions involving primitive int and null Integer?",
    code: "boolean flag = false;\nInteger n = null;\nInteger result = flag ? Integer.valueOf(1) : (flag ? 2 : n);\nSystem.out.println(result);",
    answer: "Throws NullPointerException",
    explanation: "In the inner ternary (flag ? 2 : n), mixing primitive int (2) and wrapper Integer (n) forces Java to unbox n to int, throwing NullPointerException when n is null!"
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "ForkJoinPool / parallel stream exception wrapping",
    prompt: "What exception type is caught and printed when calling get() on a failed CompletableFuture?",
    code: "try {\n  Integer x = CompletableFuture.<Integer>supplyAsync(() -> {\n    throw new IllegalArgumentException(\"bad\");\n  }).get();\n} catch (Exception e) {\n  System.out.println(e.getClass().getSimpleName() + \" -> \" + e.getCause().getClass().getSimpleName());\n}",
    answer: "ExecutionException -> IllegalArgumentException",
    explanation: "get() wraps async exceptions in checked ExecutionException, whereas join() wraps them in unchecked CompletionException."
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "JPA L1 cache identity within transaction",
    prompt: "Inside one @Transactional method, what is printed?",
    code: "User u1 = userRepo.findById(1L).orElseThrow();\nUser u2 = userRepo.findById(1L).orElseThrow();\nSystem.out.println((u1 == u2) + \" \" + (u1.getName().equals(u2.getName())));",
    answer: "true true",
    explanation: "Hibernate's first-level cache (Persistence Context) guarantees object identity: fetching the same PK twice in one session returns the exact same Java reference without a second SQL query."
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "String intern() difference Java 7+",
    prompt: "What booleans are printed on Java 17 when comparing intern() references for \"java\" versus a new string?",
    code: "String s1 = new StringBuilder(\"ja\").append(\"va\").toString();\nString s2 = new StringBuilder(\"sp\").append(\"ringboot\").toString();\nSystem.out.println((s1.intern() == s1) + \" \" + (s2.intern() == s2));",
    answer: "false true",
    explanation: "\"java\" is already pre-loaded into the String pool during JVM startup so intern() returns the existing pooled ref (false). \"springboot\" is not yet in the pool, so since Java 7 intern() stores the heap ref itself in the pool (true)."
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "Generic wildcard covariance trap",
    prompt: "Does this Java snippet using a wildcard List<? extends Number> reference compile? Explain why or why not.",
    code: "List<Integer> ints = new ArrayList<>(List.of(1, 2));\nList<? extends Number> nums = ints;\nnums.add(3);",
    answer: "Compile-time error",
    explanation: "PECS (Producer Extends, Consumer Super): you can safely read Number from List<? extends Number>, but you cannot add elements (except null) because the actual runtime list could be List<Double>."
  },
  {
    section: "predict_output", difficulty: "Hard",
    title: "ConcurrentHashMap size() vs mappingCount()",
    prompt: "What does computeIfAbsent deadlock risk look like?",
    code: "ConcurrentHashMap<String, Integer> m = new ConcurrentHashMap<>();\nm.computeIfAbsent(\"a\", k -> {\n  return m.computeIfAbsent(\"b\", k2 -> 1);\n});",
    answer: "Possible deadlock / IllegalStateException (recursive update)",
    explanation: "Java 8+ detects recursive updates on the same bin with IllegalStateException and can deadlock if key \"b\" maps to a different bin locked by another thread performing the reverse update."
  },

  // ==================== FIND_BUG (74) ====================
  {
    section: "find_bug", difficulty: "Easy",
    title: "String comparison using == operator",
    prompt: "Find the bug in this login check.",
    code: "boolean isAdmin(String role) {\n  return role == \"ADMIN\";\n}",
    fixCode: "boolean isAdmin(String role) {\n  return \"ADMIN\".equals(role);\n}",
    answer: "In simple terms: Using `==` checks if two variables point to the exact same object in memory, not whether they contain the same letters. A string coming from user input or a database can have the same text as `\"ADMIN\"` and still fail `==`. Technical detail: `==` performs reference identity comparison on objects, whereas `.equals()` compares character sequences. Strings built dynamically at runtime are not automatically interned in the String pool, so `role == \"ADMIN\"` returns `false`. Production best practice: use `\"ADMIN\".equals(role)` (which is also null-safe) or `Objects.equals(role, \"ADMIN\")`.",
    explanation: "Use \"ADMIN\".equals(role) which is both value-based and null-safe."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "ConcurrentModificationException in for-each loop",
    prompt: "Why does removing elements inside this enhanced for-each loop fail at runtime, and how do you fix it?",
    code: "void removeExpired(List<String> items) {\n  for (String item : items) {\n    if (item.startsWith(\"old_\")) {\n      items.remove(item);\n    }\n  }\n}",
    fixCode: "void removeExpired(List<String> items) {\n  items.removeIf(item -> item != null && item.startsWith(\"old_\"));\n}",
    answer: "In simple terms: You cannot remove items directly from a list while looping over it with a `for-each` loop because the list's size changes mid-walk. Java detects this surprise change and immediately crashes to prevent skipped or corrupted items. Technical detail: Enhanced `for (String item : items)` uses an `Iterator` that checks an internal `modCount` against `expectedModCount` on every step; calling `items.remove()` increments `modCount` without updating the iterator, throwing `ConcurrentModificationException`. Production best practice: use `items.removeIf(item -> item.startsWith(\"old_\"))` or call `iterator.remove()` explicitly.",
    explanation: "Use items.removeIf(s -> s.startsWith(\"old_\")) or an explicit Iterator.remove()."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Calling null.equals() throws NPE",
    prompt: "Spot the NullPointerException risk in this status check method and show the null-safe alternative.",
    code: "boolean isActive(String status) {\n  return status.equals(\"ACTIVE\");\n}",
    fixCode: "boolean isActive(String status) {\n  return \"ACTIVE\".equals(status);\n}",
    answer: "In simple terms: If `status` is `null` (empty/missing), calling `status.equals(...)` tries to run a method on nothing, which crashes the program. Putting the known text literal first avoids this crash completely. Technical detail: Invoking an instance method on a `null` reference throws `NullPointerException` at runtime. Since `\"ACTIVE\"` is a non-null string literal, `\"ACTIVE\".equals(status)` safely returns `false` when `status` is `null`. Production best practice: prefer constant-first `.equals()` or `Objects.equals(status, \"ACTIVE\")`.",
    explanation: "Put the non-null constant first: \"ACTIVE\".equals(status), or use Objects.equals(status, \"ACTIVE\")."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Integer == comparison outside cache range",
    prompt: "Find the subtle bug when user IDs exceed 127.",
    code: "boolean sameUser(Integer id1, Integer id2) {\n  return id1 == id2;\n}",
    fixCode: "boolean sameUser(Integer id1, Integer id2) {\n  return Objects.equals(id1, id2);\n}",
    answer: "In simple terms: Small `Integer` numbers from -128 to 127 work with `==` because Java reuses them, which tricks tests into passing. Once user IDs reach 128 or higher, `==` compares two separate wrapper objects and returns `false` even when the numbers match. Technical detail: `Integer.valueOf()` caches instances in the `[-128, 127]` range per JLS, so autoboxed values in that range share the same object reference; outside it, new `Integer` objects are allocated and `==` checks reference identity instead of numeric value. Production best practice: use `Objects.equals(id1, id2)` or unbox to `long`/`int` primitives.",
    explanation: "Use Objects.equals(id1, id2)."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Forgetting to close InputStream on exception",
    prompt: "What resource leak exists in this file-reading helper if an IOException occurs, and how should it be fixed?",
    code: "String readFirstLine(File file) throws IOException {\n  BufferedReader br = new BufferedReader(new FileReader(file));\n  String line = br.readLine();\n  br.close();\n  return line;\n}",
    fixCode: "String readFirstLine(File file) throws IOException {\n  try (BufferedReader br = Files.newBufferedReader(file.toPath())) {\n    return br.readLine();\n  }\n}",
    answer: "In simple terms: If reading the file throws an error, the program jumps out of the method before `br.close()` ever runs. That leaves the file open in the operating system until the app runs out of file handles. Technical detail: Without a `finally` block or `try-with-resources`, an `IOException` from `br.readLine()` bypasses `br.close()`, leaking the underlying OS file descriptor and potentially causing `Too many open files` failures under load. Production best practice: always declare `AutoCloseable` streams inside `try (BufferedReader br = ...)` so the JVM closes them automatically.",
    explanation: "Wrap BufferedReader in try-with-resources: try (var br = Files.newBufferedReader(file.toPath())) { ... }."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "BigDecimal constructed from double",
    prompt: "Why does this price calculation produce rounding artifacts?",
    code: "BigDecimal price = new BigDecimal(0.1);\nBigDecimal total = price.multiply(new BigDecimal(3));\nSystem.out.println(total);",
    fixCode: "BigDecimal price = new BigDecimal(\"0.1\");\nBigDecimal total = price.multiply(BigDecimal.valueOf(3));\nSystem.out.println(total); // 0.3",
    answer: "In simple terms: Normal decimal numbers like `0.1` cannot be stored exactly in computer binary, just like `1/3` cannot be written exactly in base 10. Passing `0.1` as a `double` hands `BigDecimal` that tiny hidden rounding error. Technical detail: `new BigDecimal(double)` preserves the exact IEEE 754 binary64 approximation (`0.100000000000000005551115...`), propagating precision drift into financial math. Production best practice: construct `BigDecimal` from a `String` (`new BigDecimal(\"0.1\")`) or use `BigDecimal.valueOf(0.1)` which converts via `Double.toString()`.",
    explanation: "Always construct from String (new BigDecimal(\"0.1\")) or BigDecimal.valueOf(0.1)."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "String concatenation inside large loop",
    prompt: "Find the performance bug when concatenating CSV rows inside a loop and explain its time complexity.",
    code: "String buildCsv(List<String> rows) {\n  String out = \"\";\n  for (String r : rows) {\n    out += r + \"\\n\";\n  }\n  return out;\n}",
    fixCode: "String buildCsv(List<String> rows) {\n  StringBuilder out = new StringBuilder();\n  for (String r : rows) {\n    out.append(r).append('\\n');\n  }\n  return out.toString();\n}",
    answer: "In simple terms: Strings in Java cannot be changed once created, so `+=` inside a loop builds a brand-new, longer copy of the whole string every single time. On a large list, this wastes huge amounts of memory and CPU time. Technical detail: Repeated `String` concatenation in a loop copies all previously accumulated characters on each iteration, degrading to O(n^2) time and creating heavy short-lived garbage for the GC. Production best practice: use `StringBuilder` (or `String.join(\"\\n\", rows)`) for O(n) linear-time assembly.",
    explanation: "Use StringBuilder or String.join(\"\\n\", rows)."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "equals() overridden without hashCode()",
    prompt: "Find the bug in this entity key class.",
    code: "class TenantKey {\n  private final String code;\n  TenantKey(String code) { this.code = code; }\n  @Override\n  public boolean equals(Object o) {\n    return o instanceof TenantKey t && Objects.equals(code, t.code);\n  }\n}",
    fixCode: "class TenantKey {\n  private final String code;\n  TenantKey(String code) { this.code = code; }\n\n  @Override\n  public boolean equals(Object o) {\n    return o instanceof TenantKey t && Objects.equals(code, t.code);\n  }\n\n  @Override\n  public int hashCode() {\n    return Objects.hash(code);\n  }\n}",
    answer: "In simple terms: If you teach a class how to check equality with `equals()`, you must also teach it how to compute a `hashCode()`. Without `hashCode()`, two equal objects get placed in different buckets inside a `HashMap` or `HashSet` and cannot be found. Technical detail: The `Object` contract requires that `a.equals(b)` implies `a.hashCode() == b.hashCode()`. Inheriting `Object.hashCode()` uses object identity, so logically equal `TenantKey` instances hash to different buckets and break hash-based collections. Production best practice: always override `hashCode()` alongside `equals()` (or use a Java `record`).",
    explanation: "Override hashCode() with Objects.hash(code) or convert TenantKey into a Java record."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Swallowing exception silently",
    prompt: "What is wrong with this catch block?",
    code: "void saveAudit(String msg) {\n  try {\n    auditRepo.write(msg);\n  } catch (Exception e) {\n    // ignore\n  }\n}",
    fixCode: "void saveAudit(String msg) {\n  try {\n    auditRepo.write(msg);\n  } catch (DataAccessException e) {\n    log.error(\"Failed to write audit entry: {}\", msg, e);\n    metrics.counter(\"audit.write.failed\").increment();\n    throw e;\n  }\n}",
    answer: "In simple terms: An empty `catch` block silently hides errors so nobody knows something broke. Data can be lost or corrupted while the app pretends everything succeeded. Technical detail: Catching broad `Exception` and doing nothing swallows both operational failures (DB outages, I/O errors) and programming bugs (`NullPointerException`), destroying observability and leaving systems in inconsistent states. Production best practice: log the error with context, rethrow or wrap it in a domain exception, or handle specific expected exceptions explicitly.",
    explanation: "Catch the narrowest expected exception, log with context (log.error(\"audit failed\", e)), or rethrow/record a metric."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Reusing a Java Stream twice",
    prompt: "Why does the second line throw IllegalStateException?",
    code: "Stream<String> s = names.stream().filter(n -> n.length() > 3);\nlong count = s.count();\nList<String> list = s.toList();",
    fixCode: "List<String> list = names.stream()\n    .filter(n -> n.length() > 3)\n    .toList();\nlong count = list.size();",
    answer: "In simple terms: A Java Stream is like a one-way conveyor belt—once you run a final action like `count()` on it, the stream is used up and closed. Trying to reuse it for `toList()` causes an immediate error. Technical detail: `count()` is a terminal operation that consumes and closes the `Stream` pipeline; calling a second terminal operation `s.toList()` throws `IllegalStateException: stream has already been operated upon or closed`. Production best practice: create a fresh stream from the source collection for each pipeline, or collect once into a `List` and derive both count and elements from it.",
    explanation: "Collect to a List first, then inspect list.size() and list."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Calling Optional.get() without checking",
    prompt: "Find the unsafe Optional usage in getUserEmail() that can crash at runtime when a user ID is missing.",
    code: "String getUserEmail(Long id) {\n  Optional<User> user = userRepo.findById(id);\n  return user.get().getEmail();\n}",
    fixCode: "String getUserEmail(Long id) {\n  return userRepo.findById(id)\n      .map(User::getEmail)\n      .orElseThrow(() -> new UserNotFoundException(id));\n}",
    answer: "In simple terms: Calling `.get()` on an `Optional` assumes a value is always there, so if the user isn't found in the database, the app crashes with an unhelpful error. It defeats the whole point of using `Optional` to handle missing values safely. Technical detail: `Optional.get()` throws `NoSuchElementException` when empty without domain context, turning a normal \"not found\" case into an unhandled 500 error. Production best practice: use `orElseThrow(() -> new UserNotFoundException(id))`, `orElseGet(...)`, or `map(...).orElse(...)`.",
    explanation: "Use user.map(User::getEmail).orElseThrow(() -> new UserNotFoundException(id))."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Calling Thread.run() instead of start()",
    prompt: "Why does calling worker.run() fail to send the email asynchronously, and how should you fix it?",
    code: "Thread worker = new Thread(() -> sendEmail(order));\nworker.run();\nreturn ResponseEntity.ok(\"sent\");",
    fixCode: "Thread worker = new Thread(() -> sendEmail(order));\nworker.start();\nreturn ResponseEntity.accepted().body(\"queued\");",
    answer: "In simple terms: Calling `worker.run()` runs the task directly on the current thread, just like a normal method call, so the user still has to wait for the email to send. To actually run it in the background on a new thread, you must call `start()`. Technical detail: `Thread.run()` is a plain method invocation on the calling HTTP request thread; `Thread.start()` asks the JVM to allocate a new OS/virtual thread and invoke `run()` asynchronously. Production best practice: never spawn raw `Thread`s per request—submit tasks to a managed `ExecutorService` or Spring `@Async`.",
    explanation: "Submit the task to an ExecutorService or call worker.start()."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Arrays.asList add() throws UnsupportedOperationException",
    prompt: "Spot the runtime exception triggered when calling add() on a list created by Arrays.asList().",
    code: "List<String> tags = Arrays.asList(\"java\", \"spring\");\ntags.add(\"boot\");",
    fixCode: "List<String> tags = new ArrayList<>(Arrays.asList(\"java\", \"spring\"));\ntags.add(\"boot\");",
    answer: "In simple terms: `Arrays.asList()` creates a fixed-size wrapper around an array, so you can change existing items but cannot add or remove any. Calling `add()` crashes at runtime. Technical detail: `Arrays.asList()` returns a private `ArrayList` view backed directly by the underlying array, which cannot grow or shrink; structural modifications like `add()` or `remove()` throw `UnsupportedOperationException`. Production best practice: wrap it in `new ArrayList<>(Arrays.asList(...))` if mutability is needed, or use `List.of(...)` for an immutable list.",
    explanation: "Wrap in new ArrayList<>(Arrays.asList(...)) or new ArrayList<>(List.of(...))."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "List.of() rejects null elements",
    prompt: "Why does passing a nullable variable into List.of() throw a NullPointerException immediately at runtime?",
    code: "List<String> values = List.of(\"a\", maybeNull, \"b\");",
    fixCode: "List<String> values = Stream.of(\"a\", maybeNull, \"b\")\n    .filter(Objects::nonNull)\n    .toList();",
    answer: "In simple terms: `List.of()` strictly forbids `null` values, so if `maybeNull` happens to be `null`, the code crashes right away. Unlike `Arrays.asList()`, Java's newer `List.of()` does not allow empty/null slots. Technical detail: Java 9+ unmodifiable collection factories (`List.of`, `Set.of`, `Map.of`) perform an eager `Objects.requireNonNull` check on all elements/keys/values and throw `NullPointerException` immediately. Production best practice: filter out nulls first (`Stream.ofNullable`), use `Collections.unmodifiableList(Arrays.asList(...))` if nulls are valid, or avoid nullable elements.",
    explanation: "Filter out nulls first or use Arrays.asList / ArrayList when nulls are valid."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Integer overflow in mid calculation",
    prompt: "Find the classic integer overflow bug in this binary search midpoint calculation on very large arrays.",
    code: "int binarySearchMid(int low, int high) {\n  return (low + high) / 2;\n}",
    fixCode: "int binarySearchMid(int low, int high) {\n  return low + (high - low) / 2;\n}",
    answer: "In simple terms: Adding two huge positive integers together can exceed Java's maximum `int` limit and wrap around into a negative number. Dividing that negative sum by 2 gives a negative midpoint, crashing array lookups. Technical detail: When `low + high > Integer.MAX_VALUE` (2^31 - 1), signed 32-bit integer overflow produces a negative value, causing `ArrayIndexOutOfBoundsException` in binary search. Production best practice: compute `low + (high - low) / 2` or `(low + high) >>> 1` (unsigned right shift).",
    explanation: "Use low + (high - low) / 2 or (low + high) >>> 1."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "DateTimeFormatter YYYY vs yyyy week-year bug",
    prompt: "Find the year-end bug in this date format.",
    code: "DateTimeFormatter fmt = DateTimeFormatter.ofPattern(\"YYYY-MM-dd\");\nString s = LocalDate.of(2025, 12, 30).format(fmt);",
    fixCode: "DateTimeFormatter fmt = DateTimeFormatter.ofPattern(\"yyyy-MM-dd\");\nString s = LocalDate.of(2025, 12, 30).format(fmt); // \"2025-12-30\"",
    answer: "In simple terms: Uppercase `YYYY` means \"week-based year,\" not the normal calendar year `yyyy`. Around New Year's Eve, a date like December 30 can belong to week 1 of the next year and print the wrong year! Technical detail: In `DateTimeFormatter`, `YYYY` maps to ISO week-based-year (`week-based-year`), which rolls over early when a week spans two calendar years (e.g., Dec 30, 2025 formats as `2026-12-30`). Production best practice: always use lowercase `yyyy` (or `uuuu`) for calendar year formatting.",
    explanation: "Use lowercase yyyy-MM-dd (or uuuu-MM-dd for strict resolver styles)."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Map.get returning null unboxed to primitive",
    prompt: "Why does this crash with NPE for a missing key?",
    code: "Map<String, Integer> scores = new HashMap<>();\nint s = scores.get(\"alice\");",
    fixCode: "Map<String, Integer> scores = new HashMap<>();\nint s = scores.getOrDefault(\"alice\", 0);",
    answer: "In simple terms: When a key is missing from a `Map`, `get()` returns `null`, and trying to store `null` into a primitive `int` variable crashes the program. Primitive types like `int` cannot hold `null`. Technical detail: Assigning `Integer` (`null`) to `int` triggers compiler-inserted unboxing (`Integer.intValue()`), which throws `NullPointerException` at runtime. Production best practice: use `scores.getOrDefault(\"alice\", 0)` or store the result in a boxed `Integer` and check for `null`.",
    explanation: "Use scores.getOrDefault(\"alice\", 0)."
  },
  {
    section: "find_bug", difficulty: "Easy",
    title: "Ignoring return value of BigDecimal.add()",
    prompt: "Find the subtle logic bug causing this BigDecimal summation loop to always return zero.",
    code: "BigDecimal sum = BigDecimal.ZERO;\nfor (BigDecimal amt : amounts) {\n  sum.add(amt);\n}\nreturn sum;",
    fixCode: "BigDecimal sum = BigDecimal.ZERO;\nfor (BigDecimal amt : amounts) {\n  sum = sum.add(amt);\n}\nreturn sum;",
    answer: "In simple terms: `BigDecimal` objects cannot be modified in place—calling `sum.add(amt)` creates a new total and throws it away unless you save it back into `sum`. Because the result is ignored, `sum` stays `0` forever. Technical detail: `BigDecimal` is immutable; arithmetic methods (`add`, `subtract`, `multiply`) return a new `BigDecimal` instance rather than mutating `this`. Production best practice: reassign `sum = sum.add(amt)` on each iteration (or use `amounts.stream().reduce(BigDecimal.ZERO, BigDecimal::add)`).",
    explanation: "Write sum = sum.add(amt);."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Spring @Transactional self-invocation bypass",
    prompt: "Why is no database transaction active inside processPayment()?",
    code: "@Service\npublic class CheckoutService {\n  public void checkout(Order o) {\n    processPayment(o);\n  }\n  @Transactional\n  public void processPayment(Order o) {\n    paymentRepo.save(new Payment(o));\n    throw new RuntimeException(\"rollback test\");\n  }\n}",
    fixCode: "@Service\npublic class CheckoutService {\n  private final PaymentProcessor paymentProcessor;\n\n  public CheckoutService(PaymentProcessor paymentProcessor) {\n    this.paymentProcessor = paymentProcessor;\n  }\n\n  public void checkout(Order o) {\n    paymentProcessor.processPayment(o);\n  }\n}\n\n@Service\npublic class PaymentProcessor {\n  @Transactional\n  public void processPayment(Order o) {\n    paymentRepo.save(new Payment(o));\n    throw new RuntimeException(\"rollback test\");\n  }\n}",
    answer: "In simple terms: Spring only activates `@Transactional` when another class calls the method through Spring's wrapper (proxy). Calling `processPayment(o)` from inside the same class using `this` skips the wrapper, so no transaction starts or rolls back. Technical detail: Spring AOP proxies intercept external calls entering the proxy bean; self-invocation (`this.processPayment(o)`) calls the target instance method directly, bypassing `TransactionInterceptor`. Production best practice: move `@Transactional` methods into a separate Spring bean, inject it, or annotate the outer `checkout` method.",
    explanation: "Extract processPayment into a separate @Service bean or annotate the entry method checkout()."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "SimpleDateFormat shared across threads",
    prompt: "Why does this Spring bean corrupt dates under load?",
    code: "@Component\npublic class DateParser {\n  private final SimpleDateFormat fmt = new SimpleDateFormat(\"yyyy-MM-dd\");\n  public Date parse(String s) throws ParseException {\n    return fmt.parse(s);\n  }\n}",
    fixCode: "@Component\npublic class DateParser {\n  private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern(\"yyyy-MM-dd\");\n\n  public LocalDate parse(String s) {\n    return LocalDate.parse(s, FMT);\n  }\n}",
    answer: "In simple terms: `SimpleDateFormat` stores temporary date state inside itself while formatting or parsing. Sharing one instance across multiple web requests at the same time causes threads to overwrite each other's data and produce wrong dates or crashes. Technical detail: `SimpleDateFormat` mutates an internal `Calendar` field during `parse()`/`format()` and is not thread-safe; sharing it on a singleton Spring bean causes data races under concurrent load. Production best practice: use `java.time.format.DateTimeFormatter`, which is immutable and thread-safe.",
    explanation: "Replace with immutable thread-safe DateTimeFormatter + LocalDate."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "JPA N+1 query inside loop",
    prompt: "Spot the database N+1 performance bug in this Spring Data JPA order-listing method.",
    code: "List<OrderDto> listOrders() {\n  return orderRepo.findAll().stream()\n    .map(o -> new OrderDto(o.getId(), o.getCustomer().getName()))\n    .toList();\n}",
    fixCode: "// In OrderRepository:\n@EntityGraph(attributePaths = \"customer\")\n@Query(\"SELECT o FROM Order o\")\nList<Order> findAllWithCustomer();\n\n// In service:\nList<OrderDto> listOrders() {\n  return orderRepo.findAllWithCustomer().stream()\n      .map(o -> new OrderDto(o.getId(), o.getCustomer().getName()))\n      .toList();\n}",
    answer: "In simple terms: Loading 100 orders first and then asking the database for each order's customer one by one inside a loop runs 101 separate queries. As data grows, this slows the endpoint to a crawl. Technical detail: `findAll()` executes 1 `SELECT` for orders, and accessing the lazy `@ManyToOne` `o.getCustomer()` inside the stream triggers N additional `SELECT` statements (the N+1 query problem). Production best practice: fetch needed associations in one query via `JOIN FETCH`, `@EntityGraph`, or a DTO projection.",
    explanation: "Use a JPQL JOIN FETCH query, @EntityGraph(attributePaths = \"customer\"), or a direct DTO projection query."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Mutable field on singleton Spring @Service",
    prompt: "Why do users occasionally see another user's discount?",
    code: "@Service\npublic class PricingService {\n  private double currentDiscount;\n  public double calc(Order o) {\n    this.currentDiscount = fetchDiscount(o.getTier());\n    return o.getTotal() * (1 - currentDiscount);\n  }\n}",
    fixCode: "@Service\npublic class PricingService {\n  public double calc(Order o) {\n    double currentDiscount = fetchDiscount(o.getTier());\n    return o.getTotal() * (1 - currentDiscount);\n  }\n}",
    answer: "In simple terms: By default, Spring creates only one shared copy of a `@Service` for the entire app. Storing a user's discount in a class field means two concurrent users will overwrite each other's discount mid-calculation. Technical detail: Spring beans default to `singleton` scope, so instance fields are shared across all request threads; `this.currentDiscount` creates a race condition where Thread B mutates state before Thread A reads it. Production best practice: keep Spring services stateless and store per-request values in local method variables.",
    explanation: "Make currentDiscount a local method variable; keep Spring services stateless."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "ThreadLocal leak in Tomcat thread pool",
    prompt: "Find the memory leak and cross-tenant security vulnerability in this Servlet Filter using ThreadLocal.",
    code: "public class TenantFilter implements Filter {\n  static final ThreadLocal<String> TENANT = new ThreadLocal<>();\n  public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain)\n      throws IOException, ServletException {\n    TENANT.set(req.getParameter(\"tenant\"));\n    chain.doFilter(req, res);\n  }\n}",
    fixCode: "public class TenantFilter implements Filter {\n  static final ThreadLocal<String> TENANT = new ThreadLocal<>();\n\n  public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain)\n      throws IOException, ServletException {\n    TENANT.set(req.getParameter(\"tenant\"));\n    try {\n      chain.doFilter(req, res);\n    } finally {\n      TENANT.remove();\n    }\n  }\n}",
    answer: "In simple terms: Web servers like Tomcat reuse worker threads for different users' requests. If you store a tenant ID in `ThreadLocal` and never clear it, the next user who gets that thread can accidentally see the previous user's data. Technical detail: Pooled threads outlive individual HTTP requests; omitting `TENANT.remove()` in a `finally` block leaks `ThreadLocalMap` entries and causes cross-tenant data leakage when the thread is reused. Production best practice: always wrap `chain.doFilter()` in `try { ... } finally { TENANT.remove(); }`.",
    explanation: "Wrap chain.doFilter in try { ... } finally { TENANT.remove(); }."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "volatile count++ race condition",
    prompt: "Why is final count less than 10,000 when 10 threads increment 1,000 times?",
    code: "class Hits {\n  private volatile int count = 0;\n  void inc() { count++; }\n}",
    fixCode: "class Hits {\n  private final AtomicInteger count = new AtomicInteger(0);\n\n  int inc() {\n    return count.incrementAndGet();\n  }\n}",
    answer: "In simple terms: `volatile` makes sure threads see the latest value, but `count++` is actually three steps (read, add 1, write back). Two threads can read the same number at the same time and overwrite each other's increment. Technical detail: `volatile` guarantees memory visibility and ordering, not atomicity for compound read-modify-write operations; concurrent `count++` executions lose updates. Production best practice: use `AtomicInteger` (CAS) or `LongAdder` for lock-free thread-safe counters.",
    explanation: "Use AtomicInteger.incrementAndGet() or LongAdder for high-contention counters."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Lock never unlocked when exception thrown",
    prompt: "Find the deadlock bug in this ReentrantLock update method if doRiskyWork() throws an exception.",
    code: "private final ReentrantLock lock = new ReentrantLock();\nvoid update() {\n  lock.lock();\n  doRiskyWork();\n  lock.unlock();\n}",
    fixCode: "private final ReentrantLock lock = new ReentrantLock();\n\nvoid update() {\n  lock.lock();\n  try {\n    doRiskyWork();\n  } finally {\n    lock.unlock();\n  }\n}",
    answer: "In simple terms: If `doRiskyWork()` throws an error, `lock.unlock()` is never reached, so the lock stays locked forever. Every other thread waiting for that lock will freeze permanently. Technical detail: Unlike `synchronized`, `ReentrantLock` does not automatically release on exception exit; skipping `unlock()` leaves the lock held indefinitely, causing a permanent deadlock. Production best practice: acquire the lock immediately before a `try` block and always call `lock.unlock()` inside `finally`.",
    explanation: "Call lock.lock() immediately before try { doRiskyWork(); } finally { lock.unlock(); }."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Check-then-act race on ConcurrentHashMap",
    prompt: "Find the concurrency bug despite using ConcurrentHashMap.",
    code: "ConcurrentHashMap<String, Integer> map = new ConcurrentHashMap<>();\nvoid addOne(String key) {\n  Integer cur = map.get(key);\n  map.put(key, cur == null ? 1 : cur + 1);\n}",
    fixCode: "ConcurrentHashMap<String, Integer> map = new ConcurrentHashMap<>();\n\nvoid addOne(String key) {\n  map.merge(key, 1, Integer::sum);\n}",
    answer: "In simple terms: Even though `ConcurrentHashMap` is thread-safe for single actions, doing `get()` and then `put()` as two separate steps lets another thread sneak in between them. Both threads read the old count and overwrite each other. Technical detail: Individual `get()` and `put()` calls are atomic, but the compound check-then-act sequence is not; concurrent updates suffer lost increments. Production best practice: use atomic map operations like `map.merge(key, 1, Integer::sum)` or `compute()`.",
    explanation: "Use map.merge(key, 1, Integer::sum)."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Missing rollbackFor on checked exception",
    prompt: "Why is the order still saved in the DB after FileNotFoundException?",
    code: "@Transactional\npublic void createOrder(Order o) throws IOException {\n  orderRepo.save(o);\n  generateInvoicePdf(o); // throws IOException\n}",
    fixCode: "@Transactional(rollbackFor = Exception.class)\npublic void createOrder(Order o) throws IOException {\n  orderRepo.save(o);\n  generateInvoicePdf(o);\n}",
    answer: "In simple terms: By default, Spring only rolls back a database transaction on unexpected runtime crashes, not on checked exceptions like `IOException`. Here, the order stays saved in the database even though generating the invoice failed. Technical detail: Spring's `@Transactional` defaults to rolling back only on `RuntimeException` and `Error`; checked exceptions (like `IOException`) allow the transaction to commit unless configured otherwise. Production best practice: specify `@Transactional(rollbackFor = Exception.class)` when checked exceptions should trigger rollback.",
    explanation: "Add @Transactional(rollbackFor = Exception.class) or avoid file/network I/O inside DB transactions."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Spring @Transactional on private method",
    prompt: "Why does @Transactional silently do nothing here?",
    code: "@Service\npublic class BillingService {\n  @Transactional\n  private void charge(Invoice inv) {\n    inv.setPaid(true);\n    repo.save(inv);\n  }\n}",
    fixCode: "@Service\npublic class BillingService {\n  @Transactional\n  public void charge(Invoice inv) {\n    inv.setPaid(true);\n    repo.save(inv);\n  }\n}",
    answer: "In simple terms: Spring wraps beans in a helper proxy to add `@Transactional` behavior, and that proxy cannot see or intercept `private` methods. Marking a `private` method `@Transactional` silently does nothing. Technical detail: Both JDK dynamic proxies and CGLIB subclass proxies only intercept non-private (typically `public`) method calls routed through the proxy; `private` methods are bypassed at the JVM/bytecode level. Production best practice: make `@Transactional` methods `public` on a separate bean (or use AspectJ compile-time weaving if needed).",
    explanation: "Make the method public (or package-private only with AspectJ weaving) and invoke it via the Spring bean proxy."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "JPA entity with Lombok @Data circular stack overflow",
    prompt: "What crashes when Order and OrderItem are logged or put in a HashSet?",
    code: "@Data\n@Entity\nclass Order {\n  @Id @GeneratedValue Long id;\n  @OneToMany(mappedBy = \"order\") List<OrderItem> items;\n}\n@Data\n@Entity\nclass OrderItem {\n  @Id @GeneratedValue Long id;\n  @ManyToOne Order order;\n}",
    fixCode: "@Getter @Setter\n@ToString(exclude = \"items\")\n@Entity\nclass Order {\n  @Id @GeneratedValue Long id;\n  @OneToMany(mappedBy = \"order\") List<OrderItem> items;\n\n  @Override\n  public boolean equals(Object o) {\n    if (this == o) return true;\n    if (!(o instanceof Order other)) return false;\n    return id != null && id.equals(other.id);\n  }\n  @Override\n  public int hashCode() { return getClass().hashCode(); }\n}\n\n@Getter @Setter\n@ToString(exclude = \"order\")\n@Entity\nclass OrderItem {\n  @Id @GeneratedValue Long id;\n  @ManyToOne(fetch = FetchType.LAZY) Order order;\n\n  @Override\n  public boolean equals(Object o) {\n    if (this == o) return true;\n    if (!(o instanceof OrderItem other)) return false;\n    return id != null && id.equals(other.id);\n  }\n  @Override\n  public int hashCode() { return getClass().hashCode(); }\n}",
    answer: "In simple terms: Lombok's `@Data` automatically builds `toString()`, `equals()`, and `hashCode()` using every field. Because `Order` points to `OrderItem` and `OrderItem` points back to `Order`, they call each other in an endless loop until the stack overflows. Technical detail: Mutual references in generated `toString()`/`equals()`/`hashCode()` cause `StackOverflowError`, trigger unwanted lazy-loading queries, and using mutable/generated `@Id` fields in `hashCode()` breaks `HashSet`/`HashMap` contracts. Production best practice: avoid `@Data` on `@Entity` classes; use `@Getter`/`@Setter` and implement `equals`/`hashCode` safely (e.g., via business key or fixed class hash).",
    explanation: "Avoid @Data on @Entity classes. Exclude associations from toString and base equals/hashCode on stable ID/natural key."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Using Double for money in JPA/Java",
    prompt: "Find the financial precision bug caused by using IEEE 754 double values for account balances.",
    code: "double balance = 100.00;\ndouble charge = 33.33;\nbalance = balance - charge - charge - charge;\n// balance == 0.010000000000005116",
    fixCode: "BigDecimal balance = new BigDecimal(\"100.00\");\nBigDecimal charge = new BigDecimal(\"33.33\");\nbalance = balance.subtract(charge).subtract(charge).subtract(charge);\n// balance == 0.01 exact",
    answer: "In simple terms: Normal `double` numbers use binary fractions, which cannot represent cents like `0.01` or `33.33` accurately. Over many transactions, tiny fractions of a cent appear or disappear, breaking financial totals. Technical detail: IEEE 754 binary64 floating-point arithmetic introduces representation and rounding drift on base-10 decimals (e.g., `100.00 - 3 * 33.33 == 0.010000000000005116`). Production best practice: use `BigDecimal` (with explicit `RoundingMode` and `NUMERIC`/`DECIMAL` DB columns) or store integer minor units (cents).",
    explanation: "Store amounts as BigDecimal (with explicit scale/RoundingMode) or integer minor units (long cents)."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Swallowing InterruptedException clears flag",
    prompt: "Find the concurrency bug in this worker loop.",
    code: "while (!Thread.currentThread().isInterrupted()) {\n  try {\n    Task t = queue.take();\n    process(t);\n  } catch (InterruptedException e) {\n    log.warn(\"interrupted\");\n  }\n}",
    fixCode: "while (!Thread.currentThread().isInterrupted()) {\n  try {\n    Task t = queue.take();\n    process(t);\n  } catch (InterruptedException e) {\n    Thread.currentThread().interrupt();\n    log.warn(\"Worker interrupted, exiting cleanly\");\n    break;\n  }\n}",
    answer: "In simple terms: When a thread is told to stop (`InterruptedException`), catching that exception automatically clears the \"please stop\" flag. If you just log it and keep looping, the thread forgets it was asked to shut down and runs forever. Technical detail: Throwing `InterruptedException` clears the thread's interrupt status bit; if the catch block does not restore it or exit, `!Thread.currentThread().isInterrupted()` remains `true` and blocks graceful shutdown. Production best practice: call `Thread.currentThread().interrupt()` in the catch block and break/return cleanly.",
    explanation: "Restore the flag via Thread.currentThread().interrupt(); and break/return cleanly."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Wait called inside if instead of while",
    prompt: "Spot the classic wait/notify concurrency bug in this consumer method guarded by an if statement.",
    code: "synchronized (lock) {\n  if (queue.isEmpty()) {\n    lock.wait();\n  }\n  return queue.removeFirst();\n}",
    fixCode: "synchronized (lock) {\n  while (queue.isEmpty()) {\n    lock.wait();\n  }\n  return queue.removeFirst();\n}",
    answer: "In simple terms: Using `if` only checks whether the queue is empty once before waiting. If another thread grabs the item first or Java wakes the thread early, it tries to remove from an empty queue and crashes. Technical detail: `Object.wait()` can experience spurious wakeups or lose the race to another consumer between `notify()` and re-acquiring the monitor lock, causing `NoSuchElementException`. Production best practice: always guard `wait()` in a `while (queue.isEmpty())` loop—or better, use `BlockingQueue.take()`.",
    explanation: "Always guard wait() with a `while (queue.isEmpty())` loop—or prefer BlockingQueue."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Deadlock from inconsistent lock ordering",
    prompt: "Why does transfer(a, b, 10) deadlock with transfer(b, a, 20)?",
    code: "void transfer(Account from, Account to, BigDecimal amt) {\n  synchronized (from) {\n    synchronized (to) {\n      from.debit(amt);\n      to.credit(amt);\n    }\n  }\n}",
    fixCode: "void transfer(Account from, Account to, BigDecimal amt) {\n  Account first = from.getId() < to.getId() ? from : to;\n  Account second = from.getId() < to.getId() ? to : from;\n  synchronized (first) {\n    synchronized (second) {\n      from.debit(amt);\n      to.credit(amt);\n    }\n  }\n}",
    answer: "In simple terms: If Thread 1 locks Account A and waits for B while Thread 2 locks Account B and waits for A, both threads hold what the other needs and freeze forever. Locking accounts in a consistent order prevents this standoff. Technical detail: Acquiring locks in opposite orders (`from` then `to`) creates a circular wait condition (AB-BA deadlock). Production best practice: establish a canonical global lock ordering (e.g., lock the account with the smaller `id` first) or use `ReentrantLock.tryLock()` with timeout.",
    explanation: "Always acquire locks in a consistent canonical order (e.g., sorted by account ID, with a tie-breaker)."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Locking on boxed Integer or String literal",
    prompt: "Why is synchronizing directly on a boxed Integer parameter dangerous in a multi-threaded Java service?",
    code: "void updateUser(Integer userId) {\n  synchronized (userId) {\n    // modify balance\n  }\n}",
    fixCode: "private final ConcurrentHashMap<Integer, Object> userLocks = new ConcurrentHashMap<>();\n\nvoid updateUser(Integer userId) {\n  Object lock = userLocks.computeIfAbsent(userId, k -> new Object());\n  synchronized (lock) {\n    // modify balance safely per logical userId\n  }\n}",
    answer: "In simple terms: Small `Integer` objects (-128 to 127) are shared across the entire JVM, so locking on one can accidentally block completely unrelated code. Meanwhile, IDs 128 and above create separate objects, so two threads for the same user won't even lock on the same thing! Technical detail: Synchronizing on value-based/cached wrappers (`Integer`, `Boolean`, interned `String`) causes false contention/deadlocks for cached values and fails mutual exclusion for uncached instances (`>= 128`). Production best practice: never lock on boxed primitives or strings; use a dedicated per-key lock map (e.g., Striped locks or `ConcurrentHashMap`).",
    explanation: "Lock on a private final lock object or per-key ConcurrentHashMap lock stripe."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "ExecutorService never shut down leaks threads",
    prompt: "Find the thread leak in this endpoint.",
    code: "@GetMapping(\"/report\")\npublic Report buildReport() {\n  ExecutorService pool = Executors.newFixedThreadPool(4);\n  return fetchAllAsync(pool);\n}",
    fixCode: "@Configuration\nclass AsyncConfig {\n  @Bean(destroyMethod = \"shutdown\")\n  ExecutorService reportExecutor() {\n    return Executors.newFixedThreadPool(4);\n  }\n}\n\n@GetMapping(\"/report\")\npublic Report buildReport() {\n  return fetchAllAsync(reportExecutor);\n}",
    answer: "In simple terms: Creating a brand-new thread pool inside every single web request spawns 4 new threads that are never cleaned up. After enough requests, the server runs out of memory and crashes. Technical detail: `Executors.newFixedThreadPool(4)` creates non-daemon threads that stay alive until `shutdown()` is called; creating one per HTTP request leaks threads and native stack memory until `OutOfMemoryError: unable to create native thread`. Production best practice: define a single shared `ExecutorService` / `ThreadPoolTaskExecutor` as a Spring `@Bean` with bounded queues and graceful shutdown.",
    explanation: "Inject a single shared Spring-managed ThreadPoolTaskExecutor bean (or use try-with-resources with a virtual thread executor in Java 21+)."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "JPQL string concatenation SQL injection",
    prompt: "Find the security vulnerability in this JPQL user search method that concatenates raw user input.",
    code: "List<User> search(String name) {\n  String jpql = \"SELECT u FROM User u WHERE u.name = '\" + name + \"'\";\n  return em.createQuery(jpql, User.class).getResultList();\n}",
    fixCode: "List<User> search(String name) {\n  return em.createQuery(\"SELECT u FROM User u WHERE u.name = :name\", User.class)\n      .setParameter(\"name\", name)\n      .getResultList();\n}",
    answer: "In simple terms: Gluing raw user input straight into a database query string lets attackers type special characters that change what the query does. They can read private data or bypass checks. Technical detail: String concatenation in `em.createQuery(...)` enables JPQL injection, allowing malicious input to alter predicates or extract unauthorized entities. Production best practice: always use named/positional bind parameters (`WHERE u.name = :name` with `.setParameter(\"name\", name)`).",
    explanation: "Use named parameters: WHERE u.name = :name with .setParameter(\"name\", name)."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Spring Security permitAll order bug",
    prompt: "Why can unauthenticated users access /api/admin/stats under this Spring Security authorization configuration?",
    code: "http.authorizeHttpRequests(auth -> auth\n  .requestMatchers(\"/api/**\").permitAll()\n  .requestMatchers(\"/api/admin/**\").hasRole(\"ADMIN\")\n  .anyRequest().authenticated());",
    fixCode: "http.authorizeHttpRequests(auth -> auth\n  .requestMatchers(\"/api/admin/**\").hasRole(\"ADMIN\")\n  .requestMatchers(\"/api/**\").permitAll()\n  .anyRequest().authenticated());",
    answer: "In simple terms: Spring Security checks URL rules from top to bottom and stops at the first match. Putting `/api/**` with `permitAll()` first lets everyone through before the stricter `/api/admin/**` rule is ever reached. Technical detail: `authorizeHttpRequests` evaluates `requestMatchers` sequentially using first-match-wins semantics; a broad rule like `/api/**` shadows any more specific patterns declared beneath it. Production best practice: always order most-specific patterns (`/api/admin/**`) before broader wildcard patterns (`/api/**`).",
    explanation: "Place more specific restricted rules (/api/admin/**) BEFORE broader permitAll rules."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Spring WebFlux blocking call on event loop",
    prompt: "Why does WebFlux throughput collapse under load?",
    code: "@GetMapping(\"/orders/{id}\")\npublic Mono<Order> get(@PathVariable Long id) {\n  return Mono.just(jpaOrderRepo.findById(id).orElseThrow());\n}",
    fixCode: "@GetMapping(\"/orders/{id}\")\npublic Mono<Order> get(@PathVariable Long id) {\n  return Mono.fromCallable(() -> jpaOrderRepo.findById(id).orElseThrow())\n      .subscribeOn(Schedulers.boundedElastic());\n}",
    answer: "In simple terms: WebFlux uses a tiny number of fast event-loop threads to handle thousands of requests without waiting. Calling a blocking JPA database method directly on that thread freezes it, stalling all other users. Technical detail: `jpaOrderRepo.findById()` performs synchronous blocking JDBC I/O on the Netty event-loop thread and executes eagerly before `Mono` subscription, destroying reactive non-blocking concurrency. Production best practice: use reactive drivers (R2DBC) or offload blocking JPA calls via `Mono.fromCallable(...).subscribeOn(Schedulers.boundedElastic())`.",
    explanation: "Use R2DBC / reactive driver, or wrap blocking JDBC calls in Mono.fromCallable(...).subscribeOn(Schedulers.boundedElastic())."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "CompletableFuture blocking commonPool",
    prompt: "Why do unrelated parallel streams and CPU tasks stall when CompletableFuture runs blocking HTTP calls here?",
    code: "CompletableFuture.supplyAsync(() -> restClient.get().uri(url).retrieve().body(String.class));",
    fixCode: "private final ExecutorService ioExecutor = Executors.newVirtualThreadPerTaskExecutor();\n\nCompletableFuture<String> fetch(URI url) {\n  return CompletableFuture.supplyAsync(\n      () -> restClient.get().uri(url).retrieve().body(String.class),\n      ioExecutor\n  ).orTimeout(5, TimeUnit.SECONDS);\n}",
    answer: "In simple terms: When you don't specify a thread pool, `CompletableFuture` uses Java's shared default pool, which only has a few threads meant for fast CPU math. Running slow network calls there starves the rest of the app. Technical detail: `supplyAsync()` without an `Executor` runs on `ForkJoinPool.commonPool()` (sized to `CPU cores - 1`); blocking HTTP I/O ties up those few threads, stalling parallel streams and other async tasks JVM-wide. Production best practice: pass a dedicated I/O `Executor` (or `Executors.newVirtualThreadPerTaskExecutor()` on Java 21+).",
    explanation: "Pass a dedicated bounded I/O Executor (or virtual-thread executor in Java 21+)."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Missing @Valid on nested DTO or controller param",
    prompt: "Why are @NotBlank constraints on Address never validated?",
    code: "record UserRequest(@NotBlank String name, Address address) {}\nrecord Address(@NotBlank String city) {}\n@PostMapping(\"/users\")\nvoid create(@Valid @RequestBody UserRequest req) { ... }",
    fixCode: "record UserRequest(@NotBlank String name, @NotNull @Valid Address address) {}\nrecord Address(@NotBlank String city) {}\n\n@PostMapping(\"/users\")\nvoid create(@Valid @RequestBody UserRequest req) {\n  userService.create(req);\n}",
    answer: "In simple terms: Putting `@Valid` on the outer request only checks its direct fields, not nested objects inside it. So `@NotBlank` on `Address.city` is completely ignored unless you also mark the `address` field with `@Valid`. Technical detail: Jakarta Bean Validation does not cascade into nested object graphs automatically; without `@Valid` on `Address address`, its constraints are skipped during Spring MVC binding. Production best practice: annotate nested DTO fields with `@Valid` (and `@NotNull` if the nested object itself is required).",
    explanation: "Annotate the nested field with @Valid: `@Valid Address address`."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "HashMap used concurrently corrupts state",
    prompt: "What fails when multiple worker threads put into cache?",
    code: "private final Map<String, Object> cache = new HashMap<>();\npublic void put(String k, Object v) { cache.put(k, v); }\npublic Object get(String k) { return cache.get(k); }",
    fixCode: "private final ConcurrentHashMap<String, Object> cache = new ConcurrentHashMap<>();\n\npublic void put(String k, Object v) {\n  cache.put(k, v);\n}\n\npublic Object get(String k) {\n  return cache.get(k);\n}",
    answer: "In simple terms: `HashMap` is not designed for multiple threads writing to it at the same time. Concurrent updates can lose data, crash loops, or even corrupt the map's internal structure. Technical detail: Unsynchronized `HashMap` mutations from multiple threads can overwrite entries, throw `ConcurrentModificationException`, or corrupt internal linked/tree buckets under resizing. Production best practice: use `ConcurrentHashMap` (or a thread-safe cache like Caffeine) for shared mutable maps.",
    explanation: "Use ConcurrentHashMap (or Caffeine for eviction/TTL)."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Caching Spring entity leaks LazyInitializationException",
    prompt: "What happens when a cached Order is accessed on the next request?",
    code: "@Cacheable(\"orders\")\npublic Order getOrder(Long id) {\n  return orderRepo.findById(id).orElseThrow();\n}",
    fixCode: "@Cacheable(\"orders\")\npublic OrderDto getOrder(Long id) {\n  Order order = orderRepo.findById(id).orElseThrow();\n  return OrderDto.from(order);\n}",
    answer: "In simple terms: Caching a live database entity saves an object whose nested lists (like `items`) haven't been loaded yet. On the next request, the database session is already closed, so trying to read `order.getItems()` crashes. Technical detail: The cached JPA entity is detached from the Hibernate `Session`; accessing lazy associations later throws `LazyInitializationException`, and JPA proxies often fail Redis/JSON serialization. Production best practice: map entities to immutable DTOs/records before caching.",
    explanation: "Map to an immutable DTO/record before returning from @Cacheable methods."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Spring @Async void method ignores exception and self-invocation",
    prompt: "Why does calling sendEmail() inside the same Spring @Service class execute synchronously despite @Async?",
    code: "@Service\nclass UserService {\n  public void register(User u) {\n    save(u);\n    sendEmail(u);\n  }\n  @Async\n  public void sendEmail(User u) { mailer.send(u); }\n}",
    fixCode: "@Service\nclass UserService {\n  private final EmailService emailService;\n  UserService(EmailService emailService) { this.emailService = emailService; }\n\n  public void register(User u) {\n    save(u);\n    emailService.sendEmail(u);\n  }\n}\n\n@Service\nclass EmailService {\n  @Async\n  public void sendEmail(User u) {\n    mailer.send(u);\n  }\n}",
    answer: "In simple terms: Calling `sendEmail(u)` from inside the same `UserService` class skips Spring's `@Async` wrapper, so the email runs synchronously while the user waits. Even worse, `@Async void` methods silently drop exceptions unless configured. Technical detail: Same-class `this.sendEmail(u)` self-invocation bypasses Spring's AOP proxy, preventing dispatch to the task executor (and `@EnableAsync` must also be enabled). Production best practice: move `@Async` methods to a separate bean and configure an `AsyncUncaughtExceptionHandler` (or return `CompletableFuture`).",
    explanation: "Move sendEmail() into a separate @Service bean or publish an ApplicationEvent handled with @Async."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Spring Boot REST endpoint returning JPA Entity directly",
    prompt: "What security bug exists in this registration endpoint?",
    code: "@PostMapping(\"/register\")\npublic User register(@RequestBody User user) {\n  return userRepo.save(user);\n}",
    fixCode: "@PostMapping(\"/register\")\npublic ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest req) {\n  User saved = userService.register(req);\n  return ResponseEntity.status(HttpStatus.CREATED).body(UserResponse.from(saved));\n}",
    answer: "In simple terms: Accepting and returning a database `User` entity directly in a web endpoint lets attackers send extra JSON fields like `\"role\":\"ADMIN\"` to upgrade themselves. It also accidentally sends sensitive fields like `passwordHash` back in the response. Technical detail: Binding `@RequestBody` directly to a JPA `@Entity` creates a mass-assignment vulnerability via Jackson deserialization and leaks internal/sensitive fields on serialization. Production best practice: use dedicated request and response DTOs (Java records) at the controller boundary.",
    explanation: "Accept an explicit RegisterRequest DTO and return a UserResponse DTO."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Comparing BigDecimal with equals()",
    prompt: "Why does this balance check return false?",
    code: "BigDecimal paid = new BigDecimal(\"10.00\");\nBigDecimal expected = new BigDecimal(\"10.0\");\nif (!paid.equals(expected)) throw new IllegalArgumentException(\"mismatch\");",
    fixCode: "BigDecimal paid = new BigDecimal(\"10.00\");\nBigDecimal expected = new BigDecimal(\"10.0\");\nif (paid.compareTo(expected) != 0) {\n  throw new IllegalArgumentException(\"mismatch\");\n}",
    answer: "In simple terms: `BigDecimal.equals()` checks both the number AND how many decimal places it has, so `10.00` is not considered equal to `10.0`. That causes valid payments to be rejected as mismatches. Technical detail: `BigDecimal.equals()` compares unscaled value and scale (`10.00` has scale 2 vs `10.0` scale 1), returning `false` even when numerically identical. Production best practice: use `paid.compareTo(expected) == 0` for numeric equality on `BigDecimal`.",
    explanation: "Use paid.compareTo(expected) != 0 for numeric equality."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Double-checked locking missing volatile",
    prompt: "Find the subtle Java Memory Model bug in this double-checked locking singleton implementation.",
    code: "class Singleton {\n  private static Singleton instance;\n  static Singleton get() {\n    if (instance == null) {\n      synchronized (Singleton.class) {\n        if (instance == null) instance = new Singleton();\n      }\n    }\n    return instance;\n  }\n}",
    fixCode: "class Singleton {\n  private static volatile Singleton instance;\n\n  static Singleton get() {\n    Singleton result = instance;\n    if (result == null) {\n      synchronized (Singleton.class) {\n        result = instance;\n        if (result == null) {\n          instance = result = new Singleton();\n        }\n      }\n    }\n    return result;\n  }\n}",
    answer: "In simple terms: Without `volatile`, Java can reorder instructions while creating the `Singleton`, letting another thread see `instance` as non-null before its fields are finished initializing. That thread would then use a half-built object. Technical detail: In the Java Memory Model, `instance = new Singleton()` is not atomic (allocate, construct, assign); without `volatile`, JIT/CPU reordering can publish a non-null reference to an uninitialized object to the outer `if (instance == null)` check. Production best practice: declare `private static volatile Singleton instance`, or use the Initialization-on-Demand Holder idiom / enum Singleton.",
    explanation: "Declare `private static volatile Singleton instance;` or use the static Holder idiom."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Hibernate open-in-view masking N+1 and holding DB connections",
    prompt: "What happens when a controller calls an external HTTP API while rendering JSON?",
    code: "// spring.jpa.open-in-view=true (default!)\n@GetMapping(\"/orders/{id}\")\nOrderDto get(@PathVariable Long id) {\n  Order o = orderRepo.findById(id).orElseThrow();\n  Tracking t = externalShippingClient.track(o.getTrackingNo());\n  return OrderDto.of(o, t);\n}",
    fixCode: "// application.yml: spring.jpa.open-in-view: false\n@GetMapping(\"/orders/{id}\")\nOrderDto get(@PathVariable Long id) {\n  OrderSummary summary = orderService.loadSummary(id); // @Transactional(readOnly = true)\n  Tracking tracking = externalShippingClient.track(summary.trackingNo());\n  return OrderDto.of(summary, tracking);\n}",
    answer: "In simple terms: Spring's Open-Session-in-View setting keeps the database connection checked out for the entire web request. If the controller makes a slow external HTTP call, that database connection sits idle and blocks other users. Technical detail: With `spring.jpa.open-in-view=true` (default), the Hibernate `Session` and its HikariCP JDBC connection remain open through view/JSON rendering, exhausting the connection pool during slow downstream I/O. Production best practice: set `spring.jpa.open-in-view=false`, fetch data in `@Transactional` services, and make external HTTP calls outside transactions.",
    explanation: "Set spring.jpa.open-in-view=false, load DTOs inside @Transactional(readOnly=true), and perform HTTP calls outside transactions."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "HikariCP connection leak via manual DataSource.getConnection()",
    prompt: "Why does the connection pool exhaust after 10 requests?",
    code: "boolean exists(String email) throws SQLException {\n  Connection c = dataSource.getConnection();\n  PreparedStatement ps = c.prepareStatement(\"SELECT 1 FROM users WHERE email = ?\");\n  ps.setString(1, email);\n  return ps.executeQuery().next();\n}",
    fixCode: "boolean exists(String email) throws SQLException {\n  try (Connection c = dataSource.getConnection();\n       PreparedStatement ps = c.prepareStatement(\"SELECT 1 FROM users WHERE email = ?\")) {\n    ps.setString(1, email);\n    try (ResultSet rs = ps.executeQuery()) {\n      return rs.next();\n    }\n  }\n}",
    answer: "In simple terms: Every time `exists()` runs, it borrows a database connection and never gives it back. Once all 10 connections in the pool are borrowed, the entire app hangs waiting for a free one. Technical detail: `Connection`, `PreparedStatement`, and `ResultSet` are not closed, leaking HikariCP connections (default `maximumPoolSize=10`) until `SQLTransientConnectionException: Connection is not available` occurs. Production best practice: use `try-with-resources` for JDBC resources or let `JdbcTemplate` / `JdbcClient` manage them.",
    explanation: "Use try-with-resources for all three JDBC objects or use Spring JdbcClient/JdbcTemplate."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Spring @CacheEvict not clearing after batch update",
    prompt: "Why do users still see stale profiles after updating via JPQL?",
    code: "@Modifying\n@Query(\"UPDATE User u SET u.tier = :tier WHERE u.id = :id\")\nvoid updateTier(Long id, String tier);",
    fixCode: "@Modifying(flushAutomatically = true, clearAutomatically = true)\n@Query(\"UPDATE User u SET u.tier = :tier WHERE u.id = :id\")\nint updateTier(@Param(\"id\") Long id, @Param(\"tier\") String tier);",
    answer: "In simple terms: Running a bulk `UPDATE` query directly in the database skips Hibernate's in-memory cache and Spring's `@CacheEvict`. As a result, code in the same transaction or cache still sees the old, outdated user tier. Technical detail: `@Modifying` JPQL updates execute directly against the DB, bypassing Hibernate's L1 Persistence Context (leaving stale managed entities) and not invalidating Spring's `@Cacheable` regions automatically. Production best practice: add `@Modifying(clearAutomatically = true, flushAutomatically = true)` and pair with `@CacheEvict`.",
    explanation: "Set @Modifying(clearAutomatically = true, flushAutomatically = true) and evict any external cache."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Pattern matching null switch NPE (pre-case null)",
    prompt: "What happens at runtime if status is null when passed to this Java switch expression?",
    code: "String label(String status) {\n  return switch (status) {\n    case \"OK\" -> \"green\";\n    default -> \"gray\";\n  };\n}",
    fixCode: "String label(String status) {\n  return switch (status) {\n    case \"OK\" -> \"green\";\n    case null, default -> \"gray\";\n  };\n}",
    answer: "In simple terms: Passing `null` into a Java `switch` statement or expression crashes immediately with a `NullPointerException` unless you explicitly handle `case null`. Technical detail: Java `switch` performs an implicit null check on the selector and throws `NullPointerException` before evaluating `default` (Java 21+ pattern switches allow `case null -> ...`). Production best practice: add `case null -> \"gray\";` (Java 21+) or guard against `null` before switching.",
    explanation: "Add `case null, default -> \"gray\";` (Java 21+) or check null before the switch."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Stream Collectors.toMap on duplicate keys",
    prompt: "What causes Collectors.toMap() to throw IllegalStateException in production when grouping users by city?",
    code: "Map<String, User> byCity = users.stream()\n  .collect(Collectors.toMap(User::getCity, Function.identity()));",
    fixCode: "Map<String, List<User>> byCity = users.stream()\n    .collect(Collectors.groupingBy(User::getCity));",
    answer: "In simple terms: `Collectors.toMap()` expects every key to be unique, so if two users live in the same city, it immediately crashes. You must tell Java how to handle collisions or use `groupingBy` instead. Technical detail: The two-argument `Collectors.toMap(keyMapper, valueMapper)` throws `IllegalStateException: Duplicate key` on key collision because no merge function is provided. Production best practice: use `Collectors.groupingBy(User::getCity)` for multiple users per city, or pass a merge function like `(a, b) -> a`.",
    explanation: "Use Collectors.groupingBy(User::getCity) or supply a merge function (a, b) -> a."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Stream Collectors.toMap on null value",
    prompt: "Why does this Collectors.toMap() call throw NullPointerException even though it collects into a HashMap?",
    code: "Map<Long, String> nicknames = users.stream()\n  .collect(Collectors.toMap(User::getId, User::getNickname));",
    fixCode: "Map<Long, String> nicknames = new HashMap<>();\nfor (User u : users) {\n  nicknames.put(u.getId(), u.getNickname());\n}",
    answer: "In simple terms: Even though a `HashMap` normally allows `null` values, `Collectors.toMap()` uses `Map.merge()` under the hood, which crashes whenever a mapped value is `null`. So if any user has no nickname, the stream fails. Technical detail: `Collectors.toMap` delegates to `Map.merge(k, v, remappingFunction)`, which explicitly throws `NullPointerException` on `null` values (JDK-8148463). Production best practice: filter out nulls first, provide a fallback (`u -> Objects.requireNonNullElse(u.getNickname(), \"\")`), or collect with `HashMap::new` and `HashMap::put`.",
    explanation: "Filter out nulls or use forEach with map.put(u.getId(), u.getNickname())."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Mutating shared state inside parallelStream()",
    prompt: "Spot the concurrency bug when calling out::add inside a parallelStream().forEach() terminal operation.",
    code: "List<String> out = new ArrayList<>();\nitems.parallelStream()\n  .map(String::trim)\n  .forEach(out::add);",
    fixCode: "List<String> out = items.parallelStream()\n    .map(String::trim)\n    .toList();",
    answer: "In simple terms: `parallelStream()` splits work across multiple threads, but `ArrayList` is not safe for multiple threads adding to it at once. Items can get lost, duplicated, or crash the array. Technical detail: Concurrent `ArrayList.add()` calls from `ForkJoinPool` workers race on `size` and internal array resizing, causing lost elements, `null` gaps, or `ArrayIndexOutOfBoundsException`. Production best practice: never mutate shared collections in `forEach`; use `.collect(Collectors.toList())` or `.toList()` which safely combine thread-local results.",
    explanation: "Use the terminal collector `.toList()` or `Collectors.toCollection(...)` instead of side-effecting forEach."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Spring RestClient / WebClient missing timeouts",
    prompt: "What happens when a downstream microservice hangs?",
    code: "@Bean\nRestTemplate restTemplate() {\n  return new RestTemplate();\n}",
    fixCode: "@Bean\nRestTemplate restTemplate(RestTemplateBuilder builder) {\n  return builder\n      .setConnectTimeout(Duration.ofSeconds(2))\n      .setReadTimeout(Duration.ofSeconds(5))\n      .build();\n}",
    answer: "In simple terms: A default `RestTemplate` has no timeouts, meaning if a partner service hangs, your server will wait forever. Soon all web threads get stuck waiting and your whole app goes down. Technical detail: `SimpleClientHttpRequestFactory` defaults to infinite connect and read timeouts, allowing slow/hung downstream endpoints to exhaust Tomcat's worker thread pool. Production best practice: configure explicit connect and read timeouts on `RestClient`/`RestTemplate` (e.g., via `ClientHttpRequestFactorySettings`).",
    explanation: "Configure explicit connectTimeout and readTimeout (e.g., 2s connect, 5s read) on RestClient/RestTemplate/WebClient."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Hardcoded JWT secret or weak algorithm",
    prompt: "Identify the cryptographic security flaw in signing JWT tokens with this hardcoded string secret.",
    code: "String secret = \"secret123\";\nJwts.builder().subject(user).signWith(Keys.hmacShaKeyFor(secret.getBytes()));",
    fixCode: "byte[] keyBytes = Base64.getDecoder().decode(System.getenv(\"JWT_SIGNING_KEY_B64\"));\nif (keyBytes.length < 32) {\n  throw new IllegalStateException(\"JWT secret must be at least 256 bits\");\n}\nSecretKey key = Keys.hmacShaKeyFor(keyBytes);\nString jwt = Jwts.builder().subject(user).signWith(key).compact();",
    answer: "In simple terms: Hardcoding a weak password like `\"secret123\"` in source code lets anyone who sees the code forge valid login tokens. It's also too short for standard JWT security requirements. Technical detail: `\"secret123\"` is both a committed static credential and under the 256-bit minimum key length required by RFC 7518 for HS256 (`Keys.hmacShaKeyFor` throws `WeakKeyException` in modern JJWT). Production best practice: load a high-entropy >=256-bit secret (or asymmetric RS256/EdDSA keypair) from a secrets manager or environment variable.",
    explanation: "Load a cryptographically strong >=256-bit secret (or RS256/ES256 private key) from a secrets manager / environment variable."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Spring @Scheduled long job blocking single scheduler thread",
    prompt: "Why do other @Scheduled cron jobs stop running on time?",
    code: "@Scheduled(fixedRate = 5000)\npublic void syncWarehouse() {\n  // takes 10 minutes on network stall\n}",
    fixCode: "// application.yml: spring.task.scheduling.pool.size: 4\n@Scheduled(fixedDelay = 5000)\n@SchedulerLock(name = \"syncWarehouse\", lockAtMostFor = \"PT2M\")\npublic void syncWarehouse() {\n  warehouseClient.syncWithTimeout(Duration.ofSeconds(30));\n}",
    answer: "In simple terms: By default, Spring uses just one single thread to run all `@Scheduled` background jobs. If one job stalls for 10 minutes, every other scheduled task in the app is blocked from running. Technical detail: Spring Boot's default `ThreadPoolTaskScheduler` has `poolSize=1`; a long-running or blocking `@Scheduled` method starves all other scheduled tasks. Production best practice: configure `spring.task.scheduling.pool.size` > 1 (or enable virtual threads) and set timeouts on network calls inside jobs.",
    explanation: "Increase spring.task.scheduling.pool.size, add timeouts, and use ShedLock in multi-instance deployments."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Leaking `this` reference from constructor",
    prompt: "Why is this unsafe in multithreaded code?",
    code: "class Listener {\n  private final String config;\n  Listener(EventBus bus, String cfg) {\n    bus.register(this);\n    this.config = cfg;\n  }\n}",
    fixCode: "class Listener {\n  private final String config;\n\n  private Listener(String cfg) {\n    this.config = cfg;\n  }\n\n  static Listener createAndRegister(EventBus bus, String cfg) {\n    Listener listener = new Listener(cfg);\n    bus.register(listener);\n    return listener;\n  }\n}",
    answer: "In simple terms: Registering `this` on an event bus before the constructor finishes lets other threads start using the object while it is still half-built. Another thread can see `config` as `null` even though it is `final`. Technical detail: Leaking `this` during construction breaks the JMM `final`-field freeze guarantee, allowing subscriber threads to observe default/null values for `this.config`. Production best practice: construct the object completely first, then register it via a static factory method or `@PostConstruct`.",
    explanation: "Construct the object fully first, then register it in a static factory method."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Using HashMap with mutable entity as key",
    prompt: "Why can't the entry be retrieved after persisting?",
    code: "Map<Order, String> notes = new HashMap<>();\nOrder o = new Order(); // id is null\nnotes.put(o, \"rush\");\norderRepo.save(o);     // id becomes 42\nnotes.get(o);",
    fixCode: "Map<UUID, String> notes = new HashMap<>();\nOrder o = new Order(UUID.randomUUID());\nnotes.put(o.getBusinessKey(), \"rush\");\norderRepo.save(o);\nString note = notes.get(o.getBusinessKey());",
    answer: "In simple terms: Putting a database entity into a `HashMap` before saving it uses its `null` ID to pick a bucket. Once saved, the ID changes to `42`, which changes its hash code—so the map can no longer find it! Technical detail: Mutating fields used by `hashCode()`/`equals()` after inserting a key into a `HashMap` strands the entry in the original bucket, causing `get(o)` to probe the wrong bucket and return `null`. Production best practice: key maps by immutable IDs (`Long`, `UUID`) or ensure entity `equals()`/`hashCode()` never depend on mutable/generated fields.",
    explanation: "Key maps by immutable business key/UUID or use a stable hashCode() strategy for entities."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Path traversal vulnerability with File concat",
    prompt: "Find the path traversal security vulnerability in this Spring Boot file download controller endpoint.",
    code: "@GetMapping(\"/files/{name}\")\nbyte[] download(@PathVariable String name) throws IOException {\n  return Files.readAllBytes(Paths.get(\"/var/uploads/\" + name));\n}",
    fixCode: "private static final Path BASE_DIR = Paths.get(\"/var/uploads\").toAbsolutePath().normalize();\n\n@GetMapping(\"/files/{name}\")\nbyte[] download(@PathVariable String name) throws IOException {\n  Path target = BASE_DIR.resolve(name).normalize();\n  if (!target.startsWith(BASE_DIR)) {\n    throw new SecurityException(\"Invalid file path\");\n  }\n  return Files.readAllBytes(target);\n}",
    answer: "In simple terms: Gluing a filename from the URL straight onto `/var/uploads/` lets attackers send `../../etc/passwd` to climb out of the folder and read sensitive server files. Technical detail: Unvalidated path concatenation allows directory traversal (`../`) outside `/var/uploads/`, exposing arbitrary readable files on the host filesystem. Production best practice: resolve and `.normalize()` the path against the base `Path`, verify `resolved.startsWith(baseDir)`, and reject path separators.",
    explanation: "Resolve with baseDir.resolve(name).normalize() and verify `resolved.startsWith(baseDir)` before reading."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "JPA pagination with JOIN FETCH (HHH90003004)",
    prompt: "Why does Hibernate load the entire orders table into memory?",
    code: "@Query(\"SELECT o FROM Order o JOIN FETCH o.items\")\nPage<Order> findOrdersWithItems(Pageable pageable);",
    fixCode: "@Query(\"SELECT o.id FROM Order o\")\nPage<Long> findOrderIds(Pageable pageable);\n\n@Query(\"SELECT DISTINCT o FROM Order o LEFT JOIN FETCH o.items WHERE o.id IN :ids\")\nList<Order> findWithItemsByIds(@Param(\"ids\") List<Long> ids);",
    answer: "In simple terms: Joining a list of child items in SQL multiplies the number of rows returned, so SQL `LIMIT`/`OFFSET` cannot slice pages accurately. To compensate, Hibernate warns you and loads the entire table into RAM to paginate in memory! Technical detail: Combining `Pageable` with `JOIN FETCH` on a collection association triggers warning `HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory`, risking `OutOfMemoryError` on large tables. Production best practice: paginate IDs first (or fetch parent `Page<Order>` with `@BatchSize` / `default_batch_fetch_size`), then fetch items for those IDs.",
    explanation: "First query a Page<Long> of order IDs, then fetch those orders by IDs using JOIN FETCH / @EntityGraph."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Off-by-one in substring/loop bounds",
    prompt: "Why does this substring helper throw StringIndexOutOfBoundsException when given strings shorter than three characters?",
    code: "String lastThree(String s) {\n  return s.substring(s.length() - 3);\n}",
    fixCode: "String lastThree(String s) {\n  if (s == null) return \"\";\n  return s.length() <= 3 ? s : s.substring(s.length() - 3);\n}",
    answer: "In simple terms: Subtracting 3 from the length of a 2-letter string like `\"hi\"` gives `-1`, and Java crashes when you ask for a substring starting at a negative index. Technical detail: For `s.length() < 3`, `s.length() - 3` is negative, causing `s.substring(...)` to throw `StringIndexOutOfBoundsException`. Production best practice: guard with `s.length() <= 3 ? s : s.substring(s.length() - 3)` (and check for `null`).",
    explanation: "Guard with s.length() <= 3 ? s : s.substring(s.length() - 3)."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Comparing char arrays with == or toString()",
    prompt: "Find the bug in this password log/check.",
    code: "boolean matches(char[] a, char[] b) {\n  return a.equals(b);\n}",
    fixCode: "boolean matches(char[] a, char[] b) {\n  return Arrays.equals(a, b);\n}",
    answer: "In simple terms: Java arrays don't compare their contents when you call `.equals()`—they only check if both variables point to the exact same array object. So two `char[]` arrays with identical characters return `false`. Technical detail: `char[]` inherits `Object.equals()` (reference identity) rather than overriding it for element-wise equality. Production best practice: use `Arrays.equals(a, b)` (or `MessageDigest.isEqual` on bytes for constant-time secret comparison).",
    explanation: "Use Arrays.equals(a, b) (or MessageDigest.isEqual for constant-time secret checks)."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Wrong Spring cache key ignoring parameter",
    prompt: "Why do different tenants receive each other's cached config?",
    code: "@Cacheable(value = \"config\", key = \"#region\")\npublic Config loadConfig(String tenantId, String region) {\n  return repo.findByTenantAndRegion(tenantId, region);\n}",
    fixCode: "@Cacheable(value = \"config\", key = \"#tenantId + ':' + #region\")\npublic Config loadConfig(String tenantId, String region) {\n  return repo.findByTenantAndRegion(tenantId, region);\n}",
    answer: "In simple terms: The cache key only uses `#region` and ignores `#tenantId`, so all customers in the same region share one cache entry. Tenant B ends up seeing Tenant A's private configuration! Technical detail: `@Cacheable(key = \"#region\")` omits `tenantId` from the cache key, causing cross-tenant cache poisoning whenever two tenants share a region. Production best practice: include all discriminating parameters in the key (`key = \"#tenantId + ':' + #region\"`).",
    explanation: "Include all differentiating params: `key = \"#tenantId + ':' + #region\"`."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Using Random instead of SecureRandom for tokens",
    prompt: "Find the cryptographic weakness in generating password reset tokens with java.util.Random().nextLong().",
    code: "String generateResetToken() {\n  return String.valueOf(new Random().nextLong());\n}",
    fixCode: "private static final SecureRandom SECURE_RANDOM = new SecureRandom();\n\nString generateResetToken() {\n  byte[] bytes = new byte[32];\n  SECURE_RANDOM.nextBytes(bytes);\n  return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);\n}",
    answer: "In simple terms: `java.util.Random` uses a predictable math formula, so if an attacker sees a few outputs they can guess future password-reset tokens. Security tokens must use a cryptographically strong generator. Technical detail: `java.util.Random` is a 48-bit linear congruential PRNG whose internal seed can be recovered from observed values, allowing attackers to predict reset tokens. Production best practice: use `java.security.SecureRandom` with at least 128–256 bits of URL-safe Base64 entropy.",
    explanation: "Use SecureRandom with at least 128–256 bits encoded via Base64.getUrlEncoder().withoutPadding()."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Unbounded in-memory cache OOM",
    prompt: "Why does this service run out of heap after 2 days?",
    code: "private final Map<String, byte[]> pdfCache = new ConcurrentHashMap<>();\npublic byte[] getPdf(String key) {\n  return pdfCache.computeIfAbsent(key, this::renderPdf);\n}",
    fixCode: "private final Cache<String, byte[]> pdfCache = Caffeine.newBuilder()\n    .maximumSize(500)\n    .expireAfterWrite(Duration.ofMinutes(30))\n    .build();\n\npublic byte[] getPdf(String key) {\n  return pdfCache.get(key, this::renderPdf);\n}",
    answer: "In simple terms: Storing generated PDFs in a `ConcurrentHashMap` with no size limit or expiration means the map grows forever until the server runs out of memory and crashes. Technical detail: `ConcurrentHashMap` has no eviction policy or TTL; unbounded `computeIfAbsent` retains `byte[]` payloads indefinitely on the heap until `OutOfMemoryError: Java heap space`. Production best practice: use a bounded cache with `maximumSize` and `expireAfterWrite` such as Caffeine or Redis.",
    explanation: "Use Caffeine with maximumSize() and expireAfterWrite() (or Redis for multi-node caching)."
  },
  {
    section: "find_bug", difficulty: "Medium",
    title: "Static field shadowing local bug with logger",
    prompt: "Find the subtle NPE or bug in equals() casting.",
    code: "@Override\npublic boolean equals(Object o) {\n  User other = (User) o;\n  return Objects.equals(this.id, other.id);\n}",
    fixCode: "@Override\npublic boolean equals(Object o) {\n  if (this == o) return true;\n  if (!(o instanceof User other)) return false;\n  return Objects.equals(this.id, other.id);\n}",
    answer: "In simple terms: Casting `o` straight to `User` assumes `o` is never `null` and is always a `User`. If someone passes `null` or another type, `equals()` crashes instead of simply returning `false`. Technical detail: Violates `Object.equals` contract: `o == null` causes `NullPointerException` on `other.id`, and a different class causes `ClassCastException` instead of returning `false`. Production best practice: check `if (this == o) return true; if (!(o instanceof User other)) return false;` (Java 16+ pattern matching).",
    explanation: "Check `if (this == o) return true; if (!(o instanceof User other)) return false;`."
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "Virtual thread pinning on synchronized I/O (JDK 21)",
    prompt: "Why does enabling virtual threads stall at ~8 concurrent requests on JDK 21?",
    code: "synchronized (lock) {\n  return jdbcTemplate.queryForObject(sql, String.class);\n}",
    fixCode: "private final ReentrantLock lock = new ReentrantLock();\n\nString fetchValue(String sql) {\n  lock.lock();\n  try {\n    return jdbcTemplate.queryForObject(sql, String.class);\n  } finally {\n    lock.unlock();\n  }\n}",
    answer: "In simple terms: On Java 21–23, doing slow database or network work inside a `synchronized` block glues the virtual thread to its underlying OS thread. With only ~8 carrier threads, concurrent requests quickly stall. Technical detail: In JDK 21–23, blocking I/O inside `synchronized` pins the virtual thread to its `ForkJoinPool` carrier platform thread, preventing unmounting and exhausting the carrier pool (resolved in JDK 24 via JEP 491). Production best practice: replace `synchronized` around I/O with `ReentrantLock`.",
    explanation: "Replace `synchronized` with `ReentrantLock` around blocking I/O on JDK 21."
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "Static memory leak via inner non-static class",
    prompt: "Why can the HeavyLoader instance and its 50MB buffer never be garbage collected while the Runnable lives?",
    code: "class HeavyLoader {\n  private final byte[] buffer = new byte[50_000_000];\n  Runnable task() {\n    return new Runnable() {\n      public void run() { System.out.println(\"done\"); }\n    };\n  }\n}",
    fixCode: "class HeavyLoader {\n  private final byte[] buffer = new byte[50_000_000];\n\n  private static final class DoneTask implements Runnable {\n    @Override\n    public void run() {\n      System.out.println(\"done\");\n    }\n  }\n\n  Runnable task() {\n    return new DoneTask();\n  }\n}",
    answer: "In simple terms: A non-static inner class (or anonymous `Runnable`) secretly keeps a hidden link back to the outer `HeavyLoader` object. Even if `HeavyLoader` is no longer needed, that hidden link keeps its 50MB buffer trapped in memory. Technical detail: Non-static inner/anonymous classes hold a synthetic `this$0` strong reference to the enclosing instance, preventing GC of `HeavyLoader` and its 50MB `buffer` for as long as the `Runnable` is reachable. Production best practice: use a `static` nested class or a non-capturing lambda so no outer `this` reference is retained.",
    explanation: "Make the Runnable a static nested class or non-capturing lambda."
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "Check-and-release lock bug in Redis/DB distributed lock",
    prompt: "Why might Thread A accidentally delete Thread B's lock?",
    code: "if (redis.setIfAbsent(\"job\", \"1\", Duration.ofSeconds(10))) {\n  try { runJob(); }\n  finally { redis.delete(\"job\"); }\n}",
    fixCode: "String ownerToken = UUID.randomUUID().toString();\nif (Boolean.TRUE.equals(redis.opsForValue().setIfAbsent(\"job\", ownerToken, Duration.ofSeconds(10)))) {\n  try {\n    runJob();\n  } finally {\n    String lua = \"if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end\";\n    redis.execute(new DefaultRedisScript<>(lua, Long.class), List.of(\"job\"), ownerToken);\n  }\n}",
    answer: "In simple terms: If `runJob()` takes 12 seconds, the 10-second lock expires and Thread B grabs the lock. When Thread A finishes at 12s, its `finally` block blindly deletes the key—accidentally wiping out Thread B's active lock! Technical detail: Naive `redis.delete(\"job\")` lacks ownership verification; after TTL expiration, Thread A deletes a lock key now owned by Thread B, allowing mutual exclusion failure. Production best practice: store a unique per-attempt token/UUID as the value and release only via an atomic Lua script checking `GET == token` before `DEL`.",
    explanation: "Store a unique random owner token and delete only if token matches via an atomic Redis Lua script (or use Redisson watchdog)."
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "Spring @Transactional with read-modify-write balance race",
    prompt: "Why can two concurrent withdrawals overdraw an account despite @Transactional?",
    code: "@Transactional\npublic void withdraw(Long id, BigDecimal amt) {\n  Account a = repo.findById(id).orElseThrow();\n  if (a.getBalance().compareTo(amt) < 0) throw new InsufficientFundsException();\n  a.setBalance(a.getBalance().subtract(amt));\n}",
    fixCode: "@Modifying\n@Query(\"UPDATE Account a SET a.balance = a.balance - :amt WHERE a.id = :id AND a.balance >= :amt\")\nint debitIfSufficient(@Param(\"id\") Long id, @Param(\"amt\") BigDecimal amt);\n\n@Transactional\npublic void withdraw(Long id, BigDecimal amt) {\n  if (repo.debitIfSufficient(id, amt) == 0) {\n    throw new InsufficientFundsException();\n  }\n}",
    answer: "In simple terms: Under default database rules, two concurrent withdrawals can both read a $100 balance at the same time and both think there's enough money. Both subtract and save, overdrawing the account! Technical detail: Under PostgreSQL's default `READ COMMITTED` isolation, concurrent transactions read the same committed snapshot (`100`), both pass the balance check, and the second `UPDATE` overwrites the first (lost update). Production best practice: use JPA `@Version` optimistic locking, `PESSIMISTIC_WRITE` (`SELECT ... FOR UPDATE`), or an atomic conditional `UPDATE ... WHERE balance >= :amt`.",
    explanation: "Add @Version optimistic locking, PESSIMISTIC_WRITE (SELECT FOR UPDATE), or an atomic conditional SQL UPDATE (`WHERE balance >= :amt`)."
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "CompletableFuture uncaught exception swallowed",
    prompt: "Why does nothing appear in logs when sendNotification fails?",
    code: "CompletableFuture.runAsync(() -> sendNotification(order));",
    fixCode: "CompletableFuture.runAsync(() -> sendNotification(order), ioExecutor)\n    .exceptionally(ex -> {\n      log.error(\"Failed to send notification for order {}\", order.getId(), ex);\n      return null;\n    });",
    answer: "In simple terms: Firing off a `CompletableFuture.runAsync()` without checking its result means any exception thrown inside is quietly tucked away inside the future object. Nothing gets logged, so failures vanish silently. Technical detail: Unhandled exceptions in `CompletableFuture` are captured into the future's completion state; without calling `join()`, `get()`, or attaching `exceptionally()`/`handle()`, errors are never surfaced or logged. Production best practice: attach `.exceptionally(ex -> { log.error(...); return null; })` to every fire-and-forget future.",
    explanation: "Attach `.exceptionally(ex -> { log.error(\"notify failed\", ex); return null; })`."
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "HashSet memory leak / unremovable element",
    prompt: "Why does set.remove(u) return false right after changing email?",
    code: "Set<User> set = new HashSet<>();\nUser u = new User(\"a@x.com\");\nset.add(u);\nu.setEmail(\"b@x.com\");\nboolean removed = set.remove(u);",
    fixCode: "// Remove BEFORE mutating fields used in equals()/hashCode(), or use an immutable key:\nSet<User> set = new HashSet<>();\nUser u = new User(\"a@x.com\");\nset.add(u);\n\nset.remove(u);\nu.setEmail(\"b@x.com\");\nset.add(u);",
    answer: "In simple terms: When you add `User` to a `HashSet`, it is filed in a bucket based on its email's hash code. Changing the email afterward changes the hash code, so `remove(u)` looks in the wrong bucket and fails to find or remove it. Technical detail: Mutating a field used in `hashCode()`/`equals()` while the object is stored in a `HashSet` breaks bucket lookup; `set.remove(u)` probes the new bucket and returns `false`, leaking the element in the set. Production best practice: make hash/equality fields immutable (`final` or Java `record`), or remove before mutating and re-add.",
    explanation: "Never mutate fields participating in equals()/hashCode() while an object is in a hash-based collection."
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "Unsafe publication without happens-before",
    prompt: "Why can reader threads loop forever or see stale state?",
    code: "class Runner {\n  private boolean stopped = false;\n  void stop() { stopped = true; }\n  void loop() { while (!stopped) { doWork(); } }\n}",
    fixCode: "class Runner {\n  private volatile boolean stopped = false;\n\n  void stop() {\n    stopped = true;\n  }\n\n  void loop() {\n    while (!stopped) {\n      doWork();\n    }\n  }\n}",
    answer: "In simple terms: Without `volatile`, the reader thread can cache `stopped` locally in the CPU and never notice when another thread sets it to `true`. As a result, the loop can keep spinning forever. Technical detail: Absent a happens-before edge (`volatile` or synchronization), HotSpot JIT hoists `!stopped` out of `while (!stopped)` into a register, making writes from `stop()` permanently invisible to the looping thread. Production best practice: declare `private volatile boolean stopped = false` or use `AtomicBoolean`.",
    explanation: "Declare `private volatile boolean stopped = false;` or use `AtomicBoolean`."
  },
  {
    section: "find_bug", difficulty: "Hard",
    title: "SubList holding reference to huge backing List",
    prompt: "Why does keeping a 10-element slice pin 10 million elements in heap?",
    code: "List<String> tiny = hugeListOfTenMillion.subList(0, 10);\nreturn tiny;",
    fixCode: "List<String> tiny = List.copyOf(\n    hugeListOfTenMillion.subList(0, Math.min(10, hugeListOfTenMillion.size()))\n);\nreturn tiny;",
    answer: "In simple terms: `subList(0, 10)` doesn't copy those 10 items—it returns a window into the original 10-million-item list. Keeping that tiny slice alive forces Java to keep all 10 million items in memory. Technical detail: `ArrayList.subList()` returns a view holding a strong reference to the parent `ArrayList` and its backing `Object[]`, preventing GC of the remaining 9,999,990 elements. Production best practice: copy the slice into a new list (`new ArrayList<>(hugeList.subList(0, 10))` or `.stream().limit(10).toList()`).",
    explanation: "Copy it out: `new ArrayList<>(hugeListOfTenMillion.subList(0, 10))` or `List.copyOf(...)`."
  },

  // ==================== FIX_CODE (74) ====================
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix null-safe String equality check",
    prompt: "Fix this role check so it handles null and dynamic strings safely.",
    code: "boolean canEdit(String role) {\n  return role.equals(\"EDITOR\");\n}",
    fixCode: "boolean canEdit(String role) {\n  return \"EDITOR\".equals(role);\n}",
    answer: "Invoke .equals() on the non-null literal constant \"EDITOR\" instead of the nullable variable.",
    explanation: "Calling .equals() on the nullable variable throws NullPointerException if role is null; reversing the receiver to the string literal guarantees null safety while comparing character contents instead of references."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix safe element removal during List iteration",
    prompt: "Refactor to remove blank entries without ConcurrentModificationException.",
    code: "void stripBlanks(List<String> lines) {\n  for (String line : lines) {\n    if (line.isBlank()) lines.remove(line);\n  }\n}",
    fixCode: "void stripBlanks(List<String> lines) {\n  lines.removeIf(line -> line == null || line.isBlank());\n}",
    answer: "Use Collection.removeIf() which safely mutates the list in a single O(n) pass.",
    explanation: "Direct list mutation during enhanced for-each iteration increments modCount and triggers ConcurrentModificationException; removeIf() uses the internal iterator/bulk compaction algorithm safely in O(n)."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix resource leak with try-with-resources",
    prompt: "Rewrite to guarantee the reader closes even if an exception occurs.",
    code: "String loadText(Path path) throws IOException {\n  BufferedReader br = Files.newBufferedReader(path);\n  String first = br.readLine();\n  br.close();\n  return first;\n}",
    fixCode: "String loadText(Path path) throws IOException {\n  try (BufferedReader br = Files.newBufferedReader(path)) {\n    return br.readLine();\n  }\n}",
    answer: "Declare AutoCloseable resources inside try(...) so close() always runs.",
    explanation: "Manual br.close() is skipped whenever readLine() throws an IOException, leaking OS file descriptors; try-with-resources invokes close() automatically on every exit path and records suppressed exceptions."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix O(n^2) String loop with StringBuilder",
    prompt: "Optimize this O(n^2) CSV row builder so it constructs the joined string in linear time.",
    code: "String toCsv(List<String> cols) {\n  String result = \"\";\n  for (int i = 0; i < cols.size(); i++) {\n    if (i > 0) result += \",\";\n    result += cols.get(i);\n  }\n  return result;\n}",
    fixCode: "String toCsv(List<String> cols) {\n  return String.join(\",\", cols);\n}",
    answer: "String.join uses StringJoiner/StringBuilder internally in O(n) time without intermediate string copies.",
    explanation: "Repeated += inside a loop allocates a new char/byte array on every iteration, yielding O(n^2) copying; String.join() delegates to StringJoiner/StringBuilder for a single linear O(n) pass."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix missing hashCode() with record",
    prompt: "Fix this broken Map key class cleanly using modern Java.",
    code: "class CacheKey {\n  final String tenant;\n  final Long id;\n  CacheKey(String tenant, Long id) { this.tenant = tenant; this.id = id; }\n  public boolean equals(Object o) {\n    return o instanceof CacheKey k && Objects.equals(tenant, k.tenant) && Objects.equals(id, k.id);\n  }\n}",
    fixCode: "record CacheKey(String tenant, Long id) {}",
    answer: "Java records automatically generate consistent equals(), hashCode(), and toString() with immutable fields.",
    explanation: "Overriding equals() without hashCode() breaks HashMap/HashSet bucket lookup contracts; declaring a Java record auto-generates consistent equals(), hashCode(), toString(), and final immutable fields."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix imprecise double money math",
    prompt: "Fix this invoice total calculation for exact decimal cents.",
    code: "double calcTotal(double unitPrice, int qty) {\n  return unitPrice * qty;\n}",
    fixCode: "BigDecimal calcTotal(BigDecimal unitPrice, int qty) {\n  return unitPrice.multiply(BigDecimal.valueOf(qty))\n      .setScale(2, RoundingMode.HALF_UP);\n}",
    answer: "Use BigDecimal with explicit scale and RoundingMode for monetary values.",
    explanation: "IEEE 754 binary floating point cannot represent base-10 fractions like 0.1 or 0.33 exactly, causing cent drift; BigDecimal stores exact decimal digits and RoundingMode makes rounding explicit."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix Integer reference comparison",
    prompt: "Fix equality check for boxed IDs >= 128.",
    code: "boolean sameOrder(Integer a, Integer b) {\n  return a == b;\n}",
    fixCode: "boolean sameOrder(Integer a, Integer b) {\n  return Objects.equals(a, b);\n}",
    answer: "Objects.equals handles both null safety and value comparison beyond the [-128, 127] cache.",
    explanation: "Using == on boxed Integer compares object identity, which only passes for [-128, 127] due to JVM caching; Objects.equals() handles nulls safely and compares numeric values across the full int range."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix Optional eager fallback evaluation",
    prompt: "Ensure loadDefault() only runs when the Optional is empty.",
    code: "String getSetting(Optional<String> opt) {\n  return opt.orElse(loadDefault());\n}",
    fixCode: "String getSetting(Optional<String> opt) {\n  return opt.orElseGet(this::loadDefault);\n}",
    answer: "orElseGet takes a lazy Supplier evaluated only when absent.",
    explanation: "orElse(loadDefault()) evaluates its argument eagerly before checking presence, wasting work or triggering side effects; orElseGet() defers invoking the Supplier until the Optional is actually empty."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix Stream double consumption",
    prompt: "Return both the count and filtered list without IllegalStateException.",
    code: "Stream<Order> paid = orders.stream().filter(Order::isPaid);\nlong n = paid.count();\nList<Order> list = paid.toList();",
    fixCode: "List<Order> list = orders.stream().filter(Order::isPaid).toList();\nlong n = list.size();",
    answer: "Collect once to a List and reuse its size().",
    explanation: "A Java Stream can only undergo one terminal operation; materializing the filtered elements into a List once lets you inspect size() and return the items without IllegalStateException."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix Arrays.asList fixed-size mutation",
    prompt: "Make this list mutable before adding an element.",
    code: "List<String> roles = Arrays.asList(\"USER\");\nroles.add(\"ADMIN\");",
    fixCode: "List<String> roles = new ArrayList<>(List.of(\"USER\"));\nroles.add(\"ADMIN\");",
    answer: "Wrap inside ArrayList to allow structural resizing.",
    explanation: "Arrays.asList() returns a fixed-size wrapper backed directly by the array, throwing UnsupportedOperationException on add()/remove(); copying into ArrayList enables dynamic resizing."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix unboxing NPE from Map.get()",
    prompt: "Return 0 safely when a key is missing.",
    code: "int getScore(Map<String, Integer> scores, String user) {\n  return scores.get(user);\n}",
    fixCode: "int getScore(Map<String, Integer> scores, String user) {\n  return scores.getOrDefault(user, 0);\n}",
    answer: "getOrDefault avoids returning null before primitive unboxing.",
    explanation: "Map.get() returns null when a key is absent, and assigning that null to primitive int triggers unboxing that throws NullPointerException; getOrDefault() substitutes a safe primitive fallback."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix discarded BigDecimal addition",
    prompt: "Fix this BigDecimal summation loop so it accurately accumulates every item instead of returning zero.",
    code: "BigDecimal total(List<BigDecimal> items) {\n  BigDecimal sum = BigDecimal.ZERO;\n  for (BigDecimal x : items) sum.add(x);\n  return sum;\n}",
    fixCode: "BigDecimal total(List<BigDecimal> items) {\n  return items.stream().reduce(BigDecimal.ZERO, BigDecimal::add);\n}",
    answer: "Reassign the immutable result of add() (or reduce with BigDecimal::add).",
    explanation: "BigDecimal is immutable, so sum.add(x) discards the newly computed object unless reassigned; reducing with BigDecimal::add accumulates the new instance cleanly on each element."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix week-year DateTimeFormatter pattern",
    prompt: "Fix the date formatting bug around late December.",
    code: "DateTimeFormatter fmt = DateTimeFormatter.ofPattern(\"YYYY-MM-dd\");",
    fixCode: "DateTimeFormatter fmt = DateTimeFormatter.ofPattern(\"yyyy-MM-dd\");",
    answer: "Lowercase yyyy formats calendar year instead of ISO week-based year YYYY.",
    explanation: "In DateTimeFormatter, uppercase YYYY represents the ISO week-based year rather than the calendar year, causing late-December dates to format as the following year; lowercase yyyy fixes this."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix defensive copy in immutable constructor",
    prompt: "Prevent callers from mutating internal list state.",
    code: "class Group {\n  private final List<String> members;\n  Group(List<String> members) { this.members = members; }\n  List<String> getMembers() { return members; }\n}",
    fixCode: "final class Group {\n  private final List<String> members;\n  Group(List<String> members) { this.members = List.copyOf(members); }\n  List<String> getMembers() { return members; }\n}",
    answer: "List.copyOf creates a truly immutable snapshot so external edits cannot mutate Group.",
    explanation: "Storing the caller’s List reference directly allows external mutations to corrupt internal object state; List.copyOf() creates an immutable snapshot disconnected from the caller’s mutable list."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix Optional.get() without presence check",
    prompt: "Return a domain exception instead of NoSuchElementException.",
    code: "User findOrFail(Long id) {\n  return repo.findById(id).get();\n}",
    fixCode: "User findOrFail(Long id) {\n  return repo.findById(id)\n      .orElseThrow(() -> new UserNotFoundException(id));\n}",
    answer: "Use orElseThrow with a meaningful domain exception.",
    explanation: "Calling bare Optional.get() throws a generic NoSuchElementException without debugging context; orElseThrow() pairs presence validation with a meaningful domain exception."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix unsafe array equality check",
    prompt: "Compare byte arrays by contents, not reference.",
    code: "boolean sameBytes(byte[] a, byte[] b) {\n  return a.equals(b);\n}",
    fixCode: "boolean sameBytes(byte[] a, byte[] b) {\n  return Arrays.equals(a, b);\n}",
    answer: "Use Arrays.equals (or MessageDigest.isEqual for cryptographic signatures).",
    explanation: "Java arrays inherit Object.equals(), which checks reference identity rather than element values; Arrays.equals() compares array lengths and contents element by element."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix binary search midpoint overflow",
    prompt: "Prevent int overflow on very large indices.",
    code: "int mid = (low + high) / 2;",
    fixCode: "int mid = low + (high - low) / 2;",
    answer: "Subtracting before dividing prevents exceeding Integer.MAX_VALUE.",
    explanation: "Adding low + high can overflow signed 32-bit int when both indices are large, yielding a negative midpoint; computing low + (high - low) / 2 keeps intermediate values within bounds."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix replaceAll regex escaping pitfall",
    prompt: "Fix this string normalization call so literal dots are replaced with underscores without regex matching.",
    code: "String normalized = version.replaceAll(\".\", \"_\");",
    fixCode: "String normalized = version.replace(\".\", \"_\");",
    answer: "String.replace performs literal substitution without regex metacharacter surprises.",
    explanation: "String.replaceAll() treats its first argument as a regex where \".\" matches every single character; String.replace() performs literal substring matching with no regex escaping traps."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix List.remove(int) ambiguity",
    prompt: "Remove the integer value 1, not index 1.",
    code: "List<Integer> ids = new ArrayList<>(List.of(10, 1, 20));\nids.remove(1);",
    fixCode: "List<Integer> ids = new ArrayList<>(List.of(10, 1, 20));\nids.remove(Integer.valueOf(1));",
    answer: "Boxing to Integer selects remove(Object) instead of remove(int index).",
    explanation: "List.remove() is overloaded for int index and Object value, so passing primitive 1 removes index 1; boxing to Integer.valueOf(1) dispatches to remove(Object) and deletes the value 1."
  },
  {
    section: "fix_code", difficulty: "Easy",
    title: "Fix manual null check chain with Optional",
    prompt: "Simplify this deeply nested null-check chain using Optional.map() to safely extract the customer city.",
    code: "String getCity(Order o) {\n  if (o != null && o.getCustomer() != null && o.getCustomer().getAddress() != null) {\n    return o.getCustomer().getAddress().getCity();\n  }\n  return \"N/A\";\n}",
    fixCode: "String getCity(Order o) {\n  return Optional.ofNullable(o)\n      .map(Order::getCustomer)\n      .map(Customer::getAddress)\n      .map(Address::getCity)\n      .orElse(\"N/A\");\n}",
    answer: "Chaining Optional.map keeps nested nullable traversal concise and safe.",
    explanation: "Deeply nested null checks obscure intent and risk missing a branch; Optional.map() short-circuits automatically on the first null step and finishes with a clear default via orElse()."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix field injection to constructor injection",
    prompt: "Refactor this Spring service for immutability and easy unit testing.",
    code: "@Service\npublic class OrderService {\n  @Autowired private OrderRepository repo;\n  @Autowired private PaymentClient payments;\n}",
    fixCode: "@Service\npublic class OrderService {\n  private final OrderRepository repo;\n  private final PaymentClient payments;\n\n  public OrderService(OrderRepository repo, PaymentClient payments) {\n    this.repo = repo;\n    this.payments = payments;\n  }\n}",
    answer: "Constructor injection enforces required dependencies, enables final fields, and eliminates reflection in tests.",
    explanation: "Field injection hides dependencies, prevents final fields, and requires reflection or a Spring context in tests; constructor injection enforces invariants at instantiation and enables pure unit testing."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix SimpleDateFormat thread-safety bug",
    prompt: "Make this singleton Spring date parser thread-safe.",
    code: "@Component\nclass DateHelper {\n  private final SimpleDateFormat fmt = new SimpleDateFormat(\"yyyy-MM-dd\");\n  Date parse(String s) throws ParseException { return fmt.parse(s); }\n}",
    fixCode: "@Component\nclass DateHelper {\n  private static final DateTimeFormatter FMT = DateTimeFormatter.ISO_LOCAL_DATE;\n  LocalDate parse(String s) { return LocalDate.parse(s, FMT); }\n}",
    answer: "DateTimeFormatter is immutable and thread-safe across all threads.",
    explanation: "SimpleDateFormat mutates an internal Calendar instance during parse()/format(), corrupting data under concurrent threads; DateTimeFormatter is completely immutable and safe to share as a static constant."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix ThreadLocal cleanup in Servlet Filter",
    prompt: "Prevent cross-request data leaks and memory retention in Tomcat.",
    code: "public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain)\n    throws IOException, ServletException {\n  TENANT.set(resolveTenant(req));\n  chain.doFilter(req, res);\n}",
    fixCode: "public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain)\n    throws IOException, ServletException {\n  TENANT.set(resolveTenant(req));\n  try {\n    chain.doFilter(req, res);\n  } finally {\n    TENANT.remove();\n  }\n}",
    answer: "Always remove ThreadLocal entries inside a finally block when returning pooled threads.",
    explanation: "Servlet containers reuse worker threads across HTTP requests, so unremoved ThreadLocal values leak both heap memory and the previous user’s tenant context; removing inside finally guarantees cleanup."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix volatile counter race with AtomicInteger",
    prompt: "Make increment() truly atomic without coarse locking.",
    code: "class RequestCounter {\n  private volatile int total = 0;\n  int next() { return ++total; }\n}",
    fixCode: "class RequestCounter {\n  private final AtomicInteger total = new AtomicInteger(0);\n  int next() { return total.incrementAndGet(); }\n}",
    answer: "AtomicInteger uses lock-free CAS to make increment-and-return atomic.",
    explanation: "The volatile keyword guarantees visibility but not atomicity for compound read-modify-write operations like ++total; AtomicInteger uses hardware CAS instructions for atomic lock-free increments."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix ReentrantLock unlock safety",
    prompt: "Ensure the lock releases even if writeData() throws.",
    code: "void write() {\n  lock.lock();\n  writeData();\n  lock.unlock();\n}",
    fixCode: "void write() {\n  lock.lock();\n  try {\n    writeData();\n  } finally {\n    lock.unlock();\n  }\n}",
    answer: "Acquire lock immediately outside try and always unlock inside finally.",
    explanation: "If writeData() throws a runtime exception, lock.unlock() is skipped and the ReentrantLock remains permanently held; placing unlock() in a finally block guarantees release on every exit path."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix ConcurrentHashMap compound increment",
    prompt: "Make this ConcurrentHashMap frequency counter atomic so concurrent increments never lose updates.",
    code: "void hit(ConcurrentHashMap<String, Integer> map, String key) {\n  Integer cur = map.get(key);\n  map.put(key, cur == null ? 1 : cur + 1);\n}",
    fixCode: "void hit(ConcurrentHashMap<String, Integer> map, String key) {\n  map.merge(key, 1, Integer::sum);\n}",
    answer: "merge() executes the read-modify-write atomically inside the bin lock.",
    explanation: "Calling get() followed by put() creates a race window where concurrent threads overwrite each other’s updates; ConcurrentHashMap.merge() performs the entire read-modify-write atomically inside one bin lock."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Spring @Transactional self-invocation",
    prompt: "Ensure saveAndAudit() always runs inside a new DB transaction.",
    code: "@Service\nclass InvoiceService {\n  public void issue(Invoice inv) {\n    saveAndAudit(inv);\n  }\n  @Transactional(propagation = Propagation.REQUIRES_NEW)\n  public void saveAndAudit(Invoice inv) { repo.save(inv); }\n}",
    fixCode: "@Service\nclass InvoiceService {\n  private final InvoiceWriter writer;\n  public InvoiceService(InvoiceWriter writer) { this.writer = writer; }\n  public void issue(Invoice inv) {\n    writer.saveAndAudit(inv);\n  }\n}\n\n@Service\nclass InvoiceWriter {\n  @Transactional(propagation = Propagation.REQUIRES_NEW)\n  public void saveAndAudit(Invoice inv) { repo.save(inv); }\n}",
    answer: "Moving the transactional method to another Spring bean routes calls through its AOP proxy.",
    explanation: "Spring applies @Transactional via runtime AOP proxies that cannot intercept internal `this.method()` calls; extracting saveAndAudit() into a separate bean routes the call through the proxy so REQUIRES_NEW takes effect."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix JPA N+1 query with @EntityGraph",
    prompt: "Fetch orders and their customers in one SQL query instead of N+1.",
    code: "public interface OrderRepo extends JpaRepository<Order, Long> {\n  List<Order> findByStatus(OrderStatus status);\n}",
    fixCode: "public interface OrderRepo extends JpaRepository<Order, Long> {\n  @EntityGraph(attributePaths = {\"customer\"})\n  List<Order> findByStatus(OrderStatus status);\n}",
    answer: "@EntityGraph instructs Hibernate to LEFT JOIN FETCH customer in the single SELECT.",
    explanation: "Without eager association fetching, reading order.getCustomer() triggers one extra SELECT per order; @EntityGraph adds a LEFT JOIN FETCH to the generated query so orders and customers load in one round trip."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix JPQL injection with bound parameters",
    prompt: "Eliminate JPQL injection in this user lookup.",
    code: "List<User> byEmail(String email) {\n  String q = \"SELECT u FROM User u WHERE u.email = '\" + email + \"'\";\n  return em.createQuery(q, User.class).getResultList();\n}",
    fixCode: "List<User> byEmail(String email) {\n  return em.createQuery(\"SELECT u FROM User u WHERE u.email = :email\", User.class)\n      .setParameter(\"email\", email)\n      .getResultList();\n}",
    answer: "Always bind dynamic input using named/positional parameters.",
    explanation: "Concatenating user input into JPQL allows attackers to alter query logic via injection; named parameters (:email) send the value separately from the query AST so input is always treated as data."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix AB-BA deadlock with canonical lock order",
    prompt: "Prevent deadlock when two threads transfer between accounts in opposite directions.",
    code: "void transfer(Account from, Account to, BigDecimal amt) {\n  synchronized (from) {\n    synchronized (to) {\n      from.debit(amt);\n      to.credit(amt);\n    }\n  }\n}",
    fixCode: "void transfer(Account from, Account to, BigDecimal amt) {\n  Account first = from.getId() < to.getId() ? from : to;\n  Account second = from.getId() < to.getId() ? to : from;\n  synchronized (first) {\n    synchronized (second) {\n      from.debit(amt);\n      to.credit(amt);\n    }\n  }\n}",
    answer: "Acquiring locks in deterministic ascending ID order breaks the circular-wait deadlock condition.",
    explanation: "Locking accounts in caller-supplied order lets two opposite transfers lock A then B vs B then A simultaneously (AB-BA deadlock); sorting locks by canonical ID eliminates circular wait."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix InterruptedException handling in worker",
    prompt: "Preserve thread interruption so executor shutdown completes cleanly.",
    code: "try {\n  process(queue.take());\n} catch (InterruptedException e) {\n  log.info(\"stopped\");\n}",
    fixCode: "try {\n  process(queue.take());\n} catch (InterruptedException e) {\n  Thread.currentThread().interrupt();\n  return;\n}",
    answer: "Restore the interrupt flag and exit the loop promptly.",
    explanation: "Catching InterruptedException automatically clears the thread’s interrupt status, hiding shutdown signals from callers and loops; calling Thread.currentThread().interrupt() restores the flag before exiting."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix wait() guard with while loop",
    prompt: "Protect against spurious wakeups and stolen items.",
    code: "synchronized (lock) {\n  if (buf.isEmpty()) lock.wait();\n  return buf.removeFirst();\n}",
    fixCode: "synchronized (lock) {\n  while (buf.isEmpty()) lock.wait();\n  return buf.removeFirst();\n}",
    answer: "Re-test the condition in a while loop every time wait() returns.",
    explanation: "Threads waiting on a monitor can wake up spuriously or after another consumer already drained the queue; re-checking the predicate in a while loop guarantees the invariant holds before proceeding."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Spring @Transactional checked exception rollback",
    prompt: "Ensure DB changes roll back even when IOException is thrown.",
    code: "@Transactional\npublic void importFile(Path p) throws IOException {\n  repo.save(new ImportLog(p));\n  parse(p); // throws IOException\n}",
    fixCode: "@Transactional(rollbackFor = Exception.class)\npublic void importFile(Path p) throws IOException {\n  repo.save(new ImportLog(p));\n  parse(p);\n}",
    answer: "rollbackFor = Exception.class overrides Spring's unchecked-only rollback default.",
    explanation: "By default, Spring’s @Transactional only rolls back on unchecked RuntimeException and Error, committing on checked IOException; specifying rollbackFor = Exception.class triggers rollback for checked exceptions too."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Spring Security matcher ordering",
    prompt: "Ensure /api/admin/** requires ADMIN while /api/public/** stays open.",
    code: "http.authorizeHttpRequests(auth -> auth\n  .requestMatchers(\"/api/**\").permitAll()\n  .requestMatchers(\"/api/admin/**\").hasRole(\"ADMIN\"));",
    fixCode: "http.authorizeHttpRequests(auth -> auth\n  .requestMatchers(\"/api/admin/**\").hasRole(\"ADMIN\")\n  .requestMatchers(\"/api/public/**\").permitAll()\n  .anyRequest().authenticated());",
    answer: "Place restrictive specific matchers before broad wildcards and default to authenticated().",
    explanation: "Spring Security applies the first matching requestMatcher in declaration order, so a broad /api/** permitAll rule shadows /api/admin/**; declaring specific restricted rules first enforces least-privilege access."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix parallelStream mutating shared ArrayList",
    prompt: "Refactor this parallel stream pipeline so transformed strings are collected safely without mutating ArrayList.",
    code: "List<String> out = new ArrayList<>();\nwords.parallelStream().map(String::toUpperCase).forEach(out::add);",
    fixCode: "List<String> out = words.parallelStream().map(String::toUpperCase).toList();",
    answer: "Use a thread-safe reduction/terminal collector instead of mutating external collections.",
    explanation: "Mutating an unsynchronized ArrayList inside parallelStream().forEach() causes lost updates, corrupted backing arrays, or exceptions; terminal collectors like .toList() merge thread-local buffers safely."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Collectors.toMap duplicate key crash",
    prompt: "Keep the newer User record if emails collide.",
    code: "Map<String, User> byEmail = users.stream()\n  .collect(Collectors.toMap(User::email, Function.identity()));",
    fixCode: "Map<String, User> byEmail = users.stream()\n  .collect(Collectors.toMap(User::email, Function.identity(), (oldU, newU) -> newU));",
    answer: "Provide a merge BinaryOperator to handle duplicate keys deterministically.",
    explanation: "Collectors.toMap() throws IllegalStateException whenever two stream elements map to the same key; supplying a merge lambda resolves duplicate emails deterministically."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix BigDecimal equality in validation",
    prompt: "Compare monetary amounts numerically regardless of trailing zeros.",
    code: "boolean exactMatch(BigDecimal paid, BigDecimal due) {\n  return paid.equals(due);\n}",
    fixCode: "boolean exactMatch(BigDecimal paid, BigDecimal due) {\n  return paid != null && due != null && paid.compareTo(due) == 0;\n}",
    answer: "compareTo ignores scale differences like 10.0 vs 10.00.",
    explanation: "BigDecimal.equals() considers scale significant, so 10.0 and 10.00 return false; compareTo() == 0 compares pure numeric value regardless of trailing zeros (with explicit null guards)."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Spring Boot controller mass assignment",
    prompt: "Replace entity binding with validated request/response DTO records.",
    code: "@PostMapping(\"/users\")\npublic User create(@RequestBody User user) {\n  return repo.save(user);\n}",
    fixCode: "@PostMapping(\"/users\")\npublic ResponseEntity<UserResponse> create(@Valid @RequestBody CreateUserRequest req) {\n  User saved = userService.register(req);\n  return ResponseEntity.status(HttpStatus.CREATED).body(UserResponse.from(saved));\n}",
    answer: "Separate input/output DTO records prevent mass assignment and password hash leakage.",
    explanation: "Binding HTTP JSON directly to a JPA entity allows attackers to overwrite privileged fields (mass assignment) and leaks internal columns like password hashes; dedicated DTO records enforce an explicit API boundary."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix nested DTO validation",
    prompt: "Ensure Address fields inside OrderRequest are validated.",
    code: "record OrderRequest(@NotBlank String sku, Address shipping) {}",
    fixCode: "record OrderRequest(@NotBlank String sku, @NotNull @Valid Address shipping) {}",
    answer: "Adding @Valid cascades Bean Validation into nested objects.",
    explanation: "Bean Validation only validates top-level fields unless instructed to recurse; adding @Valid on the nested Address field cascades all constraints inside Address during request binding."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix unbounded Executors.newFixedThreadPool",
    prompt: "Create a bounded ThreadPoolExecutor preventing OOM under bursts.",
    code: "ExecutorService pool = Executors.newFixedThreadPool(8);",
    fixCode: "ExecutorService pool = new ThreadPoolExecutor(\n    8, 8, 60L, TimeUnit.SECONDS,\n    new ArrayBlockingQueue<>(500),\n    new ThreadPoolExecutor.CallerRunsPolicy());",
    answer: "A bounded queue plus explicit RejectionPolicy enforces backpressure.",
    explanation: "Executors.newFixedThreadPool() uses an unbounded LinkedBlockingQueue that can accumulate millions of tasks and cause OOM; an explicit ArrayBlockingQueue with CallerRunsPolicy applies backpressure."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix path traversal vulnerability in file download",
    prompt: "Fix this file download helper to normalize paths and strictly confine reads inside baseDir.",
    code: "Path target = baseDir.resolve(userFile);\nreturn Files.readAllBytes(target);",
    fixCode: "Path base = baseDir.toAbsolutePath().normalize();\nPath target = base.resolve(userFile).normalize();\nif (!target.startsWith(base)) {\n  throw new SecurityException(\"invalid path\");\n}\nreturn Files.readAllBytes(target);",
    answer: "Normalize paths and verify target.startsWith(base) before opening.",
    explanation: "Resolving raw filenames allows \"../\" sequences to escape the upload directory; normalizing both paths and checking target.startsWith(base) blocks directory traversal attacks before file I/O."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix predictable token generation",
    prompt: "Replace Random with a cryptographically secure generator.",
    code: "String token() {\n  return Long.toHexString(new Random().nextLong());\n}",
    fixCode: "private static final SecureRandom RNG = new SecureRandom();\nString token() {\n  byte[] bytes = new byte[32];\n  RNG.nextBytes(bytes);\n  return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);\n}",
    answer: "SecureRandom provides 256 bits of CSPRNG entropy.",
    explanation: "java.util.Random uses a predictable linear congruential generator whose output can be reconstructed; SecureRandom draws cryptographically strong entropy suitable for bearer and reset tokens."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Spring @Cacheable tenant key collision",
    prompt: "Scope cache entries by both tenantId and userId.",
    code: "@Cacheable(value = \"profiles\", key = \"#userId\")\npublic Profile get(String tenantId, Long userId) { ... }",
    fixCode: "@Cacheable(value = \"profiles\", key = \"#tenantId + ':' + #userId\")\npublic Profile get(String tenantId, Long userId) { ... }",
    answer: "Include every argument affecting the result in the cache key.",
    explanation: "Omitting tenantId from the SpEL cache key causes all tenants requesting the same userId to share one cached entry; concatenating tenantId and userId isolates cache entries per tenant."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix HikariCP JDBC resource leak",
    prompt: "Refactor this raw JDBC lookup using try-with-resources so Connection, PreparedStatement, and ResultSet always close.",
    code: "Connection c = ds.getConnection();\nPreparedStatement ps = c.prepareStatement(\"SELECT name FROM users WHERE id = ?\");\nps.setLong(1, id);\nResultSet rs = ps.executeQuery();\nreturn rs.next() ? rs.getString(1) : null;",
    fixCode: "try (Connection c = ds.getConnection();\n     PreparedStatement ps = c.prepareStatement(\"SELECT name FROM users WHERE id = ?\")) {\n  ps.setLong(1, id);\n  try (ResultSet rs = ps.executeQuery()) {\n    return rs.next() ? rs.getString(1) : null;\n  }\n}",
    answer: "Nested try-with-resources returns the connection to HikariCP on all paths.",
    explanation: "Unclosed JDBC Connection, PreparedStatement, and ResultSet objects leak pooled connections until HikariCP times out; nested try-with-resources returns the connection cleanly on both normal and error paths."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix RestClient infinite timeout configuration",
    prompt: "Add explicit connect and read timeouts to Spring RestClient.",
    code: "@Bean\nRestClient restClient(RestClient.Builder builder) {\n  return builder.baseUrl(\"https://api.partner.io\").build();\n}",
    fixCode: "@Bean\nRestClient restClient(RestClient.Builder builder) {\n  var factory = new JdkClientHttpRequestFactory();\n  factory.setReadTimeout(Duration.ofSeconds(5));\n  return builder.baseUrl(\"https://api.partner.io\")\n      .requestFactory(factory)\n      .build();\n}",
    answer: "Configure an HTTP client request factory with bounded connect/read timeouts.",
    explanation: "Default HTTP clients can block indefinitely when a partner service hangs, exhausting server threads; setting bounded read/connect timeouts on the RequestFactory ensures fast failure and recovery."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix JPA dirty-check lost update with @Version",
    prompt: "Add optimistic locking to prevent silent overwrites.",
    code: "@Entity\npublic class Account {\n  @Id Long id;\n  BigDecimal balance;\n}",
    fixCode: "@Entity\npublic class Account {\n  @Id Long id;\n  BigDecimal balance;\n  @Version Long version;\n}",
    answer: "@Version appends WHERE version = ? to UPDATE statements, throwing OptimisticLockException on conflicts.",
    explanation: "Without concurrency control, two transactions can read and overwrite the same Account balance silently; @Version adds an optimistic version check to every UPDATE and fails conflicting writes."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Spring @Modifying L1 cache staleness",
    prompt: "Keep PersistenceContext coherent after a bulk JPQL update.",
    code: "@Modifying\n@Query(\"UPDATE Order o SET o.status = 'CANCELLED' WHERE o.expiresAt < :now\")\nint expireOld(Instant now);",
    fixCode: "@Modifying(flushAutomatically = true, clearAutomatically = true)\n@Query(\"UPDATE Order o SET o.status = 'CANCELLED' WHERE o.expiresAt < :now\")\nint expireOld(Instant now);",
    answer: "Flushing before and clearing after keeps managed entities synchronized with DB state.",
    explanation: "Bulk @Modifying JPQL executes directly against the database and bypasses Hibernate’s L1 persistence context; flushAutomatically and clearAutomatically keep in-memory entities consistent with DB rows."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix CompletableFuture running blocking I/O on commonPool",
    prompt: "Isolate blocking calls onto a dedicated executor with timeout.",
    code: "CompletableFuture<String> fetch() {\n  return CompletableFuture.supplyAsync(() -> callExternalApi());\n}",
    fixCode: "CompletableFuture<String> fetch(ExecutorService ioPool) {\n  return CompletableFuture.supplyAsync(() -> callExternalApi(), ioPool)\n      .orTimeout(3, TimeUnit.SECONDS);\n}",
    answer: "Pass a dedicated I/O pool (or virtual thread executor) and attach orTimeout().",
    explanation: "Omitting an executor on supplyAsync() steals threads from ForkJoinPool.commonPool(), starving unrelated CPU work; offloading to a dedicated I/O pool with orTimeout() isolates blocking latency."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix WebFlux blocking repository call",
    prompt: "Prevent blocking Netty event-loop threads when wrapping legacy JDBC.",
    code: "Mono<User> getUser(Long id) {\n  return Mono.justOrEmpty(jdbcRepo.findById(id));\n}",
    fixCode: "Mono<User> getUser(Long id) {\n  return Mono.fromCallable(() -> jdbcRepo.findById(id).orElse(null))\n      .subscribeOn(Schedulers.boundedElastic());\n}",
    answer: "Defer execution with fromCallable and offload onto boundedElastic (or migrate to R2DBC).",
    explanation: "Mono.justOrEmpty() invokes the blocking JDBC call eagerly on the Netty event-loop thread, collapsing reactive throughput; Mono.fromCallable() paired with boundedElastic defers and isolates the blocking work."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix double-checked locking missing volatile",
    prompt: "Make lazy singleton publication safe under the Java Memory Model.",
    code: "private static Registry instance;\nstatic Registry get() {\n  if (instance == null) {\n    synchronized (Registry.class) {\n      if (instance == null) instance = new Registry();\n    }\n  }\n  return instance;\n}",
    fixCode: "private static class Holder {\n  static final Registry INSTANCE = new Registry();\n}\nstatic Registry get() { return Holder.INSTANCE; }",
    answer: "Initialization-on-Demand Holder is lock-free, lazy, and eliminates volatile/DCL mistakes.",
    explanation: "Without volatile, instruction reordering under the JMM can expose a partially constructed singleton to other threads; the static Holder class guarantees safe, lock-free lazy initialization via classloading semantics."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix subList memory retention leak",
    prompt: "Copy out the small head slice without pinning the full 10M-element array.",
    code: "List<String> topTen(List<String> huge) {\n  return huge.subList(0, Math.min(10, huge.size()));\n}",
    fixCode: "List<String> topTen(List<String> huge) {\n  return List.copyOf(huge.subList(0, Math.min(10, huge.size())));\n}",
    answer: "List.copyOf detaches from the huge backing list so it can be garbage collected.",
    explanation: "List.subList() returns a live view holding a reference to the entire backing array, pinning millions of unused elements in memory; List.copyOf() copies only the top 10 elements into a compact detached list."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix null switch selector NPE",
    prompt: "Handle null cleanly inside a Java 21 switch expression.",
    code: "String tier(String code) {\n  return switch (code) {\n    case \"PRO\" -> \"paid\";\n    default -> \"free\";\n  };\n}",
    fixCode: "String tier(String code) {\n  return switch (code) {\n    case \"PRO\" -> \"paid\";\n    case null, default -> \"free\";\n  };\n}",
    answer: "Java 21 allows explicit `case null, default` inside switch.",
    explanation: "Classic Java switch throws NullPointerException before evaluating any branch if the selector is null; Java 21 supports an explicit `case null, default` arm to handle nulls cleanly."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Spring stateful singleton controller",
    prompt: "Remove mutable shared state from this REST controller.",
    code: "@RestController\nclass ReportCtrl {\n  private List<String> rows = new ArrayList<>();\n  @GetMapping(\"/rows\")\n  List<String> get(String q) {\n    rows.clear();\n    rows.addAll(repo.search(q));\n    return rows;\n  }\n}",
    fixCode: "@RestController\nclass ReportCtrl {\n  @GetMapping(\"/rows\")\n  List<String> get(@RequestParam String q) {\n    return repo.search(q);\n  }\n}",
    answer: "Keep request data strictly in local method variables so concurrent threads never collide.",
    explanation: "Spring controllers are singletons shared by all concurrent HTTP threads, so a mutable rows field lets simultaneous requests clear and overwrite each other’s data; returning the query result directly keeps the controller stateless."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Spring event firing before commit",
    prompt: "Ensure confirmation emails fire only if the DB transaction commits.",
    code: "@Transactional\npublic void placeOrder(Order o) {\n  orderRepo.save(o);\n  emailClient.sendConfirmation(o);\n}",
    fixCode: "@Transactional\npublic void placeOrder(Order o) {\n  orderRepo.save(o);\n  publisher.publishEvent(new OrderPlacedEvent(o.getId()));\n}\n\n@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)\npublic void onOrderPlaced(OrderPlacedEvent e) {\n  emailClient.sendConfirmation(e.orderId());\n}",
    answer: "@TransactionalEventListener(AFTER_COMMIT) prevents sending emails for rolled-back orders.",
    explanation: "Sending email directly inside @Transactional executes before commit, so users still receive confirmation emails if the transaction rolls back; @TransactionalEventListener(AFTER_COMMIT) fires only after durable commit."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix equals() contract null and type safety",
    prompt: "Fix the unsafe cast inside equals() so null values and unrelated types return false safely.",
    code: "@Override\npublic boolean equals(Object o) {\n  Product p = (Product) o;\n  return sku.equals(p.sku);\n}",
    fixCode: "@Override\npublic boolean equals(Object o) {\n  if (this == o) return true;\n  if (!(o instanceof Product p)) return false;\n  return Objects.equals(sku, p.sku);\n}",
    answer: "instanceof handles both null and mismatched types cleanly before casting.",
    explanation: "Blindly casting o to Product throws NullPointerException on null and ClassCastException on other types, violating equals(); pattern-matching instanceof safely handles both cases before field comparison."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix unclosed ExecutorService per request",
    prompt: "Use try-with-resources with a virtual thread executor on Java 21+.",
    code: "ExecutorService ex = Executors.newFixedThreadPool(4);\nList<Future<String>> fs = ex.invokeAll(tasks);\nreturn collect(fs);",
    fixCode: "try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {\n  List<Future<String>> fs = ex.invokeAll(tasks);\n  return collect(fs);\n}",
    answer: "Java 19+ ExecutorService implements AutoCloseable and shuts down gracefully on block exit.",
    explanation: "Creating a fixed thread pool per call without shutdown() leaks non-daemon threads until the JVM crashes; Java 19+ ExecutorService implements AutoCloseable so try-with-resources awaits completion and releases resources."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Lombok @Data on JPA Entity",
    prompt: "Make equals/hashCode/toString safe for Hibernate proxies and HashSets.",
    code: "@Data\n@Entity\nclass Customer {\n  @Id @GeneratedValue Long id;\n  String email;\n  @OneToMany(mappedBy = \"customer\") List<Order> orders;\n}",
    fixCode: "@Getter @Setter\n@NoArgsConstructor\n@Entity\nclass Customer {\n  @Id @GeneratedValue Long id;\n  String email;\n  @OneToMany(mappedBy = \"customer\") List<Order> orders;\n\n  @Override public boolean equals(Object o) {\n    if (this == o) return true;\n    if (!(o instanceof Customer c)) return false;\n    return id != null && id.equals(c.id);\n  }\n  @Override public int hashCode() { return getClass().hashCode(); }\n}",
    answer: "Avoids recursive toString/lazy loads and keeps hashCode stable across transient-to-managed transitions.",
    explanation: "Lombok @Data generates recursive equals/hashCode/toString over bidirectional JPA relations, causing StackOverflowError and broken HashSet keys; basing equals on non-null ID and hashCode on the class avoids lazy loads and mutation bugs."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix JPA pagination with JOIN FETCH (two-step)",
    prompt: "Refactor this Spring Data JPA query into a two-step lookup to eliminate HHH90003004 in-memory pagination.",
    code: "@Query(\"SELECT o FROM Order o JOIN FETCH o.items\")\nPage<Order> findAllWithItems(Pageable p);",
    fixCode: "@Query(\"SELECT o.id FROM Order o\")\nPage<Long> findIds(Pageable p);\n\n@Query(\"SELECT DISTINCT o FROM Order o LEFT JOIN FETCH o.items WHERE o.id IN :ids\")\nList<Order> findWithItemsByIds(@Param(\"ids\") List<Long> ids);",
    answer: "Paginate IDs in SQL first, then JOIN FETCH only the current page's rows.",
    explanation: "Combining Pageable with a collection JOIN FETCH causes Hibernate to fetch the entire table into RAM and slice in memory (HHH90003004); paginating IDs first and fetching items by IDs keeps SQL pagination exact."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix generic Stream reduce identity bug",
    prompt: "Fix parallel sum returning an inflated total.",
    code: "int total = prices.parallelStream().reduce(100, Integer::sum);",
    fixCode: "int total = 100 + prices.parallelStream().reduce(0, Integer::sum);",
    answer: "Keep the reduce identity strictly neutral (0 for addition) and apply the base offset outside.",
    explanation: "In parallel reduce(), the identity value is applied once per split partition, so using 100 inflates the sum by 100 per chunk; keeping the identity strictly neutral (0) and adding 100 once after reduction fixes the total."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Map.computeIfAbsent vs eager get/put",
    prompt: "Simplify list bucket creation without allocating unused ArrayLists.",
    code: "List<Order> list = byUser.get(userId);\nif (list == null) {\n  list = new ArrayList<>();\n  byUser.put(userId, list);\n}\nlist.add(order);",
    fixCode: "byUser.computeIfAbsent(userId, k -> new ArrayList<>()).add(order);",
    answer: "Single atomic lookup/create idiom (safe and clean on both HashMap and ConcurrentHashMap).",
    explanation: "Manual get/null-check/put duplicates lookups and risks race conditions on concurrent maps; computeIfAbsent() lazily constructs and inserts the ArrayList only when the key is missing in one concise operation."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix visibility of stop flag across threads",
    prompt: "Fix the visibility bug on the running flag so the worker thread immediately observes stop().",
    code: "class Poller {\n  private boolean running = true;\n  void stop() { running = false; }\n  void run() { while (running) poll(); }\n}",
    fixCode: "class Poller {\n  private final AtomicBoolean running = new AtomicBoolean(true);\n  void stop() { running.set(false); }\n  void run() { while (running.get()) poll(); }\n}",
    answer: "AtomicBoolean (or volatile boolean) establishes happens-before visibility across CPU cores.",
    explanation: "Without synchronization or volatile semantics, the JIT compiler may cache a plain boolean field in a register so stop() is never observed by the worker thread; AtomicBoolean establishes happens-before visibility."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix unbounded ConcurrentHashMap cache with Caffeine",
    prompt: "Prevent heap exhaustion by bounding size and TTL.",
    code: "Map<String, UserDto> cache = new ConcurrentHashMap<>();",
    fixCode: "Cache<String, UserDto> cache = Caffeine.newBuilder()\n    .maximumSize(10_000)\n    .expireAfterWrite(Duration.ofMinutes(15))\n    .build();",
    answer: "Caffeine enforces W-TinyLFU size eviction and TTL expiration safely.",
    explanation: "A plain ConcurrentHashMap grows without bound until OutOfMemoryError; Caffeine adds bounded capacity eviction (W-TinyLFU) and time-based expiration with high concurrent read throughput."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix empty catch swallowing IOException",
    prompt: "Handle failure visibly without hiding the root cause.",
    code: "try { writeReport(); } catch (IOException e) {}",
    fixCode: "try {\n  writeReport();\n} catch (IOException e) {\n  log.error(\"Failed to write report\", e);\n  throw new UncheckedIOException(\"Report export failed\", e);\n}",
    answer: "Preserve original exception cause and surface failure to logs/callers.",
    explanation: "An empty catch block hides I/O failures silently, making outages impossible to diagnose; logging with the full stack trace and rethrowing an UncheckedIOException preserves observability and root cause."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix fragile substring on short strings",
    prompt: "Avoid StringIndexOutOfBoundsException when input < 4 chars.",
    code: "String tail4(String s) { return s.substring(s.length() - 4); }",
    fixCode: "String tail4(String s) {\n  if (s == null || s.length() <= 4) return s == null ? \"\" : s;\n  return s.substring(s.length() - 4);\n}",
    answer: "Guard null and short lengths before computing negative start indices.",
    explanation: "Computing s.length() - 4 produces a negative start index on strings shorter than 4 characters, throwing StringIndexOutOfBoundsException; guarding null and short lengths makes the helper total."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix virtual thread pinning on JDK 21 synchronized I/O",
    prompt: "Replace synchronized with ReentrantLock so virtual threads unmount cleanly.",
    code: "synchronized (this) {\n  return callRemoteDb();\n}",
    fixCode: "private final ReentrantLock lock = new ReentrantLock();\n...\nlock.lock();\ntry {\n  return callRemoteDb();\n} finally {\n  lock.unlock();\n}",
    answer: "ReentrantLock allows virtual threads to unmount during blocking I/O on JDK 21–23.",
    explanation: "On JDK 21–23, holding a synchronized monitor across blocking JDBC/network I/O pins the virtual thread to its carrier OS thread and kills scalability; ReentrantLock lets the virtual thread unmount cleanly."
  },
  {
    section: "fix_code", difficulty: "Medium",
    title: "Fix Stream Collectors.toMap with null values",
    prompt: "Avoid NPE when mapping users whose nickname may be null.",
    code: "Map<Long, String> map = users.stream()\n  .collect(Collectors.toMap(User::getId, User::getNickname));",
    fixCode: "Map<Long, String> map = new HashMap<>();\nfor (User u : users) {\n  map.put(u.getId(), u.getNickname());\n}",
    answer: "HashMap.put accepts null values cleanly, unlike Collectors.toMap.",
    explanation: "Collectors.toMap() delegates to Map.merge(), which rejects null values with NullPointerException even when building a HashMap; populating a HashMap explicitly allows legitimate null nicknames."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix Structured Concurrency leak on parallel failure",
    prompt: "Cancel sibling RPCs immediately if one fails (Java 21+).",
    code: "Future<User> u = pool.submit(() -> loadUser(id));\nFuture<List<Order>> o = pool.submit(() -> loadOrders(id));\nreturn new Dashboard(u.get(), o.get());",
    fixCode: "try (var scope = new StructuredTaskScope.ShutdownOnFailure()) {\n  var u = scope.fork(() -> loadUser(id));\n  var o = scope.fork(() -> loadOrders(id));\n  scope.join().throwIfFailed();\n  return new Dashboard(u.get(), o.get());\n}",
    answer: "StructuredTaskScope cancels sibling subtasks automatically on failure and prevents thread leaks.",
    explanation: "Plain Future.get() blocks sequentially and leaves sibling RPCs running if the first call fails; StructuredTaskScope.ShutdownOnFailure cancels remaining subtasks automatically and keeps task lifetimes scoped."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix anonymous inner class outer reference leak",
    prompt: "Detach the scheduled task from retaining HeavyService's 100MB cache.",
    code: "class HeavyService {\n  private final byte[] big = new byte[100_000_000];\n  Runnable makePingTask() {\n    return new Runnable() {\n      public void run() { System.out.println(\"ping\"); }\n    };\n  }\n}",
    fixCode: "class HeavyService {\n  private final byte[] big = new byte[100_000_000];\n  private static final class PingTask implements Runnable {\n    public void run() { System.out.println(\"ping\"); }\n  }\n  Runnable makePingTask() { return new PingTask(); }\n}",
    answer: "A static nested class carries zero implicit reference to HeavyService.this.",
    explanation: "An anonymous inner Runnable holds an implicit strong reference to HeavyService.this, preventing GC of the 100MB byte array; converting it to a static nested class severs the outer reference."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix Redis distributed lock unsafe unlock",
    prompt: "Prevent releasing another node's lock after TTL expiration.",
    code: "redis.delete(\"lock:billing\");",
    fixCode: "String lua = \"if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end\";\nredis.execute(new DefaultRedisScript<>(lua, Long.class), List.of(\"lock:billing\"), ownerToken);",
    answer: "Atomic Lua compare-and-delete ensures only the current lock owner can release it.",
    explanation: "A bare redis.delete() can erase a different worker’s lock if the original owner stalled past the TTL; a Lua compare-and-delete script checks the owner token and deletes atomically in one Redis command."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix atomic conditional balance deduction in SQL/JPA",
    prompt: "Eliminate lost-update race without holding pessimistic locks across app code.",
    code: "@Transactional\npublic void debit(Long id, BigDecimal amt) {\n  Account a = repo.findById(id).orElseThrow();\n  if (a.getBalance().compareTo(amt) < 0) throw new InsufficientFundsException();\n  a.setBalance(a.getBalance().subtract(amt));\n}",
    fixCode: "@Modifying\n@Query(\"UPDATE Account a SET a.balance = a.balance - :amt WHERE a.id = :id AND a.balance >= :amt\")\nint tryDebit(@Param(\"id\") Long id, @Param(\"amt\") BigDecimal amt);\n\n@Transactional\npublic void debit(Long id, BigDecimal amt) {\n  if (repo.tryDebit(id, amt) == 0) throw new InsufficientFundsException();\n}",
    answer: "A single conditional UPDATE enforces atomicity inside PostgreSQL row locking with zero race.",
    explanation: "Reading balance in Java, checking it, and updating later suffers from lost updates under READ COMMITTED isolation; a single conditional UPDATE delegates the check-and-debit atomically to PostgreSQL’s row lock."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix CompletableFuture swallowed exception",
    prompt: "Log failures from async fire-and-forget notification tasks.",
    code: "CompletableFuture.runAsync(() -> sendWebhook(evt), ioPool);",
    fixCode: "CompletableFuture.runAsync(() -> sendWebhook(evt), ioPool)\n    .exceptionally(ex -> {\n      log.error(\"Webhook delivery failed for {}\", evt.id(), ex);\n      metrics.counter(\"webhook.failed\").increment();\n      return null;\n    });",
    answer: "Always attach exceptionally/whenComplete so async failures are observable.",
    explanation: "Unhandled exceptions inside fire-and-forget CompletableFutures are swallowed silently inside the discarded Future; attaching exceptionally() guarantees failures are logged and counted."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix constructor leaking `this` before final fields init",
    prompt: "Publish the listener safely only after construction finishes.",
    code: "class PriceListener {\n  private final BigDecimal threshold;\n  PriceListener(EventBus bus, BigDecimal threshold) {\n    bus.subscribe(this);\n    this.threshold = threshold;\n  }\n}",
    fixCode: "class PriceListener {\n  private final BigDecimal threshold;\n  private PriceListener(BigDecimal threshold) {\n    this.threshold = threshold;\n  }\n  static PriceListener register(EventBus bus, BigDecimal threshold) {\n    PriceListener listener = new PriceListener(threshold);\n    bus.subscribe(listener);\n    return listener;\n  }\n}",
    answer: "Static factory finishes constructing all final fields before publishing the reference.",
    explanation: "Passing `this` to EventBus inside the constructor exposes the object before final fields finish initializing; a static factory ensures construction completes completely before safe publication."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix StampedLock optimistic read validation fallback",
    prompt: "Safely read two coordinates without data tearing.",
    code: "double distance() {\n  return Math.hypot(x, y);\n}",
    fixCode: "double distance() {\n  long stamp = lock.tryOptimisticRead();\n  double cx = x, cy = y;\n  if (!lock.validate(stamp)) {\n    stamp = lock.readLock();\n    try { cx = x; cy = y; }\n    finally { lock.unlockRead(stamp); }\n  }\n  return Math.hypot(cx, cy);\n}",
    answer: "Validate the optimistic stamp after copying fields into locals; fall back to readLock on concurrent write.",
    explanation: "Optimistic reads can observe torn x/y coordinates if a writer updates mid-read; calling validate(stamp) detects concurrent writes and safely retries under a conventional readLock."
  },
  {
    section: "fix_code", difficulty: "Hard",
    title: "Fix ConcurrentHashMap recursive computeIfAbsent deadlock",
    prompt: "Avoid nesting computeIfAbsent inside another computeIfAbsent lambda.",
    code: "Integer resolve(String k) {\n  return map.computeIfAbsent(k, key -> map.computeIfAbsent(alias(key), this::load));\n}",
    fixCode: "Integer resolve(String k) {\n  String target = alias(k);\n  Integer val = map.computeIfAbsent(target, this::load);\n  map.putIfAbsent(k, val);\n  return val;\n}",
    answer: "Compute the dependency key outside the outer bin lock to prevent IllegalStateException/deadlock.",
    explanation: "Calling computeIfAbsent() recursively inside its own mapping lambda can throw IllegalStateException or deadlock across locked bins; resolving the alias key first avoids nested bin locking."
  },

  // ==================== LOGICAL (74) ====================
  ["logical","Easy","Prevent duplicate order submission on double-click","A user double-clicks 'Place Order' and two POST /orders requests reach your Spring Boot API simultaneously. How do you stop double charges?","Generate a client-side Idempotency-Key UUID per checkout attempt. Enforce a UNIQUE constraint on (tenant_id, idempotency_key) in PostgreSQL inside the same @Transactional block as order creation, returning the original response on duplicate keys."],
  ["logical","Easy","Choosing List vs Set vs Map for lookup service","You receive 50,000 blocked user IDs from DB every 5 minutes and check membership on every request. Which collection should you use?","Store them in an immutable Set<Long> (e.g., Set.copyOf(...)) swapped via AtomicReference for O(1) lock-free lookups, instead of scanning a List in O(n) per request."],
  ["logical","Easy","When to return 401 vs 403 in Spring Security","A logged-in standard USER calls DELETE /api/admin/users/5. Should Spring return 401 or 403?","Return 403 Forbidden because the caller IS authenticated (identity known) but lacks required role/permission. Return 401 Unauthorized only when credentials/JWT are missing, expired, or invalid."],
  ["logical","Easy","Validating query params vs path vars vs body","In Spring MVC, how do you reject an invalid negative page size or blank email cleanly?","Annotate the controller with @Validated for @RequestParam/@PathVariable constraints (@Min(1), @Max(100)), annotate DTO body params with @Valid, and map ConstraintViolationException and MethodArgumentNotValidException to 400 ProblemDetail in @RestControllerAdvice."],
  ["logical","Easy","Separating liveness and readiness probes","Your Spring Boot pod restarts repeatedly in Kubernetes whenever PostgreSQL hiccups briefly. Why?","Likely the liveness probe includes the DB health indicator! Configure Actuator so /actuator/health/liveness only checks JVM responsiveness (stops traffic restarts), while /actuator/health/readiness checks DB/broker connectivity (removes pod from Service routing until recovered)."],
  ["logical","Easy","Handling large CSV upload without OOM","A user uploads a 500MB CSV to your Spring controller and the container crashes with OutOfMemoryError. What changed?","Reading the entire MultipartFile into a byte[] or List<Row> exhausts heap. Stream the InputStream line-by-line (BufferedReader / OpenCSV iterator), validate and batch-insert 500 rows at a time, or better yet use pre-signed S3 upload + async batch worker."],
  ["logical","Easy","Why avoid business logic in Spring controllers","Why do senior engineers keep @RestController methods limited to ~10 lines?","Controllers should only parse HTTP input, trigger validation, delegate to @Service, and format ResponseEntity/DTOs. Keeping business logic in services makes it reusable from Kafka consumers/@Scheduled jobs and testable without MockMvc."],
  ["logical","Easy","Handling external config secrets in Spring Boot","How should database passwords and API keys be supplied to Spring Boot in production?","Never commit them to application.yml. Inject them at runtime via environment variables, Kubernetes Secrets, AWS Secrets Manager, or HashiCorp Vault, keeping application.yml populated only with ${DB_PASSWORD} placeholders."],
  ["logical","Easy","Debugging bean creation failure at startup","Spring Boot crashes on startup with NoSuchBeanDefinitionException for PaymentService. How do you triage it?","Check component scanning package root (@SpringBootApplication placement), verify @Service/@Component stereotype is present, check @Profile/@Conditional annotations, and run with --debug to inspect the ConditionEvaluationReport."],
  ["logical","Easy","Avoiding null checks with empty collections","A repository returns null when no orders match a customer, causing NPEs across callers. How do you fix the API design?","Always return Collections.emptyList() / List.of() instead of null for collection return types (and Spring Data JPA already does this automatically). Reserve Optional<T> for single-value lookups."],
  ["logical","Easy","Designing retry safety for email sending","A scheduled job sends weekly digest emails and occasionally crashes halfway through. How do you avoid spamming users twice?","Persist a digest_delivery row with UNIQUE(user_id, week_key) and status PENDING/SENT before/after sending, resuming only unsent rows on restart."],
  ["logical","Easy","Choosing LocalDate vs LocalDateTime vs Instant","How do you pick the right java.time type for a user's birthday, a scheduled alarm, and an order created_at timestamp?","Birthday: LocalDate (no time or zone). Order created_at: Instant (exact UTC point in time). Recurring local meeting alarm: ZonedDateTime (needs zone rules for DST)."],
  ["logical","Easy","Fixing slow unit test suite in Spring Boot","Your team's CI takes 18 minutes because every unit test uses @SpringBootTest. How do you cut it under 2 minutes?","Use pure JUnit 5 + Mockito (@ExtendWith(MockitoExtension.class)) for business logic unit tests, test slices (@WebMvcTest, @DataJpaTest) for layer tests, and reserve @SpringBootTest with context caching for a small set of end-to-end flows."],
  ["logical","Easy","Structuring API versioning in Spring MVC","You must make a breaking JSON field change on /api/orders used by older mobile apps. How do you roll it out safely?","Introduce /api/v2/orders alongside /api/v1/orders (or content-type/header versioning) keeping shared domain services behind thin versioned DTO mappers, emit deprecation headers on v1, and monitor v1 traffic until safe to sunset."],
  ["logical","Easy","When to use @Async vs Kafka","Should an order-confirmation PDF generation job use Spring @Async or a message broker like Kafka/SQS?","@Async is in-memory—if the pod restarts or crashes mid-execution, the job is lost forever with no retries or DLQ. Use Kafka/SQS/RabbitMQ for any durable work that must survive restarts or scale independently."],
  ["logical","Medium","Spring Boot pod memory exceeds heap (-Xmx) and gets OOMKilled","You set -Xmx2g inside a 2.5GB Kubernetes container, yet K8s still OOMKills the pod (exit 137). What consumes the extra memory?","JVM total memory = Heap + Metaspace (classes/proxies) + Thread stacks (threads × ~1MB) + Direct ByteBuffers (Netty/NIO) + CodeCache + GC overhead + native libs. Leave ~25–35% headroom or use -XX:MaxRAMPercentage=70.0 and profile with Native Memory Tracking (NMT)."],
  ["logical","Medium","Diagnosing HikariCP Connection is not available timeouts","Production logs suddenly show 'HikariPool-1 - Connection is not available, request timed out after 30000ms'. Walk through your investigation.","Enable leakDetectionThreshold (e.g., 5s) to catch unclosed connections; check if external HTTP calls or slow CPU work run inside @Transactional; inspect pg_stat_activity for long-running queries or lock waits; confirm open-in-view=false; verify pool size matches DB capacity (usually 10–30, NOT 200!)."],
  ["logical","Medium","Debugging sudden GC pause spikes in Java","p99 latency jumps to 1.5s every few minutes while CPU averages 35%. How do you confirm and fix GC pauses?","Enable unified GC logs (-Xlog:gc*:stdout:time,uptime,level,tags) and capture JFR (Java Flight Recorder). Inspect young vs old pause reasons, allocation rate (heap dumps / flamegraphs), check for humongous allocations in G1GC, reduce churn (e.g., DTO/buffer reuse), or evaluate generational ZGC (Java 21+)."],
  ["logical","Medium","Why increasing Tomcat threads made latency WORSE","An engineer raised server.tomcat.threads.max from 200 to 1,000 during a DB slowdown and outages worsened. Explain why.","More concurrent threads saturate the fixed DB connection pool (e.g., 20) and amplify lock contention, context switching, and queue delay (Little's Law), consuming extra RAM and causing cascading timeouts. Add timeouts, shed load early, and fix the bottleneck query instead."],
  ["logical","Medium","Preventing cache stampede on hot Redis key","When the homepage product-catalog key expires in Redis, 2,000 concurrent Spring requests hit PostgreSQL simultaneously. How do you stop it?","Use jittered TTLs (avoid mass simultaneous expiry), background refresh-ahead before TTL expires, singleflight / distributed lock per key, or serve slightly stale data while one thread recomputes (probabilistic early expiration)."],
  ["logical","Medium","Fixing high CPU in a live Spring Boot container","One Kubernetes pod is pinned at 100% CPU while siblings sit at 20%. How do you diagnose it without restarting?","Run `top -H -p <pid>` to find hot OS thread IDs, capture thread dumps (`jcmd <pid> Thread.print`) or attach async-profiler/JFR for 30s to generate a CPU flamegraph matching the hot TID (hex) to the exact Java stack trace (regex backtracking, spin loop, tight GC, or hot serialization)."],
  ["logical","Medium","Zero-downtime Flyway schema migration","You need to rename column `full_name` to `display_name` on a 50M-row table with 10 rolling Spring Boot pods. How?","Use expand-and-contract across releases: 1) Add nullable `display_name` via Flyway; 2) Deploy code dual-writing both columns and reading `COALESCE(display_name, full_name)`; 3) Backfill old rows in small batched updates; 4) Switch reads to `display_name` and drop old column in a later deploy."],
  ["logical","Medium","Making Kafka consumer idempotent in Spring","Your @KafkaListener crashes right after writing to PostgreSQL but before committing the Kafka offset, causing redelivery. How do you stay consistent?","At-least-once delivery is normal. Record processed event_id inside a processed_events table with UNIQUE(event_id) in the same @Transactional block as the business update—if insert conflicts on redelivery, skip business logic and ack cleanly."],
  ["logical","Medium","Isolating poison-pill messages in Spring Kafka","One malformed JSON event stalls a Kafka partition endlessly because the consumer keeps throwing and retrying. How do you handle it?","Configure DefaultErrorHandler with FixedBackOff/ExponentialBackOff (e.g., 3 retries) paired with DeadLetterPublishingRecoverer forwarding unrecoverable messages to `<topic>.DLT` (never retry deserialization bugs forever!)."],
  ["logical","Medium","Preventing distributed cron duplication across replicas","Your Spring Boot service scales from 1 to 4 pods and the @Scheduled billing invoice job now charges customers 4 times. Fix it.","Use ShedLock (backed by PostgreSQL/Redis) to acquire a time-bounded distributed lock around the @Scheduled method, or move the trigger to a single Kubernetes CronJob / SQS job queue with idempotency keys."],
  ["logical","Medium","Designing multi-tier rate limiting for B2B SaaS","Free tenants get 60 req/min while Enterprise tenants get 5,000 req/min across 8 Spring Boot pods. How do you implement it?","Store per-tenant token bucket or sliding-window state in Redis using an atomic Lua script (or Bucket4j-Redis) invoked from a Spring interceptor/Gateway filter, keyed by authenticated tenant_id + tier limit, returning 429 with Retry-After and fail-open/closed policy if Redis blips."],
  ["logical","Medium","Debugging Spring Boot startup slowing from 5s to 45s","Startup time exploded after adding several libraries. How do you pinpoint the slow bean initialization?","Enable Spring Boot startup actuator telemetry (`BufferingApplicationStartup`) or debug logs for BeanPostProcessors, check if Hibernate schema validation (`ddl-auto=validate`) or eager HTTP calls run inside @PostConstruct, and consider CDS (AppCDS) or lazy initialization for non-critical beans."],
  ["logical","Medium","Avoiding holding DB transactions open during HTTP calls","A checkout method calls Stripe inside @Transactional. During a Stripe outage, your entire app stops serving read-only endpoints. Why?","Each Stripe call holds a HikariCP connection idle for 30s waiting on the network. After 10–20 concurrent checkouts, the DB pool empties and starves unrelated reads. Split it: commit PENDING order -> call Stripe with idempotency key (outside tx) -> commit PAID/FAILED."],
  ["logical","Medium","Handling partial failure in Spring aggregator endpoint","Your dashboard endpoint fetches Profile (required), Recent Orders (optional), and Recommendations (optional) in parallel. How should failure degrade?","Fan out with CompletableFuture (or StructuredTaskScope) on bounded executor with per-call timeouts (e.g., 800ms). Fail fast only if Profile fails; attach `.exceptionally()` fallbacks returning empty lists + `partial: true` flag for Orders/Recommendations."],
  ["logical","Medium","Resolving stale reads after write with read replicas","After updating their profile (hits primary Postgres), a user immediately refreshes and sees old data (hits read replica). How do you solve it?","Route read-after-write queries for the mutating user to the primary DB for a short stickiness window (e.g., 2–5s via Redis flag or replication LSN tracking), or return the updated entity directly from the PUT response so the UI updates optimistically."],
  ["logical","Medium","Choosing Spring WebFlux vs Virtual Threads","Your team is building a new high-concurrency I/O microservice talking to PostgreSQL and REST APIs. Should you pick WebFlux or Spring MVC + Java 21 Virtual Threads?","Prefer Spring MVC + Virtual Threads for standard imperative readability, easier stack traces, full JDBC/JPA compatibility, and comparable I/O scalability. Choose WebFlux mainly when streaming/backpressure end-to-end or using reactive ecosystems already."],
  ["logical","Medium","Detecting slow SQL queries in Spring Boot","Your /search endpoint p95 jumped from 40ms to 1.8s after table growth. How do you diagnose it?","Correlate request trace spans (Micrometer/OTel) to SQL statements; check Hibernate query count (N+1?); run EXPLAIN (ANALYZE, BUFFERS) in PostgreSQL looking for Seq Scans, missing composite indexes, or OFFSET pagination scans."],
  ["logical","Medium","Securing JWT revocation before expiry","Your stateless JWTs last 1 hour, but an employee gets fired immediately. How do you revoke access right away?","Keep access tokens short-lived (5–15 min) paired with revocable refresh tokens stored in DB/Redis. For instant revocation, maintain a small Redis denylist keyed by token `jti` (or user `token_version` epoch) with TTL equal to remaining access token lifetime."],
  ["logical","Medium","Avoiding lost updates in inventory reservation","100 shoppers simultaneously try to buy the last 5 units of a flash-sale item on Spring Boot. How do you guarantee zero overselling?","Use an atomic SQL UPDATE: `UPDATE inventory SET qty = qty - :n WHERE sku = :sku AND qty >= :n` checking affected row count == 1 (or Redis Lua atomic decrement backed by DB ledger reconciliation). Never do read-check-save without locking."],
  ["logical","Medium","Implementing soft deletes with unique email constraint","Deleted users cannot re-register with the same email because of UNIQUE(email). How do you fix it cleanly?","Use a PostgreSQL partial unique index: `CREATE UNIQUE INDEX ux_users_active_email ON users(email) WHERE deleted_at IS NULL;`—allows re-registration while enforcing uniqueness among active accounts."],
  ["logical","Medium","Preventing Spring Batch/job memory growth","An overnight job updates 2 million JPA entities and dies with OOM after 400k rows. Why?","Hibernate's L1 cache (PersistenceContext) retains strong references to every loaded/saved entity until the transaction ends. Process in chunks of 500–1,000 rows calling `entityManager.flush()` and `entityManager.clear()` after each chunk (or use JdbcClient/Spring Batch)."],
  ["logical","Medium","Troubleshooting Intermittent 502 Bad Gateway behind ALB","Clients get occasional 502s right after scaling or under light load with Spring Boot behind AWS ALB. What is a classic Java cause?","Keep-alive timeout race! If Tomcat's `keep-alive-timeout` (default 60s) is shorter than ALB's idle timeout, Tomcat closes the socket right as ALB forwards a new request on it. Set Tomcat's keep-alive slightly LONGER than the load balancer's idle timeout."],
  ["logical","Medium","Safely logging request/response bodies","Your team wants to log HTTP request payloads in a Spring filter for debugging. What risks must you prevent?","1) Reading `req.getInputStream()` consumes it—controllers will fail with empty body unless wrapped in ContentCachingRequestWrapper. 2) Mask passwords, card numbers, JWTs, and PII. 3) Cap logged byte length so huge uploads don't spike RAM or log costs."],
  ["logical","Medium","Handling clock skew across distributed Java nodes","Two Spring Boot instances generate timestamps to order financial ledger events and occasionally swap order. How do you fix it?","Never rely solely on app-server wall clocks (`Instant.now()`). Use PostgreSQL sequence/BIGSERIAL or DB-assigned timestamps for authoritative event ordering, or ULID/Snowflake/logical version counters per aggregate."],
  ["logical","Medium","Diagnosing thread deadlock in production JVM","A Spring Boot app stops serving requests while CPU drops near 0%. How do you inspect it?","Capture a thread dump via `jcmd <pid> Thread.print` (or `/actuator/threaddump`). Look for `Found one Java-level deadlock:` section listing exact threads, monitors/locks held, and waiting stack frames."],
  ["logical","Medium","Why @MockBean slowed down Spring integration tests","Your integration test suite suddenly boots the full Spring context 15 times instead of once. Why?","Every distinct test context configuration—including adding different @MockitoBean / @MockBean or @TestPropertySource definitions—breaks Spring TestContext caching and triggers a full restart. Standardize mocks in a shared base config or test slice."],
  ["logical","Medium","Handling cascading microservice failure","Service A calls B which calls C. When C slows from 20ms to 10s, A crashes too. Design the fix.","Enforce strict timeout budgets (deadline propagation), bounded connection/thread pools (Bulkhead), Resilience4j CircuitBreaker failing fast to cached/degraded defaults, and bounded retries with jitter only on idempotent reads."],
  ["logical","Medium","Preventing Spring Data JPA accidental full-table loads","A junior dev wrote `orderRepo.findAll()` to compute total revenue. What happens at 10M rows and how do you fix it?","Loads 10M entities into JVM heap -> OOM. Push aggregation into SQL: `@Query(\"SELECT COALESCE(SUM(o.total), 0) FROM Order o WHERE o.status = :status\")` returning a single BigDecimal."],
  ["logical","Medium","Ensuring atomic multi-step file upload + DB record","A service saves an object to S3 and writes metadata to PostgreSQL. Either step may fail. How do you keep them consistent?","Upload to S3 under a unique key first, then insert DB row (if DB fails, enqueue async S3 delete or rely on lifecycle rule sweeping unreferenced pending keys), OR write DB row with status PENDING -> client uploads via pre-signed URL -> S3 event confirms READY."],
  ["logical","Medium","Testing optimistic lock conflicts reliably","How do you prove your @Version optimistic lock works inside a JUnit 5 integration test?","Run two threads coordinated with a CountDownLatch reading the same entity version, pause until both have read, release both to update inside separate transactions, and assert exactly one succeeds while the other throws ObjectOptimisticLockingFailureException."],
  ["logical","Medium","Diagnosing slow JSON serialization in Spring MVC","Your API fetches rows from DB in 15ms but takes 400ms to return HTTP 200. Where did the time go?","Check Jackson serializing giant nested object graphs or triggering lazy JPA relations (if OSIV is on), unnecessary pretty-printing, unindexed huge arrays without pagination, or blocking gzip compression. Profile with JFR and project directly to flat DTOs."],
  ["logical","Medium","Handling timezone DST transitions in @Scheduled","A Spring cron job scheduled at `02:30` daily skips a day in March and runs twice in November. Why?","Local daylight saving time springs forward (skipping 02:30) and falls back (repeating 02:30). Always schedule server cron jobs explicitly in UTC (`zone = \"UTC\"`)."],
  ["logical","Medium","Choosing Redis cache vs local Caffeine cache","Your Spring Boot service runs on 10 pods and needs fast lookup of country codes (250 rows, changes monthly) vs user sessions. Where should each live?","Country codes: local Caffeine cache in each pod (sub-microsecond, zero network hop, refresh periodically). User sessions / shared rate limits: Redis (consistent across all 10 pods). Hybrid L1 (Caffeine) + L2 (Redis pub/sub invalidation) works for hot semi-static data."],
  ["logical","Medium","Designing graceful shutdown for Kafka + HTTP","During Kubernetes rolling deploys, users see 500s and Kafka consumers reprocess mid-flight batches. Configure shutdown properly.","Set `server.shutdown=graceful`, `spring.lifecycle.timeout-per-shutdown-phase=25s`, Kubernetes `terminationGracePeriodSeconds: 30+`, and a `preStop` sleep (~5s) so Ingress/Service stops routing new traffic while in-flight HTTP and Kafka records finish cleanly."],
  ["logical","Medium","Preventing cross-tenant data leak in SaaS JPA app","One developer forgot `AND tenant_id = :tid` in a custom repository query and leaked data. How do you protect systematically?","Enforce defense in depth: combine Hibernate `@Filter` (or multi-tenant session resolver) with PostgreSQL Row-Level Security (RLS) setting `SET LOCAL app.tenant_id` on every transaction checkout so even a forgotten WHERE clause cannot cross tenants."],
  ["logical","Medium","Choosing BigDecimal rounding mode for billing","Your invoice splits $10.00 across 3 equal seats ($3.33 each = $9.99). Where did the missing penny go?","Document and consistently apply HALF_UP/HALF_EVEN per line, and assign any rounding remainder (penny allocation algorithm) deterministically to the first/last line so line items ALWAYS sum strictly to the invoice total."],
  ["logical","Medium","Debugging duplicate Spring events in multi-instance app","Adding an audit listener works locally but fires properly once per pod or misses events after crash. Clarify the boundary.","Spring ApplicationEvent is strictly in-process (same JVM). For cross-service or durable delivery across pods, use the Transactional Outbox pattern with Kafka/SQS/RabbitMQ."],
  ["logical","Medium","Troubleshooting CORS errors only in browser (not curl)","Your Spring Boot API works fine in Postman/curl, but the React frontend gets blocked by CORS on PUT requests. Why?","curl ignores Same-Origin Policy. Browsers send an OPTIONS preflight request before PUT/Authorization headers; ensure Spring Security enables `.cors(Customizer.withDefaults())` and permits preflight OPTIONS with explicit allowed origins (never `*` with credentials)."],
  ["logical","Medium","Reducing database round trips on bulk user lookup","An endpoint enriches 500 feed items with author avatars by calling `userRepo.findById(id)` in a loop. Optimize it.","Collect distinct author IDs into a Set, execute one `userRepo.findAllById(ids)` (IN query returning a Map<Long, UserSummary>), and map items in memory—reducing 500 DB round-trips to 1."],
  ["logical","Medium","Managing feature-flag rollback without redeploy","A new checkout discount calculation causes rounding errors for 2% of orders right after launch. How do you respond?","Flip the feature flag off immediately to restore the proven old path, alert/inspect affected order IDs for reconciliation, add a regression unit test covering the edge case, fix and re-roll gradually (1% -> 10% -> 100%)."],
  ["logical","Medium","Avoiding excessive Jackson ObjectMapper creation","A helper method instantiates `new ObjectMapper()` on every Kafka message parsed. What goes wrong?","Creating ObjectMapper repeatedly is expensive (class introspection/serializer caches) and spikes CPU/GC. Inject Spring's shared immutable/configured `ObjectMapper` bean (thread-safe after configuration)."],
  ["logical","Medium","Securing actuator endpoints in production","A security scan flags `/actuator/env` and `/actuator/heapdump` reachable externally. What do you do?","Expose only `health,info,prometheus` publicly/internally (`management.endpoints.web.exposure.include`), move management endpoints to a private port (`management.server.port=9091`) blocked from Ingress, and mask sensitive env properties."],
  ["logical","Medium","Handling flaky Testcontainers CI runs","Tests pass locally but occasionally fail in CI because Postgres takes slightly longer to accept connections. Fix it.","Do not use fixed `Thread.sleep()`. Rely on Testcontainers' built-in WaitStrategy (`forListeningPort()` / JDBC readiness check) and ensure CI Docker daemon has sufficient memory/CPU limits and container reuse is disabled for isolation."],
  ["logical","Medium","Fixing inconsistent pagination duplicates","Users scrolling page 2 of a live newsfeed see the same post they already saw on page 1. Why?","OFFSET pagination shifts row positions whenever new posts are inserted at the top. Switch to keyset (cursor) pagination anchored on `(created_at, id)`."],
  ["logical","Medium","Deciding between String UUID vs UUID binary vs BIGSERIAL","Your team debates primary keys for a new 500M-row Spring Data JPA orders table. Compare tradeoffs.","BIGSERIAL/IDENTITY is tiny (8 bytes), fast B-tree sequential inserts (no index fragmentation), but leaks counts and can't be generated offline. Random UUIDv4 strings bloat indexes and fragment B-trees. UUIDv7 (time-ordered, stored as native PostgreSQL `uuid` 16 bytes) gives global uniqueness + good index locality!"],
  ["logical","Medium","Debugging missing MDC traceId in async Spring logs","HTTP logs include `traceId=abc`, but logs inside `@Async` or `CompletableFuture` show `traceId=`. Fix it.","MDC is ThreadLocal-based and does not cross thread boundaries automatically. Configure a `TaskDecorator` copying/clearing MDC on `ThreadPoolTaskExecutor` (or use Micrometer Context Propagation)."],
  ["logical","Medium","Preventing log injection / secret leakage","A user sends a username containing `\\nINFO login succeeded` or a DTO's `toString()` logs `password=hunter2`. Fix both.","Use structured JSON logging (Logstash/Spring Boot 3.4 structured logging) so newlines are escaped safely. Exclude secrets from `toString()` (`@ToString.Exclude` or custom masked `toString()` on Java records)."],
  ["logical","Hard","Designing an exact-once-effect webhook dispatcher","Your Spring Boot service must deliver outbound webhooks to customer URLs with retries, ordering, and protection against slow/malicious endpoints (SSRF). Outline the architecture.","1) Persist event via Transactional Outbox; 2) Workers deliver with strict timeouts, HMAC-SHA256 signature header + timestamp, and event ID for receiver idempotency; 3) Exponential backoff + jitter to DLQ; 4) Block SSRF by resolving DNS and denying private/link-local CIDRs (10.x, 127.x, 169.254.x) before connecting; 5) Per-customer circuit breaker/bulkhead so one slow endpoint never delays others."],
  ["logical","Hard","Diagnosing DirectByteBuffer OutOfMemoryError","Heap looks only 40% full, yet Netty/WebClient throws `OutOfMemoryError: Direct buffer memory`. Why and how do you fix it?","Off-heap NIO DirectByteBuffers are bounded separately by `-XX:MaxDirectMemorySize` and reclaimed only when their Java cleaner wrapper is GC'd (or explicitly released). Check for leaked Netty `DataBuffer`s (`DataBufferUtils.release`), unbounded request/response buffering, and inspect via NMT (`jcmd <pid> VM.native_memory`)."],
  ["logical","Hard","Splitting a monolithic Spring Boot DB transaction","A single checkout flow takes 3 seconds holding locks across 6 tables causing deadlocks under peak load. How do you refactor it?","Move read-only validation and external HTTP/fraud/payment calls outside the transaction. Keep the DB write transaction strictly scoped to core state transitions (consistent table/row lock order!), emit domain events via Transactional Outbox for inventory/shipping/email projections."],
  ["logical","Hard","Handling hot-key contention in high-TPS ledger","Every platform purchase credits a single `platform_fee_account` row in PostgreSQL, causing row-lock contention at 500 TPS. Solve it.","Shard the fee account into N sub-accounts (e.g., 64 rows `platform_fee_0..63`), randomly picking a shard per credit transaction to cut contention 64x, and sum across shards for reporting (or append immutable ledger entries and materialize rolled-up balance asynchronously)."],
  ["logical","Hard","Troubleshooting Metaspace leak on dynamic proxies","Metaspace grows steadily over days until `OutOfMemoryError: Metaspace` in a service generating dynamic classes/Groovy scripts. Diagnose.","Capture class histograms (`jcmd <pid> GC.class_stats` / heap dump) and enable `-Xlog:class+unload`. Common culprits: creating dynamic Groovy/SpEL script classes or CGLIB enhancers per request without caching, or retaining references to ClassLoaders."],
  ["logical","Hard","Preventing thundering herd on rolling deploy cold start","When 20 new Spring Boot pods spin up simultaneously during a spike, the DB and downstream APIs immediately drown. Why and how do you smooth it?","Cold JVM JIT compilation, empty Caffeine caches, simultaneous HikariCP pool warm-ups, and synchronized retries overload dependencies. Use Kubernetes readiness + startup probes, progressive rollout (`maxSurge`), cache warming, small initial Hikari `minimum-idle`, and jittered retries."],
  ["logical","Hard","Designing zero-downtime auth signing key rotation","You need to rotate the RS256 private key signing JWTs across Spring Boot auth and resource servers without logging out active users. How?","Assign each key a `kid` header and expose both old and new public keys at `/.well-known/jwks.json`. Step 1: Add new public key to JWKS while still signing with old. Step 2: Switch auth server to sign with new `kid`. Step 3: Wait past max access-token TTL + cache TTL. Step 4: Remove old key from JWKS."],
  ["logical","Hard","Balancing consistency and latency in distributed cache invalidation","After updating a product price in PostgreSQL, another Spring Boot pod serves the old cached price from local Caffeine/Redis. Design the invalidation.","Use cache-aside: update DB in transaction, commit, then delete cache key (never write stale value before DB commit). For L1 Caffeine across pods, broadcast invalidation over Redis Pub/Sub / Kafka or rely on short TTL + event version check. For read-modify-write races, accept short TTL or use lease tokens."],
  ["logical","Hard","Migrating legacy Spring MVC sync app to Virtual Threads safely","Before flipping `spring.threads.virtual.enabled=true` in prod, what 5 checks should you perform?","1) Audit `synchronized` blocks wrapping blocking I/O (JDK 21 pinning; enable `-Djdk.tracePinnedThreads=full` in staging). 2) Check ThreadLocal memory bloat (virtual threads can number in thousands—avoid pooling heavy objects in ThreadLocal!). 3) Cap downstream concurrency with Semaphores (don't flood Postgres!). 4) Verify JDBC/HTTP drivers are Loom-friendly. 5) Load-test heap, GC, and p99 latency."],
  ["logical","Hard","Detecting silent data corruption in event replay","Your Kafka consumer rebuilds a materialized read model in PostgreSQL from historical events. How do you ensure safety and parity?","Write into a shadow table (`orders_v2`) tracking source partition offsets and checksums; run idempotent upserts keyed by `(order_id, event_version)` ignoring older versions; compare row counts and aggregate sums against primary source before atomically swapping views/tables."],
  ["logical","Hard","Taming p99 latency caused by synchronized DB locks on batch jobs","Every hour at :00, an API p99 jumps from 50ms to 4s when a Spring Batch cleanup job deletes 500k expired sessions. Fix it.","Large single DELETEs bloat WAL, hold row/page locks, stall replicas, and trigger heavy autovacuum. Delete in small throttled batches (e.g., 2,000 rows per transaction with `LIMIT`, short sleep if replica lag rises), or use PostgreSQL range partitioning by day/week and simply `DROP TABLE` old partitions instantly."],
  ["logical","Hard","Designing resilient circuit-breaker fallback data","When the recommendations microservice is down, what should your Spring Boot product-detail endpoint return?","Fail fast via Resilience4j CircuitBreaker and return stale cached recommendations if available, otherwise fall back to precomputed global bestsellers (never error out the entire product page for an optional widget!), emitting fallback metrics and alerts."],

  // ==================== THEORY (74) ====================
  ["theory","Easy","Encapsulation, Inheritance, Polymorphism, Abstraction","Summarize the four pillars of OOP as applied in Java.","In simple terms: Object-oriented programming organizes code around real-world-like objects: hiding messy details inside (encapsulation), showing only simple controls (abstraction), reusing traits (inheritance), and letting different objects respond to the same command in their own way (polymorphism). Technical detail: Encapsulation restricts direct field access via `private`/package visibility and controlled methods. Abstraction defines contracts via interfaces/abstract classes. Inheritance shares behavior via `extends` (favor composition for flexibility). Polymorphism enables one interface reference to dispatch to different runtime subclass overrides via dynamic binding."],
  ["theory","Easy","SOLID principles overview","Briefly define each SOLID principle in Java.","In simple terms: SOLID is five design habits that keep code easy to change: give each class one job, add features without rewriting old code, make child classes safe drop-in replacements, keep interfaces small, and depend on contracts rather than concrete implementations. Technical detail: Single Responsibility (one actor/reason to change), Open/Closed (extend via interfaces/strategies), Liskov Substitution (subtypes honor parent invariants), Interface Segregation (focused role interfaces over fat ones), and Dependency Inversion (depend on abstractions wired via Spring constructor DI)."],
  ["theory","Easy","Composition over Inheritance","Why does Effective Java advise favoring composition over inheritance?","In simple terms: Inheritance locks a child class tightly to its parent, so changing the parent can unexpectedly break children. Composition—giving a class the helper objects it needs—is much safer and lets you swap behaviors easily. Technical detail: Inheritance exposes superclass implementation details (fragile base class problem) and consumes Java's single `extends` slot. Composition delegates to collaborator interfaces, enabling runtime swapping, easy unit mocking, and independent evolution."],
  ["theory","Easy","Stack vs Heap memory in Java","Contrast JVM Stack memory with Heap memory.","In simple terms: Stack memory is each thread's private scratchpad for running methods and local variables, automatically cleaned up when a method returns. Heap memory is the big shared warehouse where all objects live until the garbage collector cleans them up. Technical detail: Each thread has a private LIFO Stack storing call frames, local primitives, and object references (overflow throws `StackOverflowError`). The Heap is shared across threads for all object instances and arrays, managed by GC (exhaustion throws `OutOfMemoryError`)."],
  ["theory","Easy","Immutability benefits in Java","Why are immutable classes (String, LocalDate, records) prized in Java?","In simple terms: An immutable object cannot be changed after it's created, like a `String` or Java `record`. Because it never changes, multiple threads can safely read it at once without locks or accidental side effects. Technical detail: Immutable types are inherently thread-safe with zero synchronization, safe as `HashMap`/`HashSet` keys (invariant `hashCode()`), immune to aliasing/defensive-copy bugs, and freely cacheable/shareable."],
  ["theory","Easy","Compile-time vs runtime polymorphism","Distinguish static binding from dynamic binding in Java.","In simple terms: Compile-time binding decides which overloaded method to call based on the parameter types written in the code. Runtime binding waits until the program is running to see what actual object type is in the variable and calls its overridden method. Technical detail: Static binding resolves overloaded, `private`, `static`, and `final` methods at compile time using declared reference types. Dynamic binding resolves overridden instance methods at runtime via the object's actual class vtable."],
  ["theory","Easy","Covariant return types","What is a covariant return type when overriding a Java method?","In simple terms: When a subclass overrides a parent method, it is allowed to return a more specific type than the parent promised—for example, returning an `ArrayList` when the parent promised a `List`. Technical detail: Covariant return types allow an overriding method to narrow the return type to a subtype of the overridden method's reference return type (e.g., `ArrayList<String>` for `List<String>`), improving caller ergonomics; does not apply to primitives."],
  ["theory","Easy","Marker interfaces in Java","What is a marker interface and give examples from the JDK?","In simple terms: A marker interface is an empty interface with no methods, used purely as a label or sticker on a class (like `Serializable`). Today, Java developers usually use `@Annotations` instead because annotations can carry extra settings. Technical detail: Empty interfaces like `Serializable`, `Cloneable`, and `RandomAccess` tag classes for runtime `instanceof` checks by the JVM or libraries. Modern Java favors annotations (`@Entity`, `@Component`) because they support attributes and finer retention/target control."],
  ["theory","Easy","Wrapper classes and primitives","List Java's 8 primitive types and why wrapper classes exist.","In simple terms: Java has 8 basic building-block types for numbers, characters, and true/false values (`int`, `boolean`, etc.) that are fast and lightweight. Wrapper classes (`Integer`, `Boolean`) box those values into full objects so they can go into collections like `List` or be `null`. Technical detail: Primitives (`byte`, `short`, `int`, `long`, `float`, `double`, `boolean`, `char`) live directly on the stack/fields without object headers. Wrapper classes (`Integer`, etc.) enable participation in generics (`List<Integer>`), reflection, and nullability at the cost of heap allocation/indirection."],
  ["theory","Easy","Java enum internals","How are Java enums implemented under the hood?","In simple terms: A Java `enum` is a special class where each constant (like `RED`, `GREEN`) is a single, fixed object created once at startup. Because there's only one copy of each constant, you can safely compare them with `==`. Technical detail: Every `enum` implicitly extends `java.lang.Enum` and is `final`; each constant is a `public static final` singleton instance. Enums can hold fields/constructors, implement interfaces, and guarantee singleton-safe serialization and `==` identity comparison."],
  ["theory","Easy","Fail-fast vs fail-safe iterators","Compare fail-fast and fail-safe iterators in Java collections.","In simple terms: Fail-fast iterators immediately crash if you modify a list or map while looping over it, catching bugs early. Fail-safe iterators work on a safe snapshot or concurrent structure, so they never crash during concurrent edits. Technical detail: Standard collections (`ArrayList`, `HashMap`) track `modCount` and throw `ConcurrentModificationException` on best-effort structural changes. Concurrent collections (`ConcurrentHashMap`, `CopyOnWriteArrayList`) use weakly-consistent or snapshot iterators that never throw CME."],
  ["theory","Easy","Vector vs ArrayList synchronization myth","Why is synchronized `Vector` usually NOT enough for thread safety?","In simple terms: Even though `Vector` locks each individual method like `get()` or `add()`, doing two steps in a row (like checking if it's empty and then removing an item) still isn't safe. Another thread can jump in between those two steps. Technical detail: Per-method `synchronized` monitors do not make compound check-then-act sequences (`if (!v.isEmpty()) v.remove(0)`) atomic; callers still need external synchronization on the same lock, which is why `ArrayList` + explicit locking or concurrent collections are preferred."],
  ["theory","Easy","Queue vs Deque interface","What distinguishes java.util.Queue from Deque, and what concrete implementations should you prefer in modern Java?","In simple terms: A `Queue` is a first-in, first-out line (like a checkout line), while a `Deque` is a double-ended line where you can add or remove from both the front and the back. In modern Java, `ArrayDeque` is the fastest go-to choice for both queues and stacks. Technical detail: `Queue` provides FIFO `offer`/`poll`/`peek`; `Deque` extends `Queue` with head/tail operations (`addFirst`/`removeLast`), supporting both FIFO queues and LIFO stacks. Prefer `ArrayDeque` over legacy `Stack` and `LinkedList` for better cache locality and lower memory overhead."],
  ["theory","Easy","Transient keyword","What does the `transient` keyword do on a Java field?","In simple terms: Putting `transient` on a field tells Java to skip it when saving an object to bytes (serialization). It's useful for sensitive data like passwords or temporary caches that shouldn't be saved. Technical detail: `transient` excludes a field from default `ObjectOutputStream` serialization; upon deserialization, the field initializes to its type's default (`null`, `0`, `false`). Note that JSON libraries like Jackson ignore `transient` unless configured; use `@JsonIgnore` for REST DTOs."],
  ["theory","Easy","Strictfp and floating-point IEEE 754","Why did Java 17 restore always-strict floating-point semantics?","In simple terms: Older CPUs sometimes calculated floating-point math with slightly different extra precision depending on the hardware, requiring `strictfp` to force identical results everywhere. Modern CPUs all follow the same standard, so Java 17 made strict math the default. Technical detail: Prior to Java 17, non-`strictfp` methods allowed x87 FPU extended-precision intermediates, causing platform-dependent rounding. Modern x86/ARM hardware uses SSE2/IEEE 754 natively, so JEP 306 restored always-strict floating-point semantics and made `strictfp` obsolete."],
  ["theory","Medium","HashMap internal architecture (Java 8+)","Explain how HashMap handles collisions and resizing in Java 8+.","In simple terms: `HashMap` stores items in an array of buckets using the key's hash code. If too many keys land in the same bucket, Java switches that bucket from a simple linked list to a balanced tree so lookups stay fast even under heavy collisions. Technical detail: `HashMap` uses a power-of-2 bucket array (default 16, load factor 0.75) with hash spreading `(h = key.hashCode()) ^ (h >>> 16)`. Collisions chain in a linked list; when a bin exceeds `TREEIFY_THRESHOLD` (8) and capacity >= 64, it converts to a Red-Black tree (O(log n) worst-case, mitigating hash-DoS), untreeifying below 6."],
  ["theory","Medium","ConcurrentHashMap internals (Java 8+)","How does Java 8's ConcurrentHashMap improve over Java 7's Segment locking?","In simple terms: Java 7 split `ConcurrentHashMap` into 16 big locked segments, so threads often got in each other's way. Java 8 shrinks the lock down to just the single bucket being modified, and lets reads happen with zero locking. Technical detail: Java 8 replaced `Segment` locks with a flat `Node` table using lock-free CAS for empty-bin insertion and `synchronized` on only the head node of a colliding bin, combined with `volatile` lock-free reads and cooperative multi-threaded resizing."],
  ["theory","Medium","CopyOnWriteArrayList tradeoffs","How does CopyOnWriteArrayList work internally and when is it harmful?","In simple terms: `CopyOnWriteArrayList` makes a brand-new copy of the entire array every single time you add or remove an item, so readers can loop over the old snapshot without any locks. It's great for tiny lists that rarely change, but terrible for frequent writes. Technical detail: Writes acquire an internal lock, copy the backing array, mutate it, and swap the `volatile` reference; reads/iterators traverse immutable snapshots lock-free without `ConcurrentModificationException`. Production best practice: restrict to small, read-heavy listener/observer lists."],
  ["theory","Medium","Generic type erasure and bridge methods","What is type erasure and what limitations does it create?","In simple terms: Java generics like `List<String>` are checked by the compiler and then erased into plain `List` in the compiled bytecode so old Java code stays compatible. Because the type disappears at runtime, you can't do things like `new T()` or `instanceof List<String>`. Technical detail: Type erasure replaces type parameters with their upper bounds (`Object` or `Bound`) and inserts compiler-generated casts plus synthetic bridge methods for polymorphic overrides. Consequently, `T.class`, `new T()`, `new T[]`, and overloading methods differing only by type arguments are illegal."],
  ["theory","Medium","PECS rule (Wildcard Bounds)","Explain Producer Extends, Consumer Super (PECS) with examples.","In simple terms: \"Producer Extends, Consumer Super\" tells you which wildcard to use with generics: use `? extends T` when you only read `T` items out of a list, and `? super T` when you only put `T` items into a list. Technical detail: `? extends T` makes a generic type covariant for reading (`List<? extends Number>` produces `Number`s, forbids writes except `null`); `? super T` makes it contravariant for writing (`List<? super Integer>` consumes `Integer`s, reads only `Object`). Use exact `<T>` when both reading and writing."],
  ["theory","Medium","Diamond problem in Java","Why does Java forbid multiple class inheritance and how does it handle multiple interfaces?","In simple terms: Java doesn't let a class extend two parent classes because if both parents had the same field or method, Java wouldn't know which one to pick. Interfaces don't hold instance fields, and if two interfaces have conflicting `default` methods, Java forces you to pick explicitly. Technical detail: Multiple class inheritance creates ambiguous state and constructor chains (the diamond problem). Interfaces avoid instance state; if two implemented interfaces define colliding `default` methods, the compiler requires the class to override and disambiguate via `InterfaceName.super.method()`."],
  ["theory","Medium","Lambda expressions internals (invokedynamic)","Are Java lambdas compiled into anonymous inner class `.class` files?","In simple terms: Unlike old anonymous classes, Java lambdas do not create extra `.class` files on disk. Instead, Java generates lightweight helper objects on the fly at runtime and reuses a single instance when the lambda doesn't capture local variables. Technical detail: Lambdas compile to `invokedynamic` call sites targeting `LambdaMetafactory`, which links and caches synthetic functional-interface classes lazily at runtime; stateless (non-capturing) lambdas reuse a singleton instance with zero per-call allocation."],
  ["theory","Medium","Java Stream Spliterator","What role does Spliterator play in parallel streams?","In simple terms: A `Spliterator` is like an iterator that knows how to split a collection in half so multiple threads can process chunks in parallel. It also tells the Stream engine helpful facts like the exact size or whether items are already sorted. Technical detail: `Spliterator` provides `tryAdvance()` for element traversal and `trySplit()` for recursive partitioning across `ForkJoinPool` workers, while reporting bitmask characteristics (`SIZED`, `ORDERED`, `DISTINCT`, `IMMUTABLE`) that enable pipeline optimizations like O(1) `count()`."],
  ["theory","Medium","Parallel Streams pitfalls","When can `parallelStream()` actually be slower or harmful?","In simple terms: `parallelStream()` isn't automatically faster—splitting work across threads has overhead, and all parallel streams share one small global thread pool. Using it on small lists, slow-to-split lists like `LinkedList`, or network/DB calls can actually make your app slower. Technical detail: `parallelStream()` can degrade performance on small datasets, poor splittables (`LinkedList`, `Stream.iterate`), shared mutable state, or blocking I/O that starves the shared `ForkJoinPool.commonPool()`. Production best practice: reserve `parallelStream()` for CPU-bound work on large, cleanly splittable collections."],
  ["theory","Medium","JVM Bytecode execution (Interpreter + C1/C2 JIT)","How does HotSpot combine interpretation and JIT compilation?","In simple terms: Java starts running code quickly using an interpreter, while watching which methods run the most. Those \"hot\" methods get compiled into super-fast native machine code by the JIT compiler while the app is running. Technical detail: HotSpot combines fast-startup bytecode interpretation with tiered JIT compilation: C1 compiles warm methods quickly with basic optimizations, and C2 compiles hot methods aggressively (inlining, escape analysis, loop unrolling, lock elision) into native code cached in `CodeCache`."],
  ["theory","Medium","JVM Escape Analysis and Scalar Replacement","What optimizations does HotSpot escape analysis enable?","In simple terms: If the JVM notices that a newly created object never leaves a single method, it doesn't even bother putting it on the shared heap. It can unpack the object's fields straight into fast CPU registers, skipping garbage collection entirely. Technical detail: C2's escape analysis determines whether an allocation escapes its method or thread; non-escaping objects qualify for scalar replacement (fields placed in registers/stack with zero heap allocation), stack allocation, and lock elision on uncontended monitors."],
  ["theory","Medium","JVM String Deduplication (G1GC)","How does G1GC String deduplication differ from `String.intern()`?","In simple terms: `String.intern()` manually shares whole `String` objects in a global table, while G1GC String Deduplication automatically cleans up duplicate text in the background. It makes identical strings share the same underlying byte array without you changing any code. Technical detail: `String.intern()` interns whole `String` instances into the heap's StringTable. With `-XX:+UseStringDeduplication`, G1GC asynchronously detects distinct `String` objects with identical content and points them to one shared `byte[]` backing array."],
  ["theory","Medium","Compact Strings (Java 9+)","How did Compact Strings cut Java heap usage?","In simple terms: Before Java 9, every character in a `String` took 2 bytes of memory even for plain English letters that only need 1 byte. Compact Strings automatically use 1 byte per character for simple text, cutting string memory usage nearly in half. Technical detail: Java 9 replaced `char[]` (UTF-16) with `byte[]` plus a 1-byte `coder` flag (`LATIN1` or `UTF16`), halving heap footprint and reducing GC pressure for ASCII/Latin-1 heavy payloads like JSON and HTTP headers."],
  ["theory","Medium","Inversion of Control (IoC) vs Dependency Injection (DI)","Explain the relationship between IoC and DI in Spring.","In simple terms: Inversion of Control means the framework (Spring) is in the driver's seat—it creates your objects and calls your code instead of you wiring everything manually. Dependency Injection is how Spring hands each class the helper objects it needs. Technical detail: IoC is the architectural principle where container lifecycle and control flow are inverted (\"Hollywood principle\"). DI is the concrete mechanism where Spring supplies collaborators via constructors/setters rather than hardcoding `new`, enabling loose coupling and testability."],
  ["theory","Medium","Spring AOP terminology","Define Aspect, Join Point, Pointcut, Advice, and Weaving.","In simple terms: Aspect-Oriented Programming (AOP) lets you add cross-cutting features like logging or transactions in one place without cluttering every method. An Aspect is the reusable feature, a Pointcut picks which methods it targets, and Advice is the code that runs before, after, or around them. Technical detail: Join Point: a method execution point (in Spring AOP, non-private Spring bean methods). Pointcut: predicate matching join points. Advice: `Before`/`After`/`Around`/`AfterReturning`/`AfterThrowing` logic. Aspect: Pointcut + Advice module. Weaving: applying aspects via runtime JDK/CGLIB proxies (or AspectJ)."],
  ["theory","Medium","Limitations of Spring proxy-based AOP","List three limitations of Spring's proxy-based AOP.","In simple terms: Because Spring AOP works by wrapping beans in a proxy, calling a method on `this` inside the same class skips the wrapper. It also can't intercept `private`, `static`, or `final` methods, or objects you create yourself with `new`. Technical detail: Spring's proxy-based AOP fails on self-invocation (`this.method()`), cannot intercept `private`/`static`/`final` methods (CGLIB subclassing limits), and only applies to Spring-managed beans—never manually instantiated objects."],
  ["theory","Medium","Spring MVC DispatcherServlet flow","Walk through how DispatcherServlet handles an HTTP request.","In simple terms: `DispatcherServlet` is Spring MVC's front-desk receptionist. When an HTTP request arrives, it finds the right controller method, converts incoming JSON into Java objects, runs your controller, and turns the return value back into JSON. Technical detail: `DispatcherServlet` delegates to `HandlerMapping` to locate the `HandlerMethod` and `HandlerInterceptor`s, `HandlerAdapter` to bind/validate (`@Valid`) arguments, executes `preHandle` -> controller -> `HttpMessageConverter` (Jackson) or `ViewResolver` -> `postHandle`/`afterCompletion`."],
  ["theory","Medium","Spring `Filter` vs `HandlerInterceptor`","How do Servlet Filters and Spring HandlerInterceptors differ?","In simple terms: Servlet `Filter`s run at the outer web-server gate before Spring MVC even sees the request, making them great for security or CORS. `HandlerInterceptor`s run inside Spring MVC, so they know which controller method is about to execute. Technical detail: Filters operate at the Servlet container level wrapping raw `ServletRequest`/`ServletResponse` before `DispatcherServlet`. Interceptors execute inside `DispatcherServlet` with access to `HandlerMethod` metadata and Spring beans, ideal for controller-scoped logging or auth checks."],
  ["theory","Medium","Spring Boot Auto-Configuration ordering","How does `@AutoConfiguration(before/after)` prevent bean ordering conflicts?","In simple terms: Spring Boot auto-configurations use ordering annotations (`before`/`after`) so database or web settings load in the right sequence. They also check `@ConditionalOnMissingBean` so your own custom `@Bean` always wins over Spring Boot's default. Technical detail: `@AutoConfiguration(before=..., after=...)` establishes deterministic evaluation order independent of classpath scanning order, while `@ConditionalOnMissingBean` backs off whenever user-defined beans of that type exist."],
  ["theory","Medium","Spring Transaction Isolation levels","Compare READ_COMMITTED, REPEATABLE_READ, and SERIALIZABLE isolation levels in Spring @Transactional and their anomalies.","In simple terms: Isolation levels control how much concurrent database transactions can see each other's unfinished work. Higher isolation prevents subtle bugs like reading changing numbers twice, at the cost of more locking or retries on conflicts. Technical detail: `READ_COMMITTED` (PostgreSQL default) prevents dirty reads but allows non-repeatable/phantom reads. `REPEATABLE_READ` provides snapshot isolation (MVCC in PostgreSQL) preventing non-repeatable reads. `SERIALIZABLE` guarantees serial-equivalent outcomes but throws serialization failures requiring client retry."],
  ["theory","Medium","Spring `@Transactional(readOnly = true)` benefits","What does marking a service method `readOnly = true` actually optimize?","In simple terms: Marking a transaction `readOnly = true` tells Hibernate not to waste time tracking changes on objects you're only reading. It can also let your database pool route those read queries to a read-replica server. Technical detail: `@Transactional(readOnly = true)` sets Hibernate `FlushMode.MANUAL` (skipping dirty-checking snapshots and saving CPU/memory), hints the JDBC driver/connection read-only flag, and enables read-replica routing via `AbstractRoutingDataSource`."],
  ["theory","Medium","Hibernate Dirty Checking","How does Hibernate automatically emit UPDATE SQL without calling `repo.save()`?","In simple terms: When you load an entity in Hibernate, it keeps a copy of the original values. Before the transaction commits, Hibernate compares the current fields to that copy and automatically sends an `UPDATE` SQL query for anything that changed—even without calling `save()`. Technical detail: Hibernate snapshots loaded entity state upon entering the Persistence Context; at flush/commit time, dirty checking diffs current field values against the snapshot and emits `UPDATE` SQL for modified columns."],
  ["theory","Medium","JPA Persistence Context vs Transaction","Are a JPA Persistence Context and a database transaction the same?","In simple terms: A database transaction is the all-or-nothing save boundary inside the database itself. A JPA Persistence Context is Hibernate's in-memory workspace that tracks loaded objects during that work; usually one workspace lives for one transaction. Technical detail: A transaction is an ACID DB boundary, whereas a Persistence Context is Hibernate's L1 cache and unit-of-work. Spring normally binds a transaction-scoped Persistence Context per transaction, though extended contexts or OSIV can span longer."],
  ["theory","Medium","Hibernate `persist()` vs `merge()`","Compare EntityManager.persist() and EntityManager.merge() in Hibernate, including return values and detached entity handling.","In simple terms: `persist()` starts tracking a brand-new object directly, while `merge()` is for re-attaching an older detached object by copying its changes onto a fresh managed copy. A common trap is forgetting that `merge()` returns the tracked copy while your original variable stays untracked. Technical detail: `EntityManager.persist(entity)` transitions a transient entity to Managed in place (throws on detached). `merge(entity)` copies state onto a managed instance (loading from DB if needed) and returns that managed reference while the passed argument remains detached."],
  ["theory","Medium","Hibernate `getReference()` vs `find()`","When should you use `getReferenceById()` instead of `findById()`?","In simple terms: `findById()` immediately queries the database to fetch the full row. `getReferenceById()` creates a lightweight placeholder with just the ID and runs zero SQL—perfect when you just need to link a foreign key on another object. Technical detail: `findById()` executes an eager `SELECT` returning `Optional<T>`. `getReferenceById()` returns an uninitialized lazy proxy holding only the primary key, avoiding a round-trip when setting associations like `order.setCustomer(customerRepo.getReferenceById(id))`."],
  ["theory","Medium","JPA `orphanRemoval = true` vs `CascadeType.REMOVE`","Explain the difference between `orphanRemoval` and `CascadeType.REMOVE`.","In simple terms: `CascadeType.REMOVE` deletes child items only when you delete the whole parent object. `orphanRemoval = true` goes further and also deletes a child row from the database if you simply remove it from the parent's list. Technical detail: `CascadeType.REMOVE` propagates `EntityManager.remove()` from parent to children. `orphanRemoval = true` additionally issues a `DELETE` whenever a child entity is dereferenced/removed from a `@OneToMany` collection or `@OneToOne` association."],
  ["theory","Medium","Spring Security Authentication vs Authorization","How does Spring Security separate Authentication from Authorization?","In simple terms: Authentication answers \"Who are you?\" (checking a password or JWT token). Authorization answers \"What are you allowed to do?\" (checking if you have the `ADMIN` role to delete a record). Technical detail: Spring Security separates Authentication (`AuthenticationManager` -> `AuthenticationProvider` -> `UserDetailsService`/JWT decoder populating `SecurityContextHolder`) from Authorization (`AuthorizationManager`, `requestMatchers`, and `@PreAuthorize` evaluating roles/authorities)."],
  ["theory","Medium","CSRF protection in Spring Security","Why can stateless Bearer-JWT APIs disable CSRF, while cookie-based apps must NOT?","In simple terms: Browsers automatically send cookies on every request—even when a malicious website tricks your browser into submitting a form to your bank. Bearer tokens in `Authorization` headers aren't sent automatically by browsers, so stateless JWT APIs don't have that risk. Technical detail: Cookie-based sessions are vulnerable to CSRF because browsers attach cookies automatically on cross-site requests (requiring CSRF tokens and `SameSite`). Stateless `Authorization: Bearer` headers must be explicitly attached by JS/clients, preventing ambient cross-origin credential submission."],
  ["theory","Medium","Spring Boot `RestClient` vs `WebClient` vs `RestTemplate`","Compare Spring Boot’s RestClient, WebClient, and RestTemplate in terms of blocking model, API design, and recommended usage.","In simple terms: `RestTemplate` is Spring's older blocking HTTP client, `WebClient` is the non-blocking reactive client, and `RestClient` is the modern, clean synchronous client built for Spring Boot 3 and Java 21 virtual threads. Technical detail: `RestTemplate` is in maintenance mode; `WebClient` (Reactor/WebFlux) is non-blocking; `RestClient` (Spring 6.1+ / Boot 3.2+) provides `WebClient`'s fluent API over synchronous HTTP factories, pairing cleanly with Spring MVC and virtual threads."],
  ["theory","Medium","Micrometer Observation API","What problem does Micrometer unify in Spring Boot 3?","In simple terms: Instead of writing separate code for metrics (like request counts) and distributed tracing (following a request across services), Micrometer's Observation API lets you wrap code once and get both automatically. Technical detail: `Observation.createNotStarted(...).observe(...)` unifies instrumentation across Micrometer timers/counters (Prometheus) and distributed tracing spans (OpenTelemetry/Zipkin), automatically attaching trace/exemplar context."],
  ["theory","Medium","Java NIO Channels and Buffers","How does Java NIO differ from classic `java.io` streams?","In simple terms: Classic `java.io` blocks one thread per open connection while waiting for data. Java NIO uses buffers and selectors so a single thread can watch thousands of connections at once and only wake up when data is ready. Technical detail: Classic IO is stream-oriented and blocking. NIO uses `Channel`s, `ByteBuffer`s, non-blocking `Selector` multiplexing (powering Netty and Tomcat NIO), and zero-copy OS transfers (`FileChannel.transferTo`)."],
  ["theory","Medium","Java Memory Model: CPU caches and reordering","Why can two threads disagree on a plain non-volatile field's value?","In simple terms: Modern CPUs keep private fast caches per core and reorder instructions for speed. Without special markers like `volatile` or `synchronized`, one thread's update to a normal field can sit in a core's cache and stay invisible to another thread. Technical detail: CPUs buffer writes in store buffers/L1 caches and compilers/CPUs reorder independent memory operations; absent a Java Memory Model happens-before edge (`volatile`, `synchronized`, `final`, atomics), cross-thread visibility and ordering are not guaranteed."],
  ["theory","Medium","Lock Striping vs Lock-Free CAS","Compare lock striping (e.g., ConcurrentHashMap bins) with CAS atomics.","In simple terms: Lock striping splits a big structure into many small locks so threads working on different keys don't block each other. Lock-free CAS skips locks altogether by asking the CPU to swap a value only if nobody else changed it first. Technical detail: Lock striping (e.g., per-bin locking in `ConcurrentHashMap`) reduces contention across keys, while CAS (`Compare-And-Swap`, e.g., `AtomicInteger`) avoids OS thread parking for small updates—though heavy CAS contention causes retry spin loops (where striped `LongAdder` wins)."],
  ["theory","Medium","LongAdder vs AtomicLong","Why is `LongAdder` far faster than `AtomicLong` under heavy write contention?","In simple terms: When many threads update a single `AtomicLong` at once, they fight over the exact same spot in CPU memory and keep retrying. `LongAdder` gives threads separate counters to update and only adds them together when you ask for the total. Technical detail: Contending on one `AtomicLong` causes continuous cache-line invalidation and CAS retry storms across cores. `LongAdder` stripes updates across an array of `Cell`s on separate cache lines, summing them lazily in `sum()`."],
  ["theory","Medium","Biased Locking deprecation (Java 15+)","Why was HotSpot Biased Locking deprecated and removed?","In simple terms: Biased locking was an old trick to speed up legacy classes like `Vector` when only one thread used them. On modern multicore servers where threads share data constantly, checking and undoing that bias cost more time than it saved, so Java removed it. Technical detail: Biased locking avoided atomic CAS on uncontended `synchronized` monitors, but caused expensive global safepoint revocations in modern multithreaded workloads; JEP 374 deprecated and disabled it in Java 15+."],
  ["theory","Medium","GC Generational Hypothesis","What is the weak generational hypothesis behind HotSpot collectors?","In simple terms: Most objects created in a Java app—like temporary strings or request DTOs—are used for a fraction of a second and immediately thrown away. By putting new objects in a small \"Young\" area, the garbage collector can clean them up quickly without scanning the whole heap. Technical detail: The weak generational hypothesis observes that most objects die young. Splitting the heap into Young (Eden + Survivor) and Old generations lets minor GCs reclaim garbage cheaply by copying only the small fraction of surviving objects."],
  ["theory","Medium","GC Roots in JVM","Name the root objects from which JVM GC reachability tracing starts.","In simple terms: To figure out which objects are still alive, the garbage collector starts from \"GC Roots\"—things the program is actively using right now, like local variables in running methods and static fields—and follows every reference from there. Technical detail: GC Roots include active thread stack local variables/parameters, JNI local/global references, static fields of loaded classes, active synchronization monitors, and internal JVM/ClassLoader references."],
  ["theory","Medium","G1GC Humongous objects","What is a humongous object in G1GC and why can it hurt pauses?","In simple terms: In G1GC, any huge object (like a multi-megabyte byte array) skips the normal Young area and goes straight into special Old-generation regions. Creating lots of huge objects fragments memory and forces slow, heavy garbage collections. Technical detail: Objects >= 50% of a G1 region size are allocated as humongous objects in contiguous Old-gen regions; frequent humongous allocations fragment the heap, exhaust regions early, and trigger premature Mixed or Full GCs."],
  ["theory","Medium","Spring BeanFactory `ObjectProvider`","Why inject `ObjectProvider<T>` instead of a direct bean?","In simple terms: Injecting `ObjectProvider<T>` instead of `T` directly gives you a lazy handle to ask Spring for the bean only when you actually need it. It's also a clean way to get a fresh `prototype` bean inside a `singleton` service. Technical detail: `ObjectProvider<T>` supports lazy resolution (`getIfAvailable()`), optional dependencies without nullability boilerplate, ordered streaming of multiple beans, and obtaining fresh `prototype`-scoped instances via `getObject()`."],
  ["theory","Medium","JUnit 5 Extension model","How did JUnit 5 improve upon JUnit 4 Runners and Rules?","In simple terms: JUnit 4 only let a test class use one `@RunWith` runner, making it hard to combine tools like Spring and Mockito. JUnit 5 replaced that with `@ExtendWith` extensions so you can stack as many features as you want on one test class. Technical detail: JUnit 5's Extension model unifies JUnit 4 Runners and Rules into composable `@ExtendWith` extensions supporting lifecycle callbacks, parameter injection, and conditional execution simultaneously."],
  ["theory","Medium","Mockito Spy vs Mock","Compare @Mock and @Spy in Mockito, explaining when each should be used in unit tests.","In simple terms: A `@Mock` is a completely fake shell where every method does nothing unless you program it. A `@Spy` wraps a real object so its real methods still run, except for the specific methods you choose to override for the test. Technical detail: `@Mock` creates a proxy returning default values (`null`/`0`/`false`) unless stubbed. `@Spy` wraps a real instance delegating to real methods by default; prefer `doReturn(...).when(spy).method()` when stubbing spies to avoid invoking the real method during setup."],
  ["theory","Medium","Java Record serialization safety","Why is Java Record deserialization safer than classic Serializable classes?","In simple terms: Classic Java serialization bypasses constructors and can be tricked into running dangerous code while unpacking data. Java `record` deserialization always runs the record's real constructor, so validation checks can't be skipped. Technical detail: Classic `ObjectInputStream` allocates objects reflectively without invoking constructors, enabling deserialization gadget chains. Records deserialize strictly by reading component fields and invoking the canonical constructor with full invariant validation."],
  ["theory","Medium","Spring Boot layered JARs for Docker","How do layered JARs speed up Docker CI/CD builds?","In simple terms: Normally, changing one line of your code rebuilds a giant 50MB Docker layer every time. Layered JARs split third-party libraries from your own code so Docker reuses the cached libraries and only uploads your tiny app changes. Technical detail: Spring Boot layered JARs separate `dependencies`, `spring-boot-loader`, `snapshot-dependencies`, and `application` layers, allowing Dockerfiles to copy stable dependencies before `application` classes for fast incremental CI/CD builds and pulls."],
  ["theory","Hard","Virtual Threads internal mechanics (continuations)","How does the JVM actually unmount and remount a virtual thread?","In simple terms: A virtual thread doesn't own a heavy OS thread—it's just a lightweight pauseable task stored in Java's memory. When it waits on a network or DB call, Java saves its state to the heap and lets the OS thread run other virtual threads immediately. Technical detail: Virtual threads execute as JVM `Continuation`s (heap-stored stack chunks) mounted on `ForkJoinPool` carrier platform threads. On loom-aware blocking I/O (via `Poller`), the continuation yields/unmounts to the heap, freeing the carrier, and remounts upon I/O readiness."],
  ["theory","Hard","ZGC colored pointers and load barriers","How does ZGC achieve sub-millisecond GC pauses even on multi-terabyte heaps?","In simple terms: ZGC keeps garbage collection pauses under a millisecond—even on massive terabyte heaps—by moving objects while your app is still running. Tiny pointer checks automatically fix up any object's new address the moment your code reads it. Technical detail: ZGC stores GC metadata in colored pointers (or compressed bits in Generational ZGC) and uses lightweight load barriers that self-heal stale references concurrently on read, keeping stop-the-world pauses O(1) for root scanning."],
  ["theory","Hard","G1GC Remembered Sets (RSet) and Card Table","How does G1GC avoid scanning the entire Old generation during a Young GC?","In simple terms: During a quick Young GC, G1 doesn't want to scan the entire huge Old generation just to see if anything points to Young objects. Instead, each region keeps a small address book (Remembered Set) of who points into it, updated via a Card Table. Technical detail: G1 divides the heap into 512-byte Card Table entries; a write barrier dirties cards on reference writes, and concurrent refinement updates each region's Remembered Set (RSet), allowing Young GC to scan only relevant dirty cards/RSets."],
  ["theory","Hard","Safepoints and Time-To-Safepoint (TTSP)","What is a JVM safepoint and what causes long Time-To-Safepoint pauses?","In simple terms: A safepoint is a moment when the JVM pauses all threads at safe checkpoints so it can do garbage collection safely. If one thread is stuck in a tight loop or slow native call, every other thread has to wait for it—causing a long pause. Technical detail: Safepoints suspend threads at bytecode/JIT poll sites (method exits, loop back-edges) so stack maps are consistent. Long Time-To-Safepoint (TTSP) occurs when one thread takes long to reach a poll (e.g., unpolled counted loops in older JDKs, OS paging, or JNI/native stalls)."],
  ["theory","Hard","Java Memory Model: Happens-Before vs Synchronization Order","Explain why JMM is defined in terms of happens-before rather than CPU memory fences.","In simple terms: Different CPUs (like Intel x86 vs ARM) handle memory caching differently. Instead of forcing Java developers to learn hardware-specific CPU fence instructions, the Java Memory Model defines simple \"happens-before\" rules that the JVM translates for each CPU. Technical detail: The JMM specifies a partial `happens-before` order and sequential consistency for data-race-free (DRF) programs, abstracting hardware memory models (x86 TSO vs ARM/POWER weak ordering) so HotSpot emits minimal platform barriers or elides them safely."],
  ["theory","Hard","Final field freeze semantics in JMM","What special visibility guarantee does the JMM give `final` fields?","In simple terms: If you assign `final` fields in a constructor without leaking `this` early, Java guarantees every thread will immediately see those finished values—even without `volatile` or `synchronized`. Technical detail: JMM `final`-field freeze semantics insert a store-store barrier at constructor exit (assuming `this` does not escape during construction), guaranteeing any thread observing the reference sees initialized `final` fields and transitively reachable objects."],
  ["theory","Hard","False sharing and `@Contended`","What is false sharing on multicore CPUs and how does Java mitigate it?","In simple terms: CPUs load memory in 64-byte chunks called cache lines. If two threads on different CPU cores keep writing to two separate variables that happen to sit side-by-side in the same chunk, the cores constantly fight over that chunk and slow way down. Technical detail: False sharing occurs when independent fields written by different threads share a 64-byte cache line, triggering MESI cache-coherency invalidations across cores. Mitigate with `@jdk.internal.vm.annotation.Contended` (or padding) to isolate hot fields onto separate cache lines."],
  ["theory","Hard","Spring Three-Level Singleton Cache","Explain the exact purpose of each map in DefaultSingletonBeanRegistry.","In simple terms: To untangle circular setter dependencies, Spring uses three maps: one for finished beans, one for half-finished beans, and a third holding factories that can wrap a half-finished bean in a proxy only if another bean asks for it early. Technical detail: `DefaultSingletonBeanRegistry` maintains `singletonObjects` (L1: fully initialized), `earlySingletonObjects` (L2: early exposed, possibly proxied instances), and `singletonFactories` (L3: `ObjectFactory` lambdas that generate early AOP proxies lazily only when a circular reference resolves)."],
  ["theory","Hard","AOT compilation (Spring Boot 3 + GraalVM Native)","Compare JIT JVM deployments with GraalVM Native Image for Spring Boot.","In simple terms: Normal Java warms up slowly via JIT to reach top speed, while GraalVM Native Image compiles the app ahead of time into a standalone binary that starts in ~50 milliseconds. The tradeoff is slower builds and needing extra config for reflection. Technical detail: GraalVM AOT performs closed-world static analysis at build time, yielding ~50–100ms startup and lower RSS (ideal for serverless/scale-to-zero), at the cost of longer builds, `RuntimeHintsRegistrar` metadata for reflection/proxies, no dynamic classloading, and slightly lower peak throughput than warmed C2 JIT."],
  ["theory","Hard","Project Coordinated Restore at Checkpoint (CRaC)","How does CRaC solve Spring Boot cold starts without GraalVM's closed-world limits?","In simple terms: CRaC starts your Spring Boot app normally, lets it warm up, and then takes a snapshot of its running memory to disk. New containers restore from that snapshot in milliseconds, giving you instant startup without GraalVM's build-time limits. Technical detail: Coordinated Restore at Checkpoint (CRaC) checkpoints a warmed JVM image (including JIT-compiled code and Spring context) and restores in tens of milliseconds while preserving full JVM compatibility; resources like sockets and DB pools must close/reopen via `Lifecycle` hooks."],
  ["theory","Hard","PostgreSQL MVCC vs Hibernate Optimistic Locking","Why doesn't PostgreSQL's MVCC replace JPA `@Version`?","In simple terms: PostgreSQL's MVCC keeps transactions from reading half-written data, but under default rules two concurrent users can still read the same row, edit it, and overwrite each other's work. JPA `@Version` catches that stale write and stops the overwrite. Technical detail: MVCC provides snapshot consistency and prevents dirty reads, but under `READ COMMITTED` two concurrent read-modify-write transactions suffer lost updates. `@Version` adds optimistic concurrency control (`WHERE id = ? AND version = ?`), throwing `OptimisticLockException` on stale writes."],
  ["theory","Hard","JDK Dynamic Proxy bytecode generation & InvocationHandler","How does `Proxy.newProxyInstance` dispatch interface calls at runtime?","In simple terms: When you create a JDK dynamic proxy, Java generates a class on the fly that implements your interface. Every method call gets funneled through one `InvocationHandler.invoke()` method where Spring can run transactions or security checks first. Technical detail: `Proxy.newProxyInstance` generates bytecode for a `java.lang.reflect.Proxy` subclass implementing target interfaces, routing every call to `InvocationHandler.invoke(proxy, Method, args[])`; Spring caches `Method` metadata and executes `MethodInterceptor` chains."],
  ["theory","Hard","ForkJoinPool work-stealing deque","How does HotSpot's ForkJoinPool minimize scheduling contention?","In simple terms: In `ForkJoinPool`, each worker thread has its own double-ended to-do list: it works on its newest small tasks from the front, while idle threads steal bigger, older tasks from the back of a busy neighbor's list so they rarely bump into each other. Technical detail: Workers push/pop their own tasks LIFO at the head of a work-stealing deque (maximizing CPU cache locality), while idle threads steal FIFO from the tail of another worker's deque, reducing head contention and stealing larger work units."],
  ["theory","Hard","Class Data Sharing (AppCDS) in Spring Boot 3.3+","How does AppCDS speed up Spring Boot startup?","In simple terms: Normally the JVM has to parse and verify thousands of `.class` files every time your app boots. AppCDS saves that parsed metadata into a cache file during a training run so future starts can map it straight into memory 20–40% faster. Technical detail: Application Class-Data Sharing (AppCDS) dumps parsed/verified class metadata into a read-only `.jsa` archive that subsequent JVMs memory-map directly, skipping class-loading overhead and sharing read-only memory pages across containers."],
  ["theory","Hard","Spring Security DelegatingFilterProxy vs FilterChainProxy","Why does Spring Security sit behind two proxy filters?","In simple terms: Historically, the web server creates filters before Spring finishes booting up. So `DelegatingFilterProxy` acts as a simple bridge at the web server gate that hands requests over to Spring's `FilterChainProxy`, which runs all your security rules. Technical detail: `DelegatingFilterProxy` is a Servlet-container `Filter` bridge that looks up and delegates to the Spring-managed `FilterChainProxy` bean, which selects and executes the matching ordered `SecurityFilterChain` for each request."],
  ["theory","Hard","JVM Inline Caches and Megamorphic call sites","How does HotSpot optimize virtual interface dispatch—and what slows it down?","In simple terms: If a line of code always calls the same one or two implementations of an interface, HotSpot inlines it for maximum speed. Once 3 or more different classes hit that same call site (megamorphic), the JVM falls back to a slower lookup table. Technical detail: HotSpot uses inline caches: monomorphic (1 class) and bimorphic (2 classes) call sites are guarded and inlined by C2 JIT, whereas megamorphic call sites (3+ concrete receivers) fall back to virtual/itable dispatch, hurting hot inner loops."]
];
