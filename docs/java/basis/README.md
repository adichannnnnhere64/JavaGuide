---
title: "Java Fundamentals: Syntax, OOP, Generics, Reflection, Proxies and Serialization"
description: "Learn Java fundamentals and prepare for interviews: syntax, object-oriented programming, keywords, pass-by-value, generics, reflection, proxies, serialization, SPI, Unsafe and syntactic sugar."
category: Java
tag:
  - Java
  - Java Fundamentals
  - Java Interviews
sitemap:
  changefreq: weekly
  priority: 0.9
head:
  - - meta
    - name: keywords
      content: "Java fundamentals,Java interview questions,Java keywords,pass-by-value,Java generics,reflection,proxies,serialization,Java SPI,Unsafe,syntactic sugar"
---

Java fundamentals provide the foundation for collections, concurrency, the JVM, Spring, and other backend technologies. Learning them means more than memorizing syntax: you should understand Java's object model, parameter passing, type erasure, reflective invocation, dynamic proxies, serialization boundaries, and framework extension mechanisms.

## Who should read this?

- Beginners connecting Java syntax with the language's key mechanisms.
- Interview candidates reviewing core Java topics and identifying gaps.
- Developers who have written Java applications but want a deeper understanding of reflection, proxies, generics, SPI, or serialization.
- Engineers preparing to study collection implementations, concurrent programming, the JVM, or Spring source code.

## Key learning objectives

- Understand Java syntax, object-oriented programming, exceptions, common classes, keywords, and subtle language behavior.
- Distinguish pass-by-value from object mutation and understand how reference variables behave during method calls.
- Learn generics, wildcards, type erasure, and their implications for collections, API design, and reflection.
- Understand reflection, dynamic proxies, and the Java Service Provider Interface (SPI).
- Avoid common pitfalls involving serialization, `BigDecimal`, `Unsafe`, and syntactic sugar.

## Suggested reading order

1. [Java fundamentals interview questions, part 1](./java-basic-questions-01.md) — review syntax, OOP, and commonly used classes.
2. [Part 2](./java-basic-questions-02.md) and [part 3](./java-basic-questions-03.md) — continue with exceptions, generics, reflection, annotations, and tricky questions.
3. [Java keywords](./java-keyword-summary.md) and [pass-by-value](./why-there-only-value-passing-in-java.md) — clear up frequently misunderstood language rules.
4. [Generics and wildcards](./generics-and-wildcards.md), [reflection](./reflection.md), and [proxies](./proxy.md) — understand mechanisms used extensively by frameworks.
5. [Serialization](./serialization.md), [SPI](./spi.md), and [Unsafe](./unsafe.md) — explore implementation details and extensibility.

## Essential articles

### Interview fundamentals

- [Java interview questions, part 1](./java-basic-questions-01.md) — language characteristics, syntax, OOP, common classes, and pitfalls.
- [Java interview questions, part 2](./java-basic-questions-02.md) — exceptions, generics, reflection, annotations, and related concepts.
- [Java interview questions, part 3](./java-basic-questions-03.md) — more advanced fundamentals and subtle language behavior.

### Language mechanisms

- [Java keywords](./java-keyword-summary.md) — what `final`, `static`, `this`, `super`, and other keywords mean.
- [Why Java is pass-by-value](./why-there-only-value-passing-in-java.md) — why changing an object's fields does not imply pass-by-reference.
- [Generics and wildcards](./generics-and-wildcards.md) — generic types, bounded wildcards, type erasure, and practical applications.
- [Syntactic sugar](./syntactic-sugar.md) — how the compiler handles enhanced `for` loops, boxing, unboxing, enums, and lambdas.

### Framework building blocks

- [Reflection](./reflection.md) — `Class` objects, reflective invocation, performance overhead, and use cases.
- [Proxies](./proxy.md) — static proxies, JDK dynamic proxies, and CGLIB proxies.
- [Service Provider Interface (SPI)](./spi.md) — service discovery and plugin-based extensibility.
- [Serialization](./serialization.md) — `serialVersionUID`, security concerns, and alternatives.

### Practical details

- [BigDecimal](./bigdecimal.md) — monetary calculations, precision, rounding, and constructors.
- [Representing money with long or BigDecimal](./money-long-vs-bigdecimal.md) — minor currency units, rounding, overflow, and database design.
- [Java Unsafe](./unsafe.md) — off-heap memory, CAS, field offsets, and low-level JDK functionality.

## Frequently asked questions

- Is Java pass-by-value or pass-by-reference? Why can a method modify an object's fields?
- How do `==` and `equals()` differ? Why should you override `hashCode()` when overriding `equals()`?
- When should you use `String`, `StringBuilder`, or `StringBuffer`?
- What do `final`, `static`, `this`, and `super` do?
- What is type erasure? How do `List<String>` and `List<Integer>` differ at runtime?
- Why can reflection be slower than direct access? When is it useful?
- How do JDK dynamic proxies and CGLIB proxies differ?
- Why is built-in Java object serialization often discouraged?
- Why is a string constructor usually recommended for `BigDecimal`?
- Should you represent money using `long` values in minor units or `BigDecimal`?

## Related topics

- [Java learning guide](../)
- [Java collections](../collection/)
- [Java concurrency](../concurrent/)
- [JVM](../jvm/)
- [Spring](../../system-design/framework/spring/)

<!-- @include: @article-footer.snippet.md -->
