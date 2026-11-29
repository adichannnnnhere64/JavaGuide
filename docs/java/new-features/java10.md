---
title: "Java 10: Local Variable Type Inference and Platform Improvements"
description: "A guide to Java 10 features, including var, parallel Full GC for G1, application class-data sharing, experimental Graal, and standard-library enhancements."
category: Java
tag:
  - New Java Features
head:
  - - meta
    - name: keywords
      content: "Java 10,JDK 10,var,local variable type inference,GC improvements,AppCDS,Graal,immutable collections"
---

**Java 10** was released on March 20, 2018. It was not a long-term-support (LTS) release; Oracle's original public update period for this feature release was approximately six months.

The illustration below compares feature counts and release dates across JDK releases from Java 8 onward:

![Java 8 to Java 25 feature release timeline](https://oss.javaguide.cn/github/javaguide/java/new-features/jdk8~jdk24.png)

This article discusses several noteworthy changes:

- [JEP 286: Local-Variable Type Inference](https://openjdk.org/jeps/286)
- [JEP 304: Garbage-Collector Interface](https://openjdk.org/jeps/304)
- [JEP 307: Parallel Full GC for G1](https://openjdk.org/jeps/307)
- [JEP 310: Application Class-Data Sharing](https://openjdk.org/jeps/310)
- [JEP 317: Experimental Java-Based JIT Compiler](https://openjdk.org/jeps/317)

## JEP 286: Local-Variable Type Inference

Many developers had requested local variable type inference for Java. Java 10 introduced `var` so that the compiler can infer the declared type from the initializer.

```java
var id = 0;
var codefx = new URL("https://mp.weixin.qq.com/");
var list = new ArrayList<>();
var list = List.of(1, 2, 3);
var map = new HashMap<String, String>();
var p = Paths.of("src/test/java/Java9FeaturesTest.java");
var numbers = List.of("a", "b", "c");
for (var n : numbers)
    System.out.print(n+ " ");
```

**Note:** The examples above are individual declarations; the two lines declaring `list` should not be included in the same scope when compiling them together.

`var` is allowed for local variable declarations with suitable initializers, local variables in ordinary or enhanced `for` loops, and local resource variables in `try-with-resources`. It cannot be used for fields, method parameters, or method return types.

```java
var count = null; // Compilation error: null alone gives no inferable type.
var r = () -> Math.random(); // Compilation error: lambda requires a target type.
var array = {1, 2, 3}; // Compilation error: array initializer without a target type.
```

`var` does **not** make Java dynamically typed: the compiler infers a specific static type, and normal type checks remain in effect.

Other JVM languages such as Scala and Kotlin offer related type-inference syntax; their `val` constructs have somewhat different semantics and should not be treated as exactly equivalent to Java's `final var`.

## JEP 304: Garbage-Collector Interface

In earlier HotSpot implementations, garbage collector code was spread across multiple parts of the JVM source tree. Java 10 introduced a cleaner interface and organization to separate collectors' implementations and make GC infrastructure easier to maintain.

## JEP 307: Parallel Full GC for G1

G1 became the default garbage collector in Java 9. Its goal includes predictable pauses and avoiding costly Full GC events when possible. However, Java 9's fallback Full GC path used a single worker, which could cause long application pauses.

Java 10 changed G1's Full GC implementation to use multiple workers for marking, sweeping, and compaction. **This reduces Full GC pause duration**, rather than necessarily reducing how often Full GC occurs.

## JEP 310: Application Class-Data Sharing

Java 5 introduced **Class Data Sharing (CDS)**, which stores preprocessed class metadata in a shareable archive. Mapping this archive at runtime can improve JVM startup and reduce memory usage across multiple JVM processes.

Earlier implementations offered *Application CDS* (AppCDS), which extends sharing to application classes, primarily as an Oracle JDK commercial feature. Java 10 expanded access to this functionality.

A typical workflow records which application classes should be shared and builds an archive from that class list. On later runs, the JVM maps the archive to reuse the preprocessed data. The text file listing classes is **not itself** the runtime archive.

## JEP 317: Experimental Java-Based JIT Compiler

**Graal** is a just-in-time compiler largely written in Java. It was also associated with Java's experimental ahead-of-time compilation work.

HotSpot traditionally shipped the C1 and C2 JIT compilers written in C++. On supported Java 10 configurations (including Linux/x64 and macOS/x64), HotSpot continued to use C2 by default, but a Java-based JVMCI compiler could be selected experimentally:

`-XX:+UnlockExperimentalVMOptions -XX:+UseJVMCICompiler`

This was an experimental capability in the Java 10 release; its availability in modern JDKs is different and should be checked separately.

## API enhancements

Not every standard-library change requires a **Java Enhancement Proposal (JEP)**. JEPs generally cover major changes such as language features, JVM mechanisms, or substantial platform changes. Smaller library additions can be developed and reviewed through the **JDK Bug System (JBS)** and released as part of a normal JDK version.

### Collection enhancements

Java 10 added static `copyOf()` methods for `List`, `Set`, and `Map`, creating unmodifiable collections from supplied elements or mappings.

```java
static <E> List<E> copyOf(Collection<? extends E> coll) {
    return ImmutableCollections.listCopy(coll);
}
```

The resulting collections cannot be structurally modified through operations such as `add()`, `remove()`, `set()`, or in-place sorting; attempts usually throw `UnsupportedOperationException`.

![An unmodifiable collection created with copyOf](https://oss.javaguide.cn/java-guide-blog/image-20210816154125579.png)

The Stream Collectors API also gained convenience methods for creating unmodifiable collections:

```java
var list = new ArrayList<>();
list.stream().collect(Collectors.toUnmodifiableList());
list.stream().collect(Collectors.toUnmodifiableSet());
```

### Optional enhancements

Java 10 added a no-argument `Optional.orElseThrow()`. It returns the contained value or throws `NoSuchElementException`, providing a convenience alternative to the overload accepting an exception supplier.

```java
Optional<String> optional = Optional.empty();
String result = optional.orElseThrow();
```

## Other changes

- **Thread-local handshakes:** permitted certain per-thread operations without forcing every Java thread to reach a global VM safepoint, aiding JVM responsiveness.
- **Heap allocation on alternative memory devices:** explored the ability to allocate the Java heap on supported alternative storage or memory devices.
- Additional runtime and toolchain improvements were also included.

## References

- [Java 10 Features and Enhancements](https://howtodoinjava.com/java10/java10-features/)
- [Guide to Java 10](https://www.baeldung.com/java-10-overview)
- [Oracle Java 10 Class Data Sharing documentation](https://docs.oracle.com/javase/10/vm/class-data-sharing.htm#JSJVM-GUID-7EAA3411-8CF0-4D19-BD05-DF5E1780AA91)

<!-- @include: @article-footer.snippet.md -->
