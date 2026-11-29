---
title: "Java 16 Features: Records, instanceof Patterns, Vector API, and Strong Encapsulation"
description: "Highlights of Java 16, including records, pattern matching, sealed-class previews, vector operations, ZGC changes, elastic metaspace, and platform improvements."
category: Java
tag:
  - New Java Features
head:
  - - meta
    - name: keywords
      content: "Java 16,JDK 16,records,pattern matching,Vector API,elastic metaspace,jpackage,sealed classes"
---

Java 16 was released on **March 16, 2021** as a non-LTS feature release.

JDK 16 included 17 JEPs. This article focuses on several notable changes:

- [JEP 338: Vector API (Incubator)](https://openjdk.java.net/jeps/338)
- [JEP 376: ZGC: Concurrent Thread-Stack Processing](https://openjdk.java.net/jeps/376)
- [JEP 387: Elastic Metaspace](https://openjdk.java.net/jeps/387)
- [JEP 390: Warnings for Value-Based Classes](https://openjdk.java.net/jeps/390)
- [JEP 394: Pattern Matching for instanceof](https://openjdk.java.net/jeps/394)
- [JEP 395: Records](https://openjdk.java.net/jeps/395)
- [JEP 396: Strongly Encapsulate JDK Internals by Default](https://openjdk.java.net/jeps/396)
- [JEP 397: Sealed Classes (Second Preview)](https://openjdk.java.net/jeps/397)

![JDK 8 to JDK 25 feature-release timeline](https://oss.javaguide.cn/github/javaguide/java/new-features/jdk8~jdk24.png)

Further reading: [OpenJDK Java 16 project](https://openjdk.java.net/projects/jdk/16/).

## JEP 338: Vector API (First Incubator)

[JEP 338](https://openjdk.java.net/jeps/338) introduced the Vector API as an [incubating API](http://openjdk.java.net/jeps/11) in Java 16. It was incubated again in [Java 17 (JEP 414)](https://openjdk.java.net/jeps/414), [Java 18 (JEP 417)](https://openjdk.java.net/jeps/417), and [Java 19 (JEP 426)](https://openjdk.java.net/jeps/426).

The API offers a portable way to express vector computations that the JIT can compile into suitable hardware instructions on supported CPUs. It aims to improve performance over equivalent scalar code by making **single-instruction, multiple-data (SIMD)** operations explicit. Although HotSpot can auto-vectorize certain loops, the set of reliably vectorized scalar patterns is limited.

See the [Java 18 features overview](./java18.md) for examples.

## JEP 347: Enable C++14 Language Features

JDK 16 allowed the native JDK and HotSpot implementation codebase to use selected C++14 language features.

Previously, the project limited much of its C++ code to older standards such as C++98/03. Supporting C++14 required increasing minimum compiler versions on relevant platforms and documenting which features were allowed.

## JEP 376: ZGC Concurrent Thread-Stack Processing

This change moved important ZGC thread-stack processing work out of global safepoints and into concurrent phases.

By reducing stop-the-world work associated with thread stacks, ZGC was better able to keep garbage-collection pauses low even with large heaps. It targeted latency improvements rather than guaranteeing higher throughput for every application.

## JEP 387: Elastic Metaspace

Metaspace holds class metadata outside the ordinary Java heap. In some workloads, reserved or committed metaspace memory remained larger than necessary after class unloading.

**Elastic Metaspace** improved how HotSpot returns unused metaspace memory to the operating system, reducing committed native-memory footprints and simplifying parts of the allocator's implementation.

## JEP 390: Warnings for Value-Based Classes

The following discussion draws on [Practical Java 16 Language Changes (Chinese)](https://xie.infoq.cn/article/8304c894c4e38318d38ceb116).

Java 9 extended the `@Deprecated` annotation with `since` and `forRemoval` elements. `since` identifies when an API was deprecated; `forRemoval=true` indicates that the API is intended for removal in a future release.

Constructors of wrapper classes such as `Integer` and `Double` were deprecated for removal. Code such as `new Integer(10)` can therefore generate a warning. Prefer autoboxing or `Integer.valueOf(10)`.

These wrappers, along with classes such as `Optional` and various `java.time` types, are described as **value-based classes**. This should not be confused with Project Valhalla's separate work on value objects and primitive classes.

Java 16 also warns when a value-based class instance is used as a synchronization monitor. For example:

```java
private Integer count = 0;

public void inc() {
    synchronized (count) {
        count++;
    }
}
```

This is unsafe: `Integer` is immutable, and `count++` unboxes, increments, then boxes a new value. The `count` field can therefore refer to a different monitor object after an increment, allowing threads to lock different objects.

Use a stable private lock or an atomic class such as `AtomicInteger` for this kind of concurrent counter.

## JEP 392: Packaging Tool

Java 14 introduced `jpackage` as an incubating tool via JEP 343, and Java 16 finalized it.

The tool packages self-contained Java applications for platform-native installation, including Windows MSI/EXE, macOS PKG/DMG, and Linux DEB/RPM formats. It supports launcher arguments and can be invoked from the command line or through supported APIs.

The module moved from `jdk.incubator.jpackage` to `jdk.jpackage`, improving the deployment experience for desktop applications.

For a demonstration, see [Playing with Java 16 jpackage](https://www.youtube.com/watch?v=KahYIVzRIkQ).

## JEP 393: Foreign-Memory Access API (Third Incubator)

The Foreign-Memory Access API was designed to provide safer, more efficient access to memory outside the Java heap.

It was first incubated in [Java 14 (JEP 370)](https://openjdk.org/jeps/370), incubated again in [Java 15 (JEP 383)](https://openjdk.org/jeps/383), and refined for a third time in Java 16.

Its design goals included:

- **Generality:** work with multiple kinds of memory, such as native, persistent, and heap-backed memory.
- **Safety:** provide controlled memory access rather than arbitrary unsafe access.
- **Resource management:** permit explicit or scoped cleanup.
- **Usability:** offer a higher-level alternative to some uses of `sun.misc.Unsafe`.

## JEP 394: Pattern Matching for instanceof

Pattern matching for `instanceof` evolved through several releases:

| Java version | Status | JEP | Change |
| --- | --- | --- | --- |
| Java 14 | Preview | [JEP 305](https://openjdk.org/jeps/305) | Initial preview of instanceof pattern matching |
| Java 15 | Second preview | [JEP 375](https://openjdk.org/jeps/375) | Continued preview and feedback |
| Java 16 | Finalized | [JEP 394](https://openjdk.org/jeps/394) | Final feature; pattern variables are no longer implicitly final |

The feature combines a type test with a binding variable, eliminating a redundant explicit cast:

```java
// Old code
if (o instanceof String) {
    String s = (String)o;
    ... use s ...
}

// New code
if (o instanceof String s) {
    ... use s ...
}
```

Pattern variables follow definite-assignment and flow-scoping rules, so their accessibility depends on the branches where the pattern is known to match.

## JEP 395: Records

Java's `record` feature became permanent in Java 16 after previews:

| Java version | Status | JEP | Change |
| --- | --- | --- | --- |
| Java 14 | Preview | [JEP 359](https://openjdk.java.net/jeps/359) | Introduced compact record declarations for data carriers |
| Java 15 | Second preview | [JEP 384](https://openjdk.org/jeps/384) | Refined records, including local record declarations |
| Java 16 | Finalized | [JEP 395](https://openjdk.org/jeps/395) | Finalized records and relaxed certain static-member rules for inner classes |

Java 16 also allowed a non-static inner class to declare static members that earlier versions restricted. For example:

```java
public class Outer {
  class Inner {
    static int age;
  }
}
```

Before Java 16, declaring this kind of non-constant static field in a non-static inner class was rejected.

Records provide concise classes for transparent data carriers, with generated accessors, `equals()`, `hashCode()`, and `toString()`. A record's component fields are final, but records do not automatically make objects referenced by components deeply immutable.

## JEP 396: Strongly Encapsulate JDK Internals by Default

Java 16 strengthened encapsulation of internal JDK APIs by default, with exceptions for critical interfaces such as `sun.misc.Unsafe`.

Code that used reflective access to internal packages might stop working under the stricter default. During the transition, applications could use command-line options such as `--illegal-access` or targeted `--add-opens` to adjust access behavior where supported.

For maintainable applications, the long-term solution is to migrate to documented standard APIs instead of depending on unsupported JDK internals.

## JEP 397: Sealed Classes (Second Preview)

Sealed classes were introduced in Java 15 under [JEP 360](https://openjdk.java.net/jeps/360) and refined in Java 16 through [JEP 397](https://openjdk.java.net/jeps/397).

The second preview tightened and clarified language rules related to permitted subclasses and inheritance.

See the [Java 14 and 15 features overview](./java14-15.md) for the earlier preview.

## Other improvements

- **JEP 380 — Unix-domain socket channels:** introduced `AF_UNIX` socket support in relevant `java.nio.channels` APIs for efficient local interprocess communication, including on supported Windows platforms. Unlike IP sockets, these use local names such as file-system paths.
- **JEP 389 — Foreign Linker API (Incubator):** explored a pure-Java, strongly typed approach to calling native libraries, potentially reducing reliance on handwritten JNI glue code.
- **JEP 357 — Migrate from Mercurial to Git:** moved JDK source version control from Mercurial to Git.
- **JEP 369 — Migrate to GitHub:** migrated the OpenJDK community's main Git repository hosting to GitHub.
- **JEP 386 — Alpine Linux Port:** supported JDK builds on Linux platforms using the musl C library, including Alpine Linux.
- **JEP 388 — Windows/AArch64 Port:** brought Windows ARM64 support into the main JDK codebase.

## References

- [Java Language Changes](https://docs.oracle.com/en/java/javase/16/language/java-language-changes.html)
- [Consolidated JDK 16 Release Notes](https://www.oracle.com/java/technologies/javase/16all-relnotes.html)
- [Java 16 Feature Overview (Chinese)](https://www.infoq.cn/article/IAkwhx7i9V7G8zLVEd4L)
- [Practical Java 16 Language Changes (Chinese)](https://xie.infoq.cn/article/8304c894c4e38318d38ceb116)

<!-- @include: @article-footer.snippet.md -->
