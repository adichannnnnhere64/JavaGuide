---
title: "Java Concurrency: Threads, Locks, JMM, CAS, AQS, Thread Pools and Virtual Threads"
description: "Java concurrency interview preparation and learning roadmap covering threads, locks, synchronized, ReentrantLock, the Java Memory Model, CAS, AQS, ThreadLocal, thread pools, CompletableFuture and virtual threads."
category: Java
tag:
  - Java
  - Java Concurrency
  - Java Interviews
sitemap:
  changefreq: weekly
  priority: 0.9
head:
  - - meta
    - name: keywords
      content: "Java concurrency,Java locks,synchronized,ReentrantLock,JMM,CAS,AQS,ThreadLocal,thread pools,CompletableFuture,concurrent collections,atomic operations,virtual threads"
---

Concurrency is one of the most important—and easiest to misunderstand—areas of Java backend development and interviews. Memorizing APIs is not enough. You need to connect thread lifecycles, locking, memory visibility, atomic operations, thread pools, and concurrency utilities into a coherent mental model.

## Who should read this?

- Backend developers learning Java concurrency systematically.
- Candidates preparing for questions about threads, locks, the JMM, CAS, AQS, or thread pools.
- Developers who have used multithreading but want to understand deadlocks, executor configuration, and `ThreadLocal` leaks.
- Engineers interested in concurrent collections, `CompletableFuture`, virtual threads, and production patterns.

## Key learning objectives

- Understand thread creation, lifecycle, context switching, thread safety, and common concurrency failures.
- Know when to use `synchronized`, `volatile`, `ReentrantLock`, mutexes, read/write locks, optimistic locking, and pessimistic locking.
- Understand the Java Memory Model, *happens-before*, instruction reordering, visibility, atomicity, and ordering.
- Learn CAS, atomic classes, AQS, concurrent collections, and blocking-queue internals.
- Configure thread pools using core and maximum sizes, queues, rejection policies, and production measurements.
- Recognize the benefits and risks of `CompletableFuture`, `ThreadLocal`, and virtual threads.

## Suggested reading order

1. [Concurrency interview questions, part 1](./java-concurrent-questions-01.md) — start with threads, locks, and thread safety.
2. [Part 2](./java-concurrent-questions-02.md) and [part 3](./java-concurrent-questions-03.md) — continue with the JMM, CAS, AQS, executors, and concurrency utilities.
3. [Java locks](./java-lock.md), [optimistic vs. pessimistic locking](./optimistic-lock-and-pessimistic-lock.md), [CAS](./cas.md), and [the Java Memory Model](./jmm.md) — establish the vocabulary and semantics of synchronization.
4. [AQS](./aqs.md) and [ReentrantLock and AQS](./reentrantlock.md) — learn how JDK synchronizers work.
5. [Thread pools](./java-thread-pool-summary.md) and [thread pool best practices](./java-thread-pool-best-practices.md) — apply concurrency knowledge to production systems.

## Essential articles

### Concurrency interview questions

- [Part 1](./java-concurrent-questions-01.md) — threads, thread safety, locks, and common problems.
- [Part 2](./java-concurrent-questions-02.md) — the JMM, `volatile`, CAS, AQS, and related concepts.
- [Part 3](./java-concurrent-questions-03.md) — executors, utilities, `CompletableFuture`, and virtual threads.

### Locks, memory model, and synchronizers

- [Java locks](./java-lock.md) — mutexes, read/write locks, spin locks, `synchronized`, `ReentrantLock`, and AQS.
- [Optimistic vs. pessimistic locking](./optimistic-lock-and-pessimistic-lock.md) — trade-offs when resolving concurrent access conflicts.
- [CAS](./cas.md) — compare-and-swap, the ABA problem, and spinning overhead.
- [Java Memory Model (JMM)](./jmm.md) — visibility, atomicity, ordering, and *happens-before*.
- [AbstractQueuedSynchronizer (AQS)](./aqs.md) — synchronization queues, exclusive/shared modes, and JDK synchronizers.
- [ReentrantLock through the lens of AQS](./reentrantlock.md) — a concrete case study of AQS in action.

### Concurrency tools and production practice

- [Java thread pools](./java-thread-pool-summary.md) — sizing, task queues, rejection policies, and execution flow.
- [Thread pool best practices](./java-thread-pool-best-practices.md) — isolation, configuration, monitoring, and operational guidance.
- [Concurrent collections](./java-concurrent-collections.md) — `ConcurrentHashMap`, `CopyOnWriteArrayList`, and `BlockingQueue`.
- [Atomic classes](./atomic-classes.md) — atomic updates for primitives, arrays, references, and fields.
- [ThreadLocal](./threadlocal.md) — thread-local values, `ThreadLocalMap`, and memory retention risks.
- [CompletableFuture](./completablefuture-intro.md) — asynchronous composition, exception handling, and executor selection.
- [Virtual threads](./virtual-thread.md) — appropriate workloads, advantages, and limitations.

## Frequently asked questions

- How do threads and processes differ? What are the Java thread states?
- What does thread safety mean, and how can you diagnose a deadlock?
- How do mutexes, read/write locks, and spin locks differ?
- How do `synchronized` and `ReentrantLock` compare?
- Does `volatile` make compound operations atomic? What does it guarantee?
- What is the JMM, and what do *happens-before* rules establish?
- What are the strengths and limitations of CAS? How can the ABA problem be addressed?
- How does AQS work? Which Java synchronizers use it?
- How should an executor be sized, and when should tasks be rejected?
- Why should you review the defaults before using `Executors` factories for production pools?
- How can `ThreadLocal` values contribute to memory retention in pooled threads?
- What are the risks of `CompletableFuture`'s default executor?
- Are virtual threads suitable for CPU-bound work?

## Related topics

- [Java learning guide](../)
- [Java collections](../collection/)
- [JVM](../jvm/)
- [Java I/O](../io/)
- [Operating systems](../../cs-basics/operating-system/)

<!-- @include: @article-footer.snippet.md -->
