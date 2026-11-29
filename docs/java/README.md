---
title: "Java Learning Guide: Fundamentals, Collections, Concurrency, JVM, I/O and New Features"
description: "A structured Java learning and interview preparation roadmap covering language fundamentals, collections, concurrency, the JVM, I/O and NIO, and new Java features."
category: Java
tag:
  - Java
  - Java Fundamentals
  - Java Interviews
sitemap:
  changefreq: weekly
  priority: 0.95
head:
  - - meta
    - name: keywords
      content: "Java,Java fundamentals,Java collections,Java concurrency,JVM,Java IO,Java NIO,Java new features,Java interview questions,backend interviews"
---

This **Java learning guide** organizes Java articles around a practical progression: language fundamentals → collections → concurrent programming → I/O and NIO → the JVM → new language and platform features.

If you have limited preparation time, start with the interview-question summaries on fundamentals, collections, concurrency, and the JVM. For a deeper understanding, follow the learning order below.

## Who should read this?

- Backend developers learning Java systematically.
- Candidates preparing for graduate, experienced-hire, or advanced Java backend interviews.
- Readers who want to connect concepts across fundamentals, collections, concurrency, the JVM, I/O, and newer Java features.
- Developers with project experience who want a stronger grasp of implementation details, JDK source code, and production engineering.

## What you will learn

- Core Java syntax, object-oriented programming, exceptions, generics, reflection, proxies, and serialization.
- The design, usage, source code, and trade-offs of `List`, `Map`, `Queue`, and concurrent collections.
- Threads, synchronization, the Java Memory Model (JMM), CAS, AQS, executors, `CompletableFuture`, and virtual threads.
- JVM memory areas, class loading, garbage collection, configuration, monitoring, and production troubleshooting.
- Blocking I/O (BIO), non-blocking I/O (NIO), asynchronous I/O (AIO), I/O models, and relevant design patterns.
- Major features introduced from Java 8 through Java 26 and their practical impact.

## Suggested learning order

1. [Java fundamentals](./basis/) — establish a foundation in syntax, OOP, generics, reflection, proxies, and serialization.
2. [Java collections](./collection/) — explore `ArrayList`, `LinkedList`, `HashMap`, `ConcurrentHashMap`, and their implementations.
3. [Java concurrency](./concurrent/) — understand threads, locks, the JMM, CAS, AQS, thread pools, and concurrency utilities.
4. [The JVM](./jvm/) — study memory regions, class loading, garbage collection, JVM options, and troubleshooting.
5. [Java I/O](./io/) — learn BIO, NIO, AIO, Reactor, I/O multiplexing, and I/O design patterns.
6. [New Java features](./new-features/) — trace Lambda expressions, Streams, modules, `var`, records, virtual threads, and other additions by release.

## Essential articles

### Java fundamentals

- [Java fundamentals overview](./basis/) — syntax, core language mechanisms, and common interview questions.
- [Java interview questions, part 1](./basis/java-basic-questions-01.md) — language characteristics, syntax, OOP, and everyday classes.
- [Java interview questions, part 2](./basis/java-basic-questions-02.md) — exceptions, generics, reflection, annotations, and frequently misunderstood concepts.
- [Java interview questions, part 3](./basis/java-basic-questions-03.md) — advanced language fundamentals and common pitfalls.
- [Why Java is pass-by-value](./basis/why-there-only-value-passing-in-java.md) — parameter passing, reference variables, and object mutation.
- [Java serialization](./basis/serialization.md) — serialization, `serialVersionUID`, risks, and alternatives.
- [Reflection](./basis/reflection.md) and [proxies](./basis/proxy.md) — fundamental mechanisms behind many Java frameworks.

### Collections

- [Collections overview](./collection/) — collection interfaces, usage guidance, and source code.
- [Collections interview questions, part 1](./collection/java-collection-questions-01.md) and [part 2](./collection/java-collection-questions-02.md) — `List`, `Set`, `Map`, `Queue`, and concurrent collections.
- [Practical collection guidelines](./collection/java-collection-precautions-for-use.md) — null and empty checks, iteration, resizing, thread safety, and performance.
- [ArrayList](./collection/arraylist-source-code.md), [HashMap](./collection/hashmap-source-code.md), and [ConcurrentHashMap](./collection/concurrent-hash-map-source-code.md) — implementations and design trade-offs.

### Concurrency

- [Concurrency overview](./concurrent/) — threads, locks, memory visibility, executors, and utilities.
- [Concurrency interview questions, part 1](./concurrent/java-concurrent-questions-01.md), [part 2](./concurrent/java-concurrent-questions-02.md), and [part 3](./concurrent/java-concurrent-questions-03.md).
- [Java Memory Model (JMM)](./concurrent/jmm.md) — visibility, atomicity, ordering, and *happens-before*.
- [CAS](./concurrent/cas.md), [AQS](./concurrent/aqs.md), and [Java thread pools](./concurrent/java-thread-pool-summary.md) — essential implementation concepts.
- [Virtual threads](./concurrent/virtual-thread.md) — Project Loom, use cases, and limitations.

### JVM and I/O

- [JVM overview](./jvm/) — memory, class loading, GC, tuning, and operations.
- [JVM runtime memory areas](./jvm/memory-area.md) — the program counter, stacks, heap, and method area.
- [JVM garbage collection](./jvm/jvm-garbage-collection.md) — object reachability, collection algorithms, and collectors.
- [Class loading](./jvm/class-loading-process.md) and [class loaders](./jvm/classloader.md) — lifecycle and parent delegation.
- [Java I/O overview](./io/) — BIO, NIO, AIO, I/O models, and patterns.
- [I/O basics](./io/io-basis.md), [NIO fundamentals](./io/nio-basis.md), and [I/O models](./io/io-model.md).

### New Java features

- [New features overview](./new-features/) — platform evolution since Java 8.
- [Java 8 features](./new-features/java8-common-new-features.md) — lambdas, streams, `Optional`, default methods, and the modern date/time API.
- [Java 11](./new-features/java11.md), [Java 17](./new-features/java17.md), and [Java 21](./new-features/java21.md) — important long-term-support releases.

## Frequently asked questions

- Why does Java use pass-by-value, and what happens when an object reference is passed to a method?
- How do `String`, `StringBuilder`, and `StringBuffer` differ?
- What is the relationship between `equals()` and `hashCode()`?
- When should you choose `ArrayList` over `LinkedList`? Why is `HashMap` not thread-safe?
- What changed in `ConcurrentHashMap` between JDK 7 and JDK 8?
- How do `synchronized` and `ReentrantLock` compare?
- How does the JMM govern visibility, ordering, and atomicity?
- How should a thread pool be configured, and why might `Executors` factory methods be unsuitable for some workloads?
- What are the JVM runtime memory areas, and where can out-of-memory errors occur?
- Which workloads suit G1, ZGC, or Shenandoah?
- How do BIO, NIO, AIO, and Reactor differ?
- Which features of Java 8, 11, 17, and 21 are most valuable in practice?

## Related topics

- [Computer science fundamentals](../cs-basics/)
- [System design](../system-design/)
- [Databases](../database/)
- [Distributed systems](../distributed-system/)
- [High-performance systems](../high-performance/)

<!-- @include: @article-footer.snippet.md -->
