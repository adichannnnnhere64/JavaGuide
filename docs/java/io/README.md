---
title: "Java I/O Guide: BIO, NIO, AIO, I/O Models and Design Patterns"
description: "A Java I/O and NIO learning path covering blocking and non-blocking I/O, synchronous and asynchronous I/O, multiplexing, the Reactor pattern, and key APIs."
category: Java
tag:
  - Java
  - Java I/O
  - Java Interviews
sitemap:
  changefreq: weekly
  priority: 0.9
head:
  - - meta
    - name: keywords
      content: "Java IO,Java NIO,BIO,NIO,AIO,I/O models,I/O multiplexing,Reactor,Selector,Channel,Buffer,Java IO interviews"
---

Java I/O is essential background for working with files, network programming, Netty, RPC frameworks, and high-performance backend services. When studying I/O, connect Java's APIs with operating-system I/O models and design patterns. That makes it easier to understand how BIO, NIO, AIO, `Selector`, `Channel`, `Buffer`, and Reactor relate to each other.

## Who should read this?

- Backend developers learning Java I/O and NIO systematically.
- Candidates preparing for questions about BIO, NIO, AIO, I/O multiplexing, and Reactor.
- Readers who plan to study network frameworks such as Netty, RPC systems, messaging middleware, and database drivers.
- Engineers who find blocking versus non-blocking I/O, synchronous versus asynchronous I/O, or the relationships among `Selector`, `Channel`, and `Buffer` confusing.

## Key learning objectives

- Understand byte streams, character streams, buffered streams, and common file operations.
- Recognize design patterns in Java I/O, including the decorator and adapter patterns.
- Compare BIO, NIO, and AIO, including their strengths, limitations, and appropriate use cases.
- Distinguish synchronous/asynchronous and blocking/non-blocking operations, I/O multiplexing, Reactor, and Proactor.
- Understand how `Buffer`, `Channel`, and `Selector` work together in network applications.

## Suggested reading order

1. [Java I/O fundamentals](./io-basis.md) — begin with streams, common classes, and file operations.
2. [Design patterns in Java I/O](./io-design-patterns.md) — see how the decorator, adapter, and other patterns appear in the APIs.
3. [Java I/O models](./io-model.md) — distinguish BIO, NIO, AIO, synchronous/asynchronous operations, blocking/non-blocking behavior, and multiplexing.
4. [Java NIO fundamentals](./nio-basis.md) — learn `Buffer`, `Channel`, `Selector`, and the NIO programming model in more depth.

## Essential articles

- [Java I/O fundamentals](./io-basis.md) — byte and character streams, buffering, random-access files, and key `java.io` classes.
- [Design patterns in Java I/O](./io-design-patterns.md) — the decorator and adapter patterns applied to I/O.
- [Java I/O models](./io-model.md) — BIO, NIO, AIO, synchronous versus asynchronous I/O, blocking behavior, and multiplexing.
- [Java NIO fundamentals](./nio-basis.md) — buffers, channels, selectors, selection keys, and server-side NIO programming.

## Frequently asked questions

- How do byte streams and character streams differ? When are buffered streams useful?
- Why does Java I/O make extensive use of the decorator pattern?
- What are the differences between BIO, NIO, and AIO?
- What do synchronous/asynchronous and blocking/non-blocking mean?
- Which problem does I/O multiplexing solve?
- How do `select`, `poll`, and `epoll` differ?
- What is the Reactor pattern, and how does it differ from Proactor?
- What are the roles of `Buffer`, `Channel`, and `Selector` in NIO?
- Why do frameworks such as Netty use NIO instead of relying solely on traditional blocking I/O?

## Related topics

- [Java learning guide](../)
- [Java concurrency](../concurrent/)
- [JVM](../jvm/)
- [Computer networking](../../cs-basics/network/)
- [Netty](../../system-design/framework/netty.md)

<!-- @include: @article-footer.snippet.md -->
