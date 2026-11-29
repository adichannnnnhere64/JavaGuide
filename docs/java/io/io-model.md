---
title: "Java I/O Models: BIO, NIO, AIO and Multiplexing"
description: "Explore synchronous and asynchronous Java I/O, blocking and non-blocking reads, select/epoll, Java NIO selectors and asynchronous channels."
category: Java
tag:
  - Java I/O
  - Java Fundamentals
head:
  - - meta
    - name: keywords
      content: "Java IO models,BIO,NIO,AIO,blocking IO,nonblocking IO,IO multiplexing,Reactor,Proactor,Selector"
---

I/O models can be difficult to understand because they connect operating-system fundamentals with Java APIs. This guide explains the major approaches and their relationships. It draws on concepts from *UNIX Network Programming* and practical backend server development.

*The original author welcomes corrections and suggestions; the concepts below are intended as a learning guide rather than a complete operating-system specification.*

## Introduction

It is easy to confuse Java library names with operating-system I/O models. This article separates them and shows how they fit together.

## I/O

### What is I/O?

**I/O** means **input/output**: moving data between a computing system and its environment.

**From the perspective of computer architecture**, the traditional von Neumann model divides a computer into processing, control, memory, input, and output components.

![Von Neumann architecture](https://oss.javaguide.cn/github/javaguide/java/io/watermark,type_ZmFuZ3poZW5naGVpdGk,shadow_10,text_aHR0cHM6Ly9pcy1jbG91ZC5ibG9nLmNzZG4ubmV0,size_16,color_FFFFFF,t_70.jpeg)

A keyboard is an input device and a display is an output device. Devices such as a network interface or disk can transfer data in both directions. At this level, I/O describes communication between a computer and external devices.

**From the perspective of an application**, I/O involves the operating system. Processes are isolated from privileged kernel resources, which is why operating systems distinguish **user space** from **kernel space**.

Applications normally execute in user mode and cannot directly control protected kernel memory or device operations. Instead, they request services through **system calls**. The operating-system kernel manages resources such as files, devices, sockets, memory, and process communication.

Two common examples in backend engineering are **disk I/O**, when reading or writing files, and **network I/O**, when sending or receiving packets.

For a traditional read operation, we can simplify the process into two stages:

1. Wait for the requested data to become available.
2. Transfer the data from a kernel buffer into a user-space buffer.

The details vary by operating system, buffering, DMA, caching, and zero-copy techniques, but this simplified model helps explain blocking behavior.

### What are the common I/O models?

A classic UNIX-based classification describes five models:

1. **Synchronous blocking I/O**
2. **Synchronous non-blocking I/O**
3. **I/O multiplexing**
4. **Signal-driven I/O**
5. **Asynchronous I/O**

These models describe how a program waits for I/O and learns about completion. They are related to, but not equivalent to, Java package names.

## Three common Java I/O approaches

### BIO (Blocking I/O)

**BIO** commonly refers to synchronous blocking input/output.

When an application calls a blocking `read()`, its thread may wait until data becomes available and the operation can complete. The kernel may have to wait for the device and copy data into the application's buffer.

![Blocking I/O model](https://oss.javaguide.cn/p3-juejin/6a9e704af49b4380bb686f0c96d33b81~tplv-k3u1fbpfcp-watermark.png)

A traditional thread-per-connection server can work well for modest concurrency. At hundreds of thousands of mostly idle connections, dedicating an operating-system thread to each connection becomes expensive in memory and scheduling overhead.

This limitation applies particularly to traditional **platform threads**. Modern Java virtual threads make blocking-style code considerably more scalable for many I/O-bound workloads, so not every blocking API implies the same resource cost.

### NIO (New I/O)

Java introduced NIO in Java 1.4 through the `java.nio` APIs. Here, **NIO means New I/O**, not exclusively *non-blocking I/O*.

NIO includes `Channel`, `Buffer`, and `Selector` abstractions and supports both blocking and non-blocking channel operations. A `SelectableChannel` can be configured for non-blocking operation.

When used with non-blocking selectable channels and a selector, NIO enables **I/O multiplexing**. However, not every `java.nio` API uses multiplexing: the package also includes file I/O and channels that operate in blocking mode.

**Synchronous non-blocking I/O**

![Synchronous non-blocking I/O model](https://oss.javaguide.cn/p3-juejin/bb174e22dbe04bb79fe3fc126aed0c61~tplv-k3u1fbpfcp-watermark.png)

In a synchronous non-blocking model, a read can return immediately when no data is ready. The application may perform other work and try again later instead of waiting on that read.

When data is ready, the subsequent synchronous read still performs the actual transfer during the call. The word *non-blocking* means the operation will not wait indefinitely for unavailable input; it does not mean that the transfer itself is an asynchronous completion notification.

For example:

> A non-blocking read can report that no data is available. The caller may perform useful computation and later retry. Polling can be spaced out or driven by readiness events instead of running continuously.

Repeatedly checking thousands of descriptors can waste CPU time and system calls. This is one reason I/O multiplexing is useful.

**I/O multiplexing**

![](https://oss.javaguide.cn/github/javaguide/java/io/88ff862764024c3b8567367df11df6ab~tplv-k3u1fbpfcp-watermark.png)

With multiplexing, a thread registers interest in readiness events for many connections and then waits for the operating system to report which descriptors can be used.

A typical flow is:

1. Wait for readiness using `select()`, `poll()`, `epoll()`, or another platform interface.
2. When a descriptor is ready, call `read()` or `write()` on that descriptor.

The read or write remains synchronous. Readiness means that useful work can probably proceed without waiting for the initial event; it does not guarantee that an arbitrary amount of data can be transferred without blocking.

> Common multiplexing interfaces include:
>
> - **`select`:** a widely available interface for monitoring readiness across multiple descriptors.
> - **`epoll`:** a Linux interface for efficiently monitoring large sets of descriptors using an interest list and readiness notifications.
>
> Operating systems offer other mechanisms such as `poll` and `kqueue`, with different trade-offs.

**Multiplexing can reduce unnecessary polling calls and CPU consumption**, especially when a server holds many concurrent connections.

In Java NIO, the **`Selector`** acts as the multiplexing abstraction. One event-loop thread can monitor multiple channels and process readiness events, though real server architectures may employ multiple loops and worker pools.

![Relationships between Buffer, Channel and Selector](https://oss.javaguide.cn/github/javaguide/java/nio/channel-buffer-selector.png)

### AIO (Asynchronous I/O)

In Java, AIO usually refers to asynchronous channel APIs introduced with **NIO.2** in Java 7. NIO.2 also added updated file-system APIs, so the whole NIO.2 platform should not be described as exclusively asynchronous.

An asynchronous operation can return before the underlying I/O completes. Code can receive the result through a `Future` or by supplying a `CompletionHandler` callback.

![Asynchronous I/O model](https://oss.javaguide.cn/github/javaguide/java/io/3077e72a1af049559e81d18205b56fd7~tplv-k3u1fbpfcp-watermark.png)

The asynchronous channel APIs have not been adopted as widely as NIO/event-loop approaches in mainstream Java network frameworks. Netty, for example, experimented with Java AIO but generally favored event-loop transports because of practical performance and platform considerations.

The following diagram compares the three approaches:

![BIO, NIO and AIO compared](https://oss.javaguide.cn/github/javaguide/java/nio/bio-aio-nio.png)

## References

- *Tomcat & Jetty: An In-Depth Analysis* (original Chinese course)
- [How an I/O operation completes](https://llc687.top/126.html)
- [Understanding I/O for Programmers](https://www.jianshu.com/p/fa7bdc4f3de7)
- [Java NIO internals](https://www.cnblogs.com/crazymakercircle/p/10225159.html)
- [Understanding I/O models](https://www.cnblogs.com/sheng-jie/p/how-much-you-know-about-io-models.html)
- *UNIX Network Programming, Volume 1: The Sockets Networking API*, section 6.2: I/O models.

<!-- @include: @article-footer.snippet.md -->
