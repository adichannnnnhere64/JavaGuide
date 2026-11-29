---
title: "Java Collections: List, Map, Queue, Concurrent Collections and Source Code"
description: "A Java collections learning and interview roadmap covering List, Set, Map, Queue, ArrayList, HashMap, ConcurrentHashMap, blocking queues and common collection pitfalls."
category: Java
tag:
  - Java
  - Java Collections
  - Java Interviews
sitemap:
  changefreq: weekly
  priority: 0.9
head:
  - - meta
    - name: keywords
      content: "Java collections,Java collection interview questions,ArrayList,LinkedList,HashMap,ConcurrentHashMap,CopyOnWriteArrayList,ArrayBlockingQueue,PriorityQueue,DelayQueue,collection internals"
---

The Java Collections Framework is among the most frequently used parts of the standard library—and among the most common topics in Java interviews. To understand collections properly, learn when to use each implementation as well as the trade-offs involving capacity growth, hash collisions, iteration, thread safety, and concurrent data structures.

## Who should read this?

- Backend developers who want a systematic understanding of the Java Collections Framework.
- Candidates preparing for interview questions on `List`, `Map`, `Queue`, concurrent collections, and JDK source code.
- Developers who regularly use collections but are less familiar with resizing, hash collisions, fail-fast behavior, or thread safety.
- Engineers who want to build source-code reading skills by studying widely used JDK classes.

## Key learning objectives

- Understand the `List`, `Set`, `Map`, and `Queue` interfaces and their common implementations.
- Learn the underlying structures and capacity-growth behavior of `ArrayList`, `LinkedList`, `HashMap`, and `LinkedHashMap`.
- Understand how `ConcurrentHashMap`, `CopyOnWriteArrayList`, and `ArrayBlockingQueue` approach concurrency.
- Review collisions, treeification, fail-fast iteration, iterator removal, empty checks, and sizing decisions.
- Learn to analyze source code through its data structures, important fields, core methods, and synchronization mechanisms.

## Suggested reading order

1. [Collections interview questions, part 1](./java-collection-questions-01.md) — learn the framework and establish a checklist of common questions.
2. [Collections interview questions, part 2](./java-collection-questions-02.md) — continue with maps, queues, concurrent collections, and implementation details.
3. [Collection usage guidelines](./java-collection-precautions-for-use.md) — avoid common mistakes in production code.
4. [ArrayList](./arraylist-source-code.md), [LinkedList](./linkedlist-source-code.md), and [HashMap](./hashmap-source-code.md) — begin reading the most familiar source implementations.
5. [ConcurrentHashMap](./concurrent-hash-map-source-code.md), [CopyOnWriteArrayList](./copyonwritearraylist-source-code.md), and [ArrayBlockingQueue](./arrayblockingqueue-source-code.md) — move on to concurrent structures and blocking queues.

## Essential articles

### Collection interviews and usage

- [Collections interview questions, part 1](./java-collection-questions-01.md) — fundamentals of `List`, `Set`, `Map`, and `Queue`.
- [Collections interview questions, part 2](./java-collection-questions-02.md) — hash tables, concurrent collections, implementation details, and common pitfalls.
- [Collection usage guidelines](./java-collection-precautions-for-use.md) — initialization, empty checks, removal during iteration, thread safety, and performance.

### List and Map internals

- [ArrayList source code](./arraylist-source-code.md) — dynamic arrays, resizing, random access, and iterators.
- [LinkedList source code](./linkedlist-source-code.md) — doubly linked lists, operations at either end, and use cases.
- [HashMap source code](./hashmap-source-code.md) — buckets, linked lists, red-black trees, hash spreading, resizing, and treeification.
- [LinkedHashMap source code](./linkedhashmap-source-code.md) — insertion order, access order, and LRU cache scenarios.

If these underlying structures are unfamiliar, first read [linear data structures](../../cs-basics/data-structure/linear-data-structure.md), [hash tables](../../cs-basics/data-structure/hash-table.md), [red-black trees](../../cs-basics/data-structure/red-black-tree.md), and [LRU caches](../../cs-basics/data-structure/lru-cache.md).

### Concurrent collections and queues

- [ConcurrentHashMap source code](./concurrent-hash-map-source-code.md) — the evolution from segmented locking toward CAS and `synchronized`.
- [CopyOnWriteArrayList source code](./copyonwritearraylist-source-code.md) — copy-on-write behavior for read-heavy workloads.
- [ArrayBlockingQueue source code](./arrayblockingqueue-source-code.md) — bounded blocking queues, locks, and conditions.
- [PriorityQueue source code (premium article)](./priorityqueue-source-code.md) — heaps and priority queues.
- [DelayQueue source code](./delayqueue-source-code.md) — delayed elements, priorities, and scheduled work.

## Frequently asked questions

- How do `ArrayList` and `LinkedList` differ, and why is `ArrayList` often preferable?
- How is `HashMap` implemented, and when does a bucket become a tree?
- Why is `HashMap` not thread-safe? What can go wrong during resizing?
- How do `HashMap` and `ConcurrentHashMap` differ?
- What changed in `ConcurrentHashMap` between JDK 7 and JDK 8?
- Why does `CopyOnWriteArrayList` suit read-heavy workloads?
- What do fail-fast and fail-safe iteration mean, and what guarantees do different iterators actually provide?
- How can you remove elements safely while iterating?
- When should you use `ArrayBlockingQueue`, `PriorityQueue`, or `DelayQueue`?

## Related topics

- [Java learning guide](../)
- [Java fundamentals](../basis/)
- [Java concurrency](../concurrent/)
- [JVM](../jvm/)
- [Data structures](../../cs-basics/data-structure/)
- [Hash-table interview questions](../../cs-basics/data-structure/hash-table.md)
- [LRU cache interview questions](../../cs-basics/data-structure/lru-cache.md)

<!-- @include: @article-footer.snippet.md -->
