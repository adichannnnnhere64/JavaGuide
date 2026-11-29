---
title: "Java 9 Features: Modules, JShell, Collection Factories, and More"
description: "Highlights of Java 9, including JPMS modules and jlink, JShell, compact strings, G1 GC, collection factories, Stream and Optional enhancements, and process APIs."
category: Java
tag:
  - New Java Features
head:
  - - meta
    - name: keywords
      content: "Java 9,JDK 9,JPMS,module system,jlink,JShell,List.of,Set.of,Map.of,Stream,VarHandle"
---

**Java 9** was released on September 21, 2017. It arrived more than three years after Java 8 and introduced several major platform changes, most notably the **Java Platform Module System (JPMS)**. It also expanded the collections, streams, and standard APIs.

JDK 9 is not a long-term support (LTS) release. Oracle's LTS-designated versions include JDK 8, 11, 17, 21, and 25.

Key changes covered here include:

- [JEP 222: Java Shell Tool (JShell)](https://openjdk.org/jeps/222)
- [JEP 261: Module System](https://openjdk.org/jeps/261)
- [JEP 248: G1 Becomes the Default Garbage Collector](https://openjdk.org/jeps/248)
- [JEP 254: Compact Strings](https://openjdk.org/jeps/254)
- [JEP 193: Variable Handles](https://openjdk.org/jeps/193)

The diagram below summarizes JDK feature releases and dates from JDK 8 onward:

![Java release timeline](https://oss.javaguide.cn/github/javaguide/java/new-features/jdk8~jdk24.png)

## JEP 222: Java Shell Tool (JShell)

**JShell** is an interactive read-eval-print loop (REPL) introduced in Java 9. It allows developers to enter Java expressions or statements and see their results immediately, somewhat like Python's interactive shell.

![JShell example](https://oss.javaguide.cn/java-guide-blog/image-20210816083417616.png)

**Why is JShell useful?**

1. Beginners can run their first Java expressions without creating a full class and main method.
2. Developers can quickly check small code snippets and API behavior without opening an IDE project.
3. It complements rather than replaces an IDE for larger programs.

**How does JShell differ from normal Java source files?**

1. JShell automatically compiles and evaluates snippets as they are entered; developers need not invoke `javac` and `java` separately.
2. A variable declaration can be replaced by a later compatible declaration or snippet.
3. Standalone expressions such as `1 + 1` can be evaluated directly.

## JEP 261: Module System

Java 9 introduced the **Java Platform Module System**, developed through [Project Jigsaw](https://openjdk.java.net/projects/jigsaw/).

A module is a uniquely named, reusable group of related packages, resources, and a **module descriptor** (`module-info.java`).

A JAR containing a valid module descriptor is an **explicit module**. A traditional non-modular JAR placed on the module path may instead be treated as an **automatic module**, subject to the system's naming and compatibility rules.

![Java module structure](https://oss.javaguide.cn/java-guide-blog/module-structure.png)

The JDK itself was reorganized into 94 modules. With the [`jlink` tool (JEP 282)](http://openjdk.java.net/jeps/282), developers can assemble customized runtime images containing the modules their applications require. These images can be much smaller than a complete JDK distribution.

A module descriptor can use `exports` to expose public types in a package to other modules:

```java
module my.module {
    // Export the package's public types to other modules
    exports com.my.package.name;
}

module my.module {
    // Export the package only to the named module
    exports com.my.package.name to com.specific.module;
}
```

The two declarations above are **alternative examples**, not modules meant to be compiled together under one name. Module descriptors may also use `requires`, `opens`, `uses`, and `provides` as appropriate.

Further reading:

- [Project Jigsaw: Module System Quick-Start Guide](https://openjdk.java.net/projects/jigsaw/quick-start)
- [Java 9 Modules: Part 1](https://stacktraceguru.com/java9/module-introduction)
- [Java 9 Explained, Part 2: Modules (Chinese)](http://www.cnblogs.com/IcanFixIt/p/6947763.html)

## JEP 248: G1 Becomes the Default Garbage Collector

For a typical server-class JVM, Java 8 defaulted to the Parallel garbage collectors for young and old generations. Java 9 changed the default to **G1 (Garbage-First Garbage Collector)**.

G1 had been available since earlier Java releases and was designed to balance throughput with more predictable garbage-collection pauses. The Concurrent Mark Sweep (CMS) collector was deprecated in Java 9, though it was not removed at that point.

## JEP 193: Variable Handles

A **variable handle** represents access to a variable, such as an instance field, static field, array element, or another supported variable location.

Java 9 introduced `java.lang.invoke.VarHandle`, which can be obtained using methods such as those exposed by `MethodHandles.Lookup`.

`VarHandle` provides a standard API for atomic and memory-ordering operations, including access modes with volatile, acquire/release, or other ordering semantics. It can replace some low-level uses of `sun.misc.Unsafe` and complement operations available through the atomic classes.

## API enhancements

Not every JDK API change requires a JEP (Java Enhancement Proposal). JEPs usually cover changes that require coordinated design and review, while smaller library improvements can be developed through ordinary JDK issue tracking and review.

### Collection enhancements

Java 9 introduced convenient factories such as `List.of()`, `Set.of()`, `Map.of()`, and `Map.ofEntries()`:

```java
List.of("Java", "C++");
Set.of("Java", "C++");
Map.of("Java", 1, "C++", 2);
```

These create **unmodifiable** collections. Operations that modify their contents, such as `add()`, `remove()`, or `set()`, throw `UnsupportedOperationException`. The factories also reject `null` elements, keys, or values as applicable.

### Stream enhancements

Java 9 introduced `Stream.ofNullable()`, `takeWhile()`, `dropWhile()`, and a three-argument overload of `Stream.iterate()`.

**`ofNullable()`** creates either a single-element stream or an empty stream depending on whether its input is null:

```java
Stream<String> stringStream = Stream.ofNullable("Java");
System.out.println(stringStream.count());// 1
Stream<String> nullStream = Stream.ofNullable(null);
System.out.println(nullStream.count());//0
```

**`takeWhile()`** yields the longest prefix of an **ordered** stream whose elements satisfy the predicate:

```java
List<Integer> integerList = List.of(11, 33, 66, 8, 9, 13);
integerList.stream().takeWhile(x -> x < 50).forEach(System.out::println);// 11 33
```

**`dropWhile()`** skips the matching prefix, then yields the remaining elements:

```java
List<Integer> integerList2 = List.of(11, 33, 66, 8, 9, 13);
integerList2.stream().dropWhile(x -> x < 50).forEach(System.out::println);// 66 8 9 13
```

**`iterate(seed, hasNext, next)`** generates a stream with a termination predicate:

```java
public static<T> Stream<T> iterate(final T seed, final UnaryOperator<T> f) {
}
// New overload
public static<T> Stream<T> iterate(T seed, Predicate<? super T> hasNext, UnaryOperator<T> next) {

}
```

Compared with the original two-argument overload, the new form can stop without adding a separate `limit()` stage:

```java
// Original iterate() with limit()
Stream.iterate(1, i -> i + 1).limit(10).forEach(System.out::println);
// New iterate() overload with a termination predicate
Stream.iterate(1, i -> i <= 10, i -> i + 1).forEach(System.out::println);
```

### Optional enhancements

`Optional` gained methods such as `ifPresentOrElse()`, `or()`, and `stream()`.

**`ifPresentOrElse()`** takes a `Consumer` for a present value and a `Runnable` for the empty case:

```java
public void ifPresentOrElse(Consumer<? super T> action, Runnable emptyAction)

Optional<Object> objectOptional = Optional.empty();
objectOptional.ifPresentOrElse(System.out::println, () -> System.out.println("Empty!!!"));// Empty!!!
```

**`or()`** calls a `Supplier` of an alternative `Optional` if the original one is empty:

```java
public Optional<T> or(Supplier<? extends Optional<? extends T>> supplier)

Optional<Object> objectOptional = Optional.empty();
objectOptional.or(() -> Optional.of("java")).ifPresent(System.out::println);//java
```

### String enhancements

Before Java 9, common `String` implementations stored text using `char[]` internally. Java 9's **compact strings** use a `byte[]` plus encoding metadata, allowing many Latin-1 strings to consume less memory while retaining Java's UTF-16-based `String` API semantics.

```java
public final class String implements java.io.Serializable,Comparable<String>, CharSequence {
    // @Stable marks a field treated as stable by the VM under defined conditions
    @Stable
    private final byte[] value;
}
```

The source excerpt is illustrative: the actual internal representation also uses a coder field and implementation-specific details.

### Interface enhancements

Java 9 allows **private methods in interfaces**, enabling shared implementation logic among interface default and static methods:

```java
public interface MyInterface {
    private void methodPrivate(){
    }
}
```

Private interface methods are implementation helpers and are not inherited as public API.

### I/O enhancements

Before Java 9, resources inside `try-with-resources` were typically declared in the resource specification:

```java
try (Scanner scanner = new Scanner(new File("testRead.txt"));
    PrintWriter writer = new PrintWriter(new File("testWrite.txt"))) {
    // omitted
}
```

Java 9 allows a **final or effectively final** existing variable in a `try-with-resources` statement:

```java
final Scanner scanner = new Scanner(new File("testRead.txt"));
PrintWriter writer = new PrintWriter(new File("testWrite.txt"));
try (scanner; writer) {
    // omitted
}
```

An *effectively final* variable is never assigned a different value after its initial assignment, even if it is not declared with the `final` keyword. In the example, `writer` is effectively final.

### Process API

Java 9 introduced the `java.lang.ProcessHandle` API for inspecting and managing operating-system processes, which is useful for monitoring child processes and long-running applications:

```java
// Get the current JVM process
ProcessHandle currentProcess = ProcessHandle.current();
// Print its process ID
System.out.println(currentProcess.pid());
// Print available process information
System.out.println(currentProcess.info());
```

![ProcessHandle API overview](https://oss.javaguide.cn/java-guide-blog/image-20210816104614414.png)

### Other API enhancements

**Reactive Streams:** Java 9 introduced the `java.util.concurrent.Flow` API, defining `Flow.Publisher`, `Flow.Subscriber`, `Flow.Subscription`, and `Flow.Processor`. It also provides `SubmissionPublisher` as a convenient publisher implementation.

For background, see [Java 9 Explained, Part 17: Reactive Streams (Chinese)](https://www.cnblogs.com/IcanFixIt/p/7245377.html).

## Other changes

- **Platform logging API:** Java 9 introduced the `System.Logger` and `System.LoggerFinder` facilities so the JDK and applications can integrate with configurable logging providers.
- **CompletableFuture:** added methods such as `completeAsync()` and `orTimeout()`.
- **Nashorn:** Java 9 improved its JavaScript engine with additional ECMAScript support; Nashorn was later deprecated in Java 11 and removed in Java 15.
- **I/O streams:** new methods simplified reading and transferring data from `InputStream`.
- **Cryptographic algorithms:** Java 9 added SHA-3 algorithms, including SHA3-224, SHA3-256, SHA3-384, and SHA3-512.
- **Method handles:** the `java.lang.invoke.MethodHandles` API gained additional utilities.

## References

- Java version history: <https://en.wikipedia.org/wiki/Java_version_history>
- JDK 9 and update release notes: <https://www.oracle.com/java/technologies/javase/9-all-relnotes.html>
- *An In-Depth Look at New Java Features* (Chinese course) — JShell introduction
- New Features in Java 9: <https://www.baeldung.com/new-java-9>
- Java Try-with-Resources: <https://www.baeldung.com/java-try-with-resources>

<!-- @include: @article-footer.snippet.md -->
