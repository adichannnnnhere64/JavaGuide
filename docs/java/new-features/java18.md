---
title: "Java 18 Features: UTF-8 Defaults, Simple Web Server, and Vector API"
description: "Java 18 updates including UTF-8 by default, jwebserver, Javadoc snippets, core reflection, vector operations, address resolution, and foreign-memory APIs."
category: Java
tag:
  - New Java Features
head:
  - - meta
    - name: keywords
      content: "Java 18,JDK 18,UTF-8 by default,Simple Web Server,Javadoc snippets,Vector API,Foreign Function Memory API"
---

Java 18 was released on **March 22, 2022** as a non-LTS feature release.

JDK 18 introduced eight JEPs. This overview highlights the following:

- [JEP 400: UTF-8 by Default](https://openjdk.java.net/jeps/400)
- [JEP 408: Simple Web Server](https://openjdk.java.net/jeps/408)
- [JEP 413: Code Snippets in Java API Documentation](https://openjdk.java.net/jeps/413)
- [JEP 416: Reimplement Core Reflection with Method Handles](https://openjdk.java.net/jeps/416)
- [JEP 417: Vector API (Third Incubator)](https://openjdk.java.net/jeps/417)
- [JEP 418: Internet-Address Resolution SPI](https://openjdk.java.net/jeps/418)
- [JEP 419: Foreign Function & Memory API (Second Incubator)](https://openjdk.java.net/jeps/419)

The following illustration compares Java feature releases from JDK 8 through later versions:

![JDK 8 through JDK 25 release timeline](https://oss.javaguide.cn/github/javaguide/java/new-features/jdk8~jdk24.png)

Further reading:

- [OpenJDK JDK 18 project page](https://openjdk.java.net/projects/jdk/18/)
- [IntelliJ IDEA support for Java 18 (Chinese)](https://mp.weixin.qq.com/s/PocFKR9z9u7-YCZHsrA5kQ)

## JEP 400: UTF-8 by Default

Java 18 made **UTF-8 the default charset** for the standard Java APIs covered by this proposal.

In Java 17 and earlier, the default charset commonly depended on the operating system and locale. Programs could therefore work on one computer but produce incorrect characters on another—for example, when reading a text file on Windows that had been written with a different default encoding on macOS.

Using an explicit charset for external data remains a good practice when a protocol or file format specifies one.

## JEP 408: Simple Web Server

Java 18 introduced `jwebserver`, a small command-line server for serving static files:

```bash
$ jwebserver
Binding to loopback by default. For all interfaces use "-b 0.0.0.0" or "-b ::".
Serving /cwd and subdirectories on 127.0.0.1 port 8000
URL: http://127.0.0.1:8000/
```

This server is intended for development, testing, and simple file sharing. It does **not** implement CGI or a servlet container, nor should it be mistaken for a production application server.

## JEP 413: Code Snippets in Java API Documentation

Before Java 18, developers could embed examples in Javadoc using `<pre>{@code ...}</pre>`:

```java
<pre>{@code
    lines of source code
}</pre>
```

This format was sometimes awkward for longer, structured code examples.

Java 18 added the `@snippet` tag for clearer, easier-to-maintain examples:

```java
/**
 * The following code shows how to use {@code Optional.isPresent}:
 * {@snippet :
 * if (v.isPresent()) {
 *     System.out.println("v: " + v.get());
 * }
 * }
 */
```

Snippets can improve formatting and make it easier to maintain documentation examples.

## JEP 416: Reimplement Core Reflection with Method Handles

Java 18 reimplemented important core reflection mechanisms using **method handles**, affecting reflective operations involving methods, constructors, and fields.

The public reflection APIs did not change as a result of this implementation change. Some operations performed better in benchmarks, but performance depends on whether reflective objects are constant and how the JIT optimizes their use; the change should not be described as making every reflection workload unconditionally faster.

OpenJDK's comparative benchmark results are shown below:

![Reflection benchmark comparison](https://oss.javaguide.cn/github/javaguide/java/new-features/JEP416Benchmark.png)

## JEP 417: Vector API (Third Incubator)

The Vector API was originally introduced in [JEP 338](https://openjdk.java.net/jeps/338) as an [incubating API](http://openjdk.java.net/jeps/11) in Java 16. It went through further incubation in [Java 17 (JEP 414)](https://openjdk.java.net/jeps/414), [Java 18 (JEP 417)](https://openjdk.java.net/jeps/417), and [Java 19 (JEP 426)](https://openjdk.java.net/jeps/426).

The API expresses **data-parallel vector operations** in a platform-independent way. A JVM can compile suitable vector computations into SIMD instructions supported by the target CPU, potentially improving performance over equivalent scalar loops.

For example, here is a scalar computation over arrays:

```java
void scalarComputation(float[] a, float[] b, float[] c) {
   for (int i = 0; i < a.length; i++) {
        c[i] = (a[i] * a[i] + b[i] * b[i]) * -1.0f;
   }
}
```

The corresponding Vector API approach is:

```java
static final VectorSpecies<Float> SPECIES = FloatVector.SPECIES_PREFERRED;

void vectorComputation(float[] a, float[] b, float[] c) {
    int i = 0;
    int upperBound = SPECIES.loopBound(a.length);
    for (; i < upperBound; i += SPECIES.length()) {
        // FloatVector va, vb, vc;
        var va = FloatVector.fromArray(SPECIES, a, i);
        var vb = FloatVector.fromArray(SPECIES, b, i);
        var vc = va.mul(va)
                   .add(vb.mul(vb))
                   .neg();
        vc.intoArray(c, i);
    }
    for (; i < a.length; i++) {
        c[i] = (a[i] * a[i] + b[i] * b[i]) * -1.0f;
    }
}

```

JDK 18 refined the API and its implementation. Because this was an **incubator** feature, production users needed to account for API evolution and module configuration.

## JEP 418: Internet-Address Resolution SPI

Java 18 introduced a **service-provider interface (SPI)** for mapping hostnames to IP addresses and vice versa. It allows the `java.net.InetAddress` API to use an alternative name-resolution provider instead of relying exclusively on the platform's built-in resolver.

## JEP 419: Foreign Function & Memory API (Second Incubator)

The Foreign Function & Memory API provides mechanisms for calling native functions and accessing memory outside the JVM-managed heap. Its goal is to make native interoperability safer and easier than low-level approaches that rely entirely on JNI.

The first incubator appeared in [JEP 412](https://openjdk.java.net/jeps/412) for Java 17; the second incubator appeared in [JEP 419](https://openjdk.org/jeps/419) in Java 18; and it entered preview through [JEP 424](https://openjdk.org/jeps/424) in Java 19.

See the [Java 19 features overview](./java19.md) for more on the API's development. As with other incubating or preview features, consult the documentation for the exact JDK release you target.

<!-- @include: @article-footer.snippet.md -->
