import { q } from './schema.js';

const S = 'sql_db';

export const SQL_DB_QS = [
  q(
    'sql-01',
    S,
    'Second Highest Salary',
    'Easy',
    'SQL Subquery / Window',
    'Query the second highest distinct salary (return NULL if none).',
    'Use DISTINCT + ORDER BY + OFFSET or DENSE_RANK().',
    'Filter out the maximum salary and take the MAX of the remaining rows.',
    'SQL',
    `SELECT MAX(salary) AS second_highest_salary
FROM employees
WHERE salary < (
  SELECT MAX(salary)
  FROM employees
);`
  ),
  q('sql-02', S, 'ROW_NUMBER vs RANK vs DENSE_RANK', 'Easy', 'Window Functions', 'How do the 3 ranking functions differ on ties `[100, 90, 90, 80]`?', 'Gaps vs no gaps vs unique.', 'ROW_NUMBER: 1,2,3,4 | RANK: 1,2,2,4 | DENSE_RANK: 1,2,2,3.', 'SQL', 'Use DENSE_RANK for “top 3 distinct salaries per department”.'),
  q(
    'sql-03',
    S,
    'Top N Per Group',
    'Medium',
    'Window Functions',
    'Return top 3 earners per department.',
    'Partition by department, order by salary DESC.',
    'CTE with `DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk`, filter `rnk <= 3`.',
    'SQL',
    `WITH ranked_employees AS (
  SELECT
    dept_id,
    name,
    salary,
    DENSE_RANK() OVER (
      PARTITION BY dept_id
      ORDER BY salary DESC
    ) AS rnk
  FROM employees
)
SELECT dept_id, name, salary
FROM ranked_employees
WHERE rnk <= 3;`
  ),
  q(
    'sql-04',
    S,
    'INNER vs LEFT vs FULL OUTER JOIN',
    'Easy',
    'Joins',
    'Find users who have NEVER placed an order.',
    'LEFT JOIN + filter NULL on right table key.',
    'Anti-join pattern works reliably even with nullable columns (unlike NOT IN).',
    'SQL',
    `SELECT u.*
FROM users u
LEFT JOIN orders o
  ON o.user_id = u.id
WHERE o.id IS NULL;`
  ),
  q('sql-05', S, 'Composite Index Leftmost Prefix', 'Medium', 'Indexing', 'You have index `(tenant_id, status, created_at)`. Which queries can use it efficiently?', 'Equality columns first, range/sort last.', 'Uses index for `(tenant_id)`, `(tenant_id, status)`, and `(tenant_id, status, created_at)`. Weak for `(status)` alone.', 'O(log n)', 'Order composite index cols: equality -> range -> ORDER BY.'),
  q('sql-06', S, 'Why Functions Break Indexes', 'Easy', 'Indexing', 'Why does `WHERE LOWER(email) = $1` do a sequential scan?', 'Expression transforms every row before comparing.', 'Normalize on write (store lowercase email) or create a functional expression index `ON users (LOWER(email))`.', 'SQL', 'Verify with `EXPLAIN ANALYZE`.'),
  q(
    'sql-07',
    S,
    'Covering Index (Index-Only Scan)',
    'Medium',
    'Indexing',
    'Speed up a hot query without touching the table heap.',
    'Include non-key SELECT columns in `INCLUDE (...)`.',
    'Satisfies reads purely from index pages; trade-off is larger index size and slightly slower writes.',
    'SQL',
    `CREATE INDEX idx_orders_user_covering
ON orders (user_id)
INCLUDE (total, status);`
  ),
  q('sql-08', S, 'ACID Properties Explained', 'Easy', 'Transactions', 'Define Atomicity, Consistency, Isolation, Durability with examples.', 'All-or-nothing, invariants, concurrency, crash survival.', 'Atomicity: rollback partial transfer. Consistency: constraints hold. Isolation: concurrent tx rules. Durability: WAL persisted.', 'Concept', 'WAL (Write-Ahead Log) enables crash recovery.'),
  q('sql-09', S, 'Transaction Isolation Levels', 'Medium', 'Concurrency', 'Compare Read Committed, Repeatable Read, and Serializable.', 'Dirty reads, non-repeatable reads, phantom reads.', 'Read Committed prevents dirty reads; Repeatable Read uses MVCC snapshot; Serializable prevents write skew anomalies.', 'Concept', 'Default in Postgres is Read Committed; InnoDB is Repeatable Read.'),
  q('sql-10', S, 'Write Skew Anomaly', 'Hard', 'Concurrency', 'Two on-call doctors simultaneously leave shift because both see count=2.', 'Snapshot isolation misses cross-row invariants.', 'Fix with `SERIALIZABLE` isolation, `SELECT ... FOR UPDATE` on parent shift row, or retry on serialization failure.', 'Concept', 'Classic reason MVCC Repeatable Read ≠ Serializable.'),
  q('sql-11', S, 'MVCC in PostgreSQL', 'Medium', 'Internals', 'Why don’t readers block writers in Postgres?', 'Each update creates a new row version (tuple).', 'Transactions see tuple versions matching their snapshot xmin/xmax; VACUUM reclaims dead tuples later.', 'Concept', 'Long idle transactions prevent VACUUM causing table bloat.'),
  q('sql-12', S, 'Deadlock Prevention', 'Medium', 'Concurrency', 'How do you prevent two transactions from deadlocking each other?', 'Consistent lock ordering.', 'Always lock rows/tables in deterministic sorted ID order, keep transactions short, retry on SQLSTATE 40P01.', 'Concept', 'Avoid calling external HTTP APIs inside open DB transactions.'),
  q('sql-13', S, 'EXPLAIN ANALYZE Reading', 'Medium', 'Query Tuning', 'What are 3 red flags in a Postgres `EXPLAIN ANALYZE` plan?', 'Scan type, row estimate drift, disk spill.', '1) Unexpected Seq Scan on huge table 2) Estimated vs Actual rows off by 100× (`ANALYZE` stats stale) 3) Sort spilling to disk.', 'SQL', 'Look at actual loops × time, not just cost units.'),
  q('sql-14', S, 'SQL vs NoSQL Selection', 'Easy', 'Modeling', 'When choose Postgres vs MongoDB vs Redis vs DynamoDB?', 'Access patterns, joins, ACID needs.', 'Postgres: relational integrity/joins/ad-hoc SQL. MongoDB: flexible nested docs. Redis: sub-ms cache/counters. DynamoDB: massive keyed KV scale.', 'Concept', 'Default to Postgres when unsure — JSONB covers semi-structured needs too.'),
  q('sql-15', S, 'Normalization vs Denormalization', 'Easy', 'Modeling', 'Why store `price_at_purchase` directly on `order_items`?', 'Historical immutability & read speed.', 'Normalize core entities (3NF) to prevent anomalies; intentionally duplicate snapshot fields where history must not drift.', 'Concept', 'Future product price edits must never alter past invoices.'),
  q(
    'sql-16',
    S,
    'Detect Duplicate Emails',
    'Easy',
    'SQL Aggregation',
    'Return all emails appearing more than once.',
    'GROUP BY + HAVING COUNT(*) > 1.',
    'Use `WHERE` before grouping and `HAVING` after grouping.',
    'SQL',
    `SELECT email, COUNT(*) AS occurrences
FROM users
GROUP BY email
HAVING COUNT(*) > 1;`
  ),
  q('sql-17', S, 'MongoDB Indexing & Compound Keys', 'Medium', 'NoSQL', 'Remember the ESR rule for MongoDB compound indexes.', 'Equality, Sort, Range.', 'Put exact-match fields first, sort keys second, range filters (`$gt`/`$lt`) last to minimize examined docs.', 'O(log n)', 'Check `totalDocsExamined` vs `nReturned` in `.explain("executionStats")`.'),
  q('sql-18', S, 'MongoDB Embed vs Reference', 'Medium', 'NoSQL', 'Should comments on a popular viral post be embedded or referenced?', 'Watch the 16MB document limit & unbounded arrays.', 'Embed small bounded 1:few data read together; reference unbounded 1:many collections.', 'Concept', 'Unbounded embedded arrays cause document relocation and bloat.'),
  q('sql-19', S, 'Read Replicas & Replication Lag', 'Medium', 'Scaling', 'User updates profile, refreshes immediately, sees old data. Why?', 'Asynchronous read replica lag.', 'Route the user’s reads to primary for a brief window (“read-your-writes” sticky flag) after a mutation.', 'Concept', 'Replication lag spikes under heavy bulk backfills.'),
  q('sql-20', S, 'Database Sharding Trade-offs', 'Hard', 'Scaling', 'What breaks when you shard Postgres by `user_id`?', 'Cross-shard joins, transactions, resharding.', 'Shard only after indexing, caching, vertical scale, and read replicas are exhausted; pick a high-cardinality shard key avoiding hot spots.', 'Concept', 'Consistent hashing minimizes data movement when adding shards.'),
];
