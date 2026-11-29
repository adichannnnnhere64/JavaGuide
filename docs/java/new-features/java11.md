---
title: "Java 11 Features: HTTP Client, ZGC, String APIs, and More"
description: "Learn about Java 11 LTS improvements, including the standard HTTP Client, lambda parameter syntax, single-file programs, experimental ZGC, and enhanced String and Optional APIs."
category: Java
tag:
  - New Java Features
head:
  - - meta
    - name: keywords
      content: "Java 11,JDK 11,LTS,HTTP Client,ZGC,String methods,Optional,single-file source execution"
---

**Java 11** was released on September 25, 2018. It was the first long-term-support (LTS) release after Java 8 and an important upgrade for many enterprise applications. Oracle's published support roadmap has listed Java 11 Extended Support through January 2032; exact support entitlements depend on the vendor and distribution.

The figure below illustrates Oracle's published JDK support timeline:

![Oracle JDK support timeline](https://oss.javaguide.cn/github/javaguide/java/new-features/4c1611fad59449edbbd6e233690e9fa7.png)

The following timeline compares the major feature releases from JDK 8 through later versions:

![JDK 8 to JDK 25 release timeline](https://oss.javaguide.cn/github/javaguide/java/new-features/jdk8~jdk24.png)

This article covers several notable JEPs:

- [JEP 321: HTTP Client (Standard)](https://openjdk.org/jeps/321)
- [JEP 323: Local-Variable Syntax for Lambda Parameters](https://openjdk.org/jeps/323)
- [JEP 330: Launch Single-File Source-Code Programs](https://openjdk.org/jeps/330)
- [JEP 333: ZGC (Experimental)](https://openjdk.org/jeps/333)

## JEP 321: Standard HTTP Client

Java 11 standardized the HTTP Client API that had been introduced in incubating form in Java 9 and refined in Java 10. It supports both synchronous requests and asynchronous non-blocking operations.

The package moved from `jdk.incubator.http` to `java.net.http`. Its asynchronous interface uses `CompletableFuture` to represent responses.

```java
var request = HttpRequest.newBuilder()
    .uri(URI.create("https://javastack.cn"))
    .GET()
    .build();
var client = HttpClient.newHttpClient();

// Synchronous
HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
System.out.println(response.body());

// Asynchronous
client.sendAsync(request, HttpResponse.BodyHandlers.ofString())
    .thenApply(HttpResponse::body)
    .thenAccept(System.out::println);
```

## JEP 333: ZGC, a Scalable Low-Latency Garbage Collector (Experimental)

**ZGC** stands for *Z Garbage Collector*. It was designed for scalable garbage collection with low pause times.

Its original design objectives included:

- Keeping garbage collection pauses to 10 milliseconds or less.
- Supporting heaps ranging from hundreds of megabytes to several terabytes.
- Limiting the impact on application throughput relative to established collectors such as G1.
- Enabling further collector improvements through colored pointers and load barriers.
- Initially supporting only Linux/x64.

**Historical context:** ZGC was experimental in Java 11 and initially supported Linux/x64. It became a production feature in Java 15, and generational ZGC was introduced in Java 21. The original Java 11 restrictions should not be mistaken for present-day ZGC limitations.

ZGC uses sophisticated concurrent marking and relocation techniques to minimize stop-the-world pauses. Its design substantially changed conventional collection approaches.

For more detail, see [Exploring and Using ZGC at Meituan](https://tech.meituan.com/2020/08/06/new-zgc-practice-in-meituan.html).

## JEP 323: Local-Variable Syntax for Lambda Parameters

Java 10 introduced local variable type inference with `var`. It lets the compiler determine a local variable's static type from its initializer.

Java 10's restrictions included: `var` was intended for suitable local declarations, those declarations needed initializers, and it could not be used for fields or ordinary method parameters. Lambda parameter declarations did not yet support this syntax.

Java 11 allowed `var` in implicitly typed lambda parameter lists, which can also be useful when applying annotations consistently to lambda parameters.

```java
// The following declarations express equivalent lambda behavior.
// They should be treated as alternatives, not declared in the same scope.
Consumer<String> consumer = (var i) -> System.out.println(i);
Consumer<String> consumer = (String i) -> System.out.println(i);
```

## JEP 330: Launch Single-File Source-Code Programs

Java 11 introduced source-file launching for simple Java programs. For example, developers can run a single source file using the `java` launcher without first running `javac` manually.

The launcher compiles the source in memory and executes the resulting program without producing a normal `.class` file on disk. This makes quick experiments and small scripts easier.

Source-file mode is particularly useful for beginners and short utilities. It is not equivalent to an unrestricted build system: dependencies and class visibility must follow the feature's rules.

## API enhancements

Not every standard-library addition has its own **Java Enhancement Proposal (JEP)**. JEPs typically describe larger language, VM, or platform changes; smaller API changes may be reviewed through ordinary **JDK Bug System (JBS)** issues.

For example, additions such as `String.isBlank()` were delivered as part of standard-library evolution.

### String enhancements

Java 11 introduced several convenient `String` methods:

```java
// Check whether a string contains only whitespace.
" ".isBlank(); // true
// Remove leading and trailing Unicode whitespace.
" Java ".strip(); // "Java"
// Remove leading whitespace.
" Java ".stripLeading(); // "Java "
// Remove trailing whitespace.
" Java ".stripTrailing(); // " Java"
// Repeat a string a given number of times.
"Java".repeat(3); // "JavaJavaJava"
// Return a stream of lines separated by line terminators.
"A\nB\nC".lines().count(); // 3
"A\nB\nC".lines().collect(Collectors.toList());
```

### Optional enhancements

Java 11 added `Optional.isEmpty()`, which makes checking for an absent value more readable:

```java
var op = Optional.empty();
System.out.println(op.isEmpty()); // true if the Optional is empty
```

## Other notable features

- **Epsilon garbage collector:** a no-op GC that performs allocations but does not reclaim objects, primarily intended for testing, performance experiments, and short-lived workloads.
- **Low-overhead heap profiling:** sampling of Java heap allocations with access through the Java Virtual Machine Tool Interface (JVMTI).
- **TLS 1.3:** support for the modern Transport Layer Security 1.3 protocol (RFC 8446), improving both security and connection behavior.
- **Java Flight Recorder (JFR):** functionality previously associated with commercial tooling became available in OpenJDK, enabling wider use of low-overhead runtime event recording.
- Further performance and API improvements were included.

## References

- [JDK 11 Release Notes](https://www.oracle.com/java/technologies/javase/11-relnote-issues.html)
- [Java 11 Features and Comparison](https://www.geeksforgeeks.org/java-11-features-and-comparison/)

<!-- @include: @article-footer.snippet.md -->
