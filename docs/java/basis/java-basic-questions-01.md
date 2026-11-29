---
title: "Java Interview Questions Part 1: Fundamentals, JVM, Types and Methods"
description: "Core Java interview preparation covering language features, JVM/JDK/JRE, bytecode, JIT/AOT, OpenJDK, syntax, primitive types, autoboxing, and methods."
category: Java
tag:
  - Java Fundamentals
head:
  - - meta
    - name: keywords
      content: "Java fundamentals,JVM,JDK,JRE,Java SE,bytecode,autoboxing,primitive types,method overloading,Java interview questions"
---

## Basic concepts and common knowledge

### What are the main features of the Java language?

1. **Approachable syntax:** Java is relatively straightforward to learn.
2. **Object-oriented features:** encapsulation, inheritance, and polymorphism.
3. **Platform independence:** compatible JVM implementations execute portable bytecode on different operating systems.
4. **Multithreading:** the standard library provides threads and extensive concurrency utilities.
5. **Reliability:** exception handling and automatic memory management help build robust software.
6. **Security:** language access controls, memory safety, and runtime mechanisms provide safeguards.
7. **Performance:** just-in-time compilation and other JVM optimizations can deliver strong performance.
8. **Networking:** the platform provides convenient networking APIs.
9. **Compilation and interpretation:** common JVM implementations combine them.

> **Correction ([issue #544](https://github.com/Snailclimb/JavaGuide/issues/544)):** Since C++11, C++ has included a standard threading library, including `std::thread` and `std::async`. C++ is not inherently without multithreading support. See the [C++ thread reference](http://www.cplusplus.com/reference/thread/thread/?kw=thread).

**Beyond "Write Once, Run Anywhere":** Java's portability has been an important advantage for decades, but virtualization and container tools such as Docker have made cross-environment deployment easier for many ecosystems. The original author considers **Java's mature ecosystem** an especially important modern strength.

### Java SE vs. Java EE

- **Java SE (Standard Edition):** the foundation of the Java platform, with the language, runtime, and standard APIs used in desktop and backend applications.
- **Java EE (Enterprise Edition):** historically built on Java SE, providing enterprise specifications for technologies including Servlet, JSP, EJB, JPA, JTA, and JMS. Modern Java EE has evolved into **Jakarta EE** under the Eclipse Foundation.

Java SE supplies the basic platform, while enterprise Java specifications define additional capabilities for larger server-side systems.

**Java ME (Micro Edition)** is a Java platform historically aimed at embedded or resource-limited consumer devices. It is less central to mainstream Java backend work today.

### ⭐️ JVM vs. JDK vs. JRE

#### JVM

The **Java Virtual Machine (JVM)** executes Java class-file bytecode. Compatible implementations exist for Windows, Linux, macOS, and other systems, enabling the same bytecode to run without a platform-specific compilation step.

Languages such as Java, Groovy, Kotlin, JRuby, and Clojure can compile to JVM class files, letting different languages use a compatible runtime.

![Languages running on the JVM](https://oss.javaguide.cn/github/javaguide/java/basis/java-virtual-machine-program-language-os.png)

**The JVM is a specification rather than one product.** HotSpot is widely used, but other implementations have included OpenJ9, Zing, and JRockit. Developers can implement their own JVM if it complies with the specification.

See [Comparison of Java virtual machines](https://en.wikipedia.org/wiki/Comparison_of_Java_virtual_machines) and the [Java SE specifications](https://docs.oracle.com/javase/specs/index.html).

![](https://oss.javaguide.cn/github/javaguide/java/basis/JavaSeSpecifications.jpg)

#### JDK and JRE

The **Java Development Kit (JDK)** provides tools for developing, compiling, debugging, and running Java applications. Examples include `javac`, `javadoc`, `jdb`, `jconsole`, and `javap`.

Historically, the **Java Runtime Environment (JRE)** included:

1. **JVM:** executes compatible bytecode.
2. **Class libraries:** implement the standard Java APIs, including I/O, networking, and data structures.

The JDK traditionally included a runtime plus development tools. Some applications, such as those compiling Java source at runtime, require compiler capabilities. Using the core Java reflection API itself does **not** require a separate development compiler.

![The JDK, JRE and JVM relationship](https://oss.javaguide.cn/github/javaguide/java/basis/jdk-include-jre.png)

Java 9 introduced the module system and [`jlink` (JEP 282)](http://openjdk.java.net/jeps/282), a tool that can create custom runtime images using only the required modules. Oracle stopped distributing a separate conventional JRE download in the same way beginning with Java 11.

The [Java 9 features article](https://javaguide.cn/java/new-features/java9.html) explains this change:

> The JDK was reorganized into 94 modules. `jlink` can assemble a customized image containing only the modules an application depends on, potentially making runtime distributions much smaller.

Custom runtime images can help containerization, deployment, memory use, and operational management.

### ⭐️ What is Java bytecode, and why is it useful?

**Bytecode** is the instruction format contained in Java class files, typically ending in `.class`. It targets the JVM instruction set rather than a particular processor, making it possible for one compiled program to run on multiple operating systems.

The runtime may interpret bytecode or compile it into native machine instructions, allowing optimizations while preserving portability.

**Typical source-to-execution flow:**

![Java source to machine code](https://oss.javaguide.cn/github/javaguide/java/basis/java-code-to-machine-code.png)

The transition from class-file bytecode to native instructions is especially important. HotSpot may initially interpret a method, detect frequently executed code paths, and compile them using its **JIT (Just-in-Time)** compiler. Later execution can reuse the native machine code.

This helps explain why Java is often said to combine compilation and interpretation. However, the JVM specification does not require every implementation to use a particular interpreter or JIT.

Further reading:

- [Java Just-in-Time Compilation — Meituan](https://mp.weixin.qq.com/s/7PH8o1tbjLsM4-nOnjbwLw)
- [Building Microservices Using Static Compilation — Alibaba](https://mp.weixin.qq.com/s/4haTyXUmh8m-dBQaEzwDJw)

![Bytecode and JIT compilation](https://oss.javaguide.cn/github/javaguide/java/basis/java-code-to-machine-code-with-jit.png)

> HotSpot collects execution data and identifies hot methods and loops. The most frequently executed paths may account for a large share of application CPU use, so compiling those paths can be beneficial. Repeated execution does not automatically guarantee higher performance: results depend on profiling, optimization, and workload.

The following diagrams show how JDK, JRE, JVM, and JIT relate, as well as a simplified JVM structure.

![JDK, JRE, JVM and JIT](https://oss.javaguide.cn/github/javaguide/java/basis/jdk-jre-jvm-jit.png)

![Simplified JVM structure](https://oss.javaguide.cn/github/javaguide/java/basis/jvm-rough-structure-model.png)

### ⭐️ Why does Java combine compilation with interpretation?

The traditional classification distinguishes:

- **Compiled languages:** compilers translate source ahead of execution, commonly into native machine code. Examples include C, C++, Go, and Rust.
- **Interpreted languages:** runtimes execute instructions through an interpreter or intermediate representation. Examples often include Python, JavaScript, and PHP.

![Compiled versus interpreted languages](https://oss.javaguide.cn/github/javaguide/java/basis/compiled-and-interpreted-languages.png)

This distinction is simplified. Many runtimes combine bytecode, interpretation, JIT compilation, AOT compilation, and other optimization techniques.

A typical Java program is compiled by `javac` into bytecode. HotSpot may interpret that bytecode initially and compile selected hot paths into native instructions while the program runs. Other JVM implementations may choose different strategies.

For historical context, see the original article's Wikipedia references on compiled languages, interpreters, bytecode, and just-in-time compilation.

### What are AOT's benefits, and why not always use AOT?

**Ahead-of-Time compilation (AOT)** compiles code before the application runs. **Just-in-Time compilation (JIT)** compiles code during execution, using observed runtime behavior to guide optimizations.

Java 9 introduced an experimental AOT tool (`jaotc`) in JEP 295, but this feature was removed in JDK 17. Modern Java AOT discussions often focus on independent toolchains such as **GraalVM Native Image**.

AOT commonly improves cold-start behavior and can reduce runtime memory consumption. JIT can adapt to observed execution patterns and optimize hot code in long-running services. Results depend on the implementation, build options, workload, and possible **profile-guided optimization (PGO)**.

| Dimension | JIT (Just-in-Time) | AOT (Ahead-of-Time) |
| --- | --- | --- |
| **Compilation** | Compiles selected code during execution | Compiles application code as part of the build |
| **Startup** | May require interpretation and warmup | Often starts faster without JIT warmup |
| **Steady-state throughput** | Can optimize using runtime profiling | Depends on compiler and available build-time profiles |
| **Runtime memory** | Includes compiler, profiling data, and generated machine code | Native Image commonly reduces runtime memory requirements |
| **Runtime dependencies** | Needs a JVM and associated runtime | Native Image may produce a standalone native executable |
| **Dynamic features** | Supports runtime class loading, reflection, and bytecode generation | Closed-world analysis may need build-time metadata |
| **Typical uses** | Long-running high-throughput services | CLIs, serverless apps, rapid scaling, and cold-start-sensitive services |

<img src="https://oss.javaguide.cn/github/javaguide/java/basis/jit-vs-aot.png" alt="JIT vs AOT" style="zoom: 25%;" />

AOT's main practical advantages can include faster startup and smaller runtime footprints, but it is not universally faster. JIT remains valuable for workloads that benefit from continuous runtime profiling.

[GraalVM](https://www.graalvm.org/) offers Java runtime and compiler capabilities, including JIT and Native Image. See its [official documentation](https://www.graalvm.org/latest/docs/).

**Why not use GraalVM Native Image for everything?**

Native Image uses **closed-world analysis** at build time: it starts from known entry points and determines which code and metadata must be included in the executable. Classes only discovered dynamically at runtime may not be visible to static analysis.

This does not prevent applications from accepting dynamic inputs or constructing objects; it means that code not known at build time cannot automatically become part of the executable.

Consider this example, which receives a class name as a runtime argument:

**Additional references retained from the original article:**

- [Original source reference 1](https://zh.wikipedia.org/wiki/%25E7%25B7%25A8%25E8%25AD%25AF%25E8%25AA%259E%25E8%25A8%2580)
- [Original source reference 2](https://zh.wikipedia.org/wiki/%25E7%25B7%25A8%25E8%25AD%25AF%25E5%2599%25A8)
- [Original source reference 3](https://zh.wikipedia.org/wiki/%25E7%259B%25B4%25E8%25AD%25AF%25E8%25AA%259E%25E8%25A8%2580)
- [Original source reference 4](https://zh.wikipedia.org/wiki/%E7%9B%B4%E8%AD%AF%E5%99%A8)
- [Original source reference 5](https://zh.wikipedia.org/wiki/%E5%8D%B3%E6%99%82%E7%B7%A8%E8%AD%AF)
- [Original source reference 6](https://zh.wikipedia.org/wiki/%E5%AD%97%E8%8A%82%E7%A0%81)
- [Original source reference 7](https://zh.wikipedia.org/wiki/Java)
- [Original source reference 8](https://zh.wikipedia.org/wiki/LLVM)
- [Original source reference 9](https://cn.dubbo.apache.org/zh-cn/blog/2023/06/28/%25e8%25b5%25b0%25e5%2590%2591-native-%25e5%258c%2596springdubbo-aot-%25e6%258a%2580%25e6%259c%25af%25e7%25a4%25ba%25e4%25be%258b%25e4%25b8%258e%25e5%258e%259f%25e7%2590%2586%25e8%25ae%25b2%25e8%25a7%25a3/)
```java
String className = args[0];
Class<?> clazz = Class.forName(className);
Object instance = clazz.getDeclaredConstructor().newInstance();
```

Reflection, dynamic proxies, and JNI can still be used in a GraalVM Native Image application. When static analysis cannot determine which elements will be accessed dynamically, [reachability metadata](https://www.graalvm.org/latest/reference-manual/native-image/metadata/) may be required to declare accessible types, methods, fields, proxy interfaces, and JNI elements.

Dynamically generating and loading previously unknown Java bytecode at runtime is more restricted because that code did not exist during the build.

Spring supports Native Image through AOT processing. At build time, it can analyze the application context, generate Java code or proxies, and register `RuntimeHints` for reflection, resources, and proxy requirements. CGLIB and ASM can participate in this work when their bytecode generation is handled at build time. For details, consult the [Spring AOT reference](https://docs.spring.io/spring-framework/reference/core/aot.html).

AOT moves some work and configuration requirements to the build process, creating trade-offs in build duration, metadata management, and compatibility. Applications heavily reliant on Java agents or runtime-generated bytecode may be easier to operate with a JIT-based JVM. Workloads sensitive to startup speed and memory consumption may be more suitable for AOT.

### Oracle JDK vs. OpenJDK

**OpenJDK** is the open-source project where the Java SE reference implementation is developed. Sun began open-sourcing Java in 2006, and Oracle acquired Sun in 2010. Oracle JDK distributions are built substantially from OpenJDK source; historically they have sometimes differed in components, tooling, distribution, and licensing.

For Java 7, Oracle JDK and OpenJDK were already quite similar. A 2012 Oracle explanation described Oracle JDK builds as based on OpenJDK, with additions such as deployment tools, third-party components, documentation, and fonts.

> **Historical Oracle explanation, paraphrased:** Oracle JDK 7 was based on OpenJDK 7, with a limited number of additional components. Oracle planned to open-source more of the implementation over time, except for some commercially designated features.

Important differences and considerations include:

1. **Open source:** The [OpenJDK repository](https://github.com/openjdk/jdk) is openly developed and distributed under open-source terms. Oracle JDK distributions have historically included additional licensing provisions. Distinguish the license on source code from the license applicable to a particular binary build.
2. **Cost and licensing:** Oracle JDK license terms vary by release and update version. Certain updates have been offered under Oracle's **No-Fee Terms and Conditions (NFTC)** license, allowing free use during a specified window. Oracle's published roadmap, for example, described NFTC updates through September 2026 for JDK 21 and through September 2028 for JDK 25. Later updates may require different terms. Previously downloaded builds remain subject to the terms under which they were supplied. **Check the current license for the exact update you deploy.**
3. **Features:** Earlier Oracle distributions sometimes included additional tooling such as Java Flight Recorder and Java Mission Control. Since Java 11, core functionality across Oracle JDK and OpenJDK builds has generally become more consistent, although individual vendor builds can still differ.
4. **Long-term support:** The OpenJDK project itself does not promise commercial LTS services. Oracle and other OpenJDK vendors offer support for selected releases. Java 8, 11, 17, 21, and 25 have been designated Oracle LTS releases.
5. **License families:** Historically, Oracle has used BCL, OTN, and NFTC terms for different distributions or update streams. OpenJDK is commonly distributed under **GPLv2 with the Classpath Exception**.

**Why use OpenJDK rather than Oracle JDK?**

- OpenJDK's source is available for inspection, customization, and extension under its license. For example, Alibaba maintains [Dragonwell 8](https://github.com/alibaba/dragonwell8) as an OpenJDK-based distribution.
- Multiple OpenJDK vendors provide builds for commercial and personal use, often with different support and update policies.
- OpenJDK feature releases follow a regular cadence, but security updates and long-term maintenance depend on the distribution.

![Oracle JDK release cadence](https://oss.javaguide.cn/github/javaguide/java/basis/oracle-jdk-release-cadence.jpg)

**Which distribution should you choose?**

An OpenJDK-based distribution such as Amazon Corretto or Alibaba Dragonwell is a reasonable choice for many applications. Consider the target Java version, supported platforms, licensing, support horizon, and security-update policy.

**Historical terminology:**

- **BCL (Oracle Binary Code License Agreement):** a historical license for Oracle's Java binaries with restrictions on modification and redistribution.
- **OTN (Oracle Technology Network License Agreement):** license terms applicable to particular Oracle Java updates, with restrictions that can matter for commercial production use.

### Java vs. C++

Java and C++ support object-oriented programming, including encapsulation, inheritance, and polymorphism. However, they differ in several areas:

- Java does not expose unrestricted raw pointer arithmetic in ordinary safe Java code.
- Java supports single class inheritance, while C++ supports multiple class inheritance. Java interfaces can extend multiple interfaces.
- Java provides managed memory and automatic garbage collection. C++ gives developers greater control over object lifetimes through destructors, RAII, and allocators.
- Both languages support method or function overloading. C++ supports user-defined operator overloading, while Java does not generally allow developers to define new operator overloads.

These are design trade-offs, not universal measures of quality or performance.

## Basic syntax

### What types of comments exist in Java?

Java has three main comment forms:

1. **Single-line comments** (`//`): commonly explain a local decision or a particular line of code.
2. **Block comments** (`/* ... */`): useful for longer explanations.
3. **Documentation comments** (`/** ... */`): consumed by tools such as `javadoc` to generate API documentation.

![](https://oss.javaguide.cn/github/javaguide/java/basis/image-20220714112336911.png)

Comments help readers understand code and its intent. They are not executable statements and ordinary source comments do not appear as bytecode instructions.

However, more comments do not automatically make code clearer. *Clean Code* encourages expressive names and structure so that code explains itself when possible.

For example, rather than a lengthy comment for a condition:

> ```java
> // check to see if the employee is eligible for full benefits
> if ((employee.flags & HOURLY_FLAG) && (employee.age > 65))
> ```
>
> Prefer a well-named method:
>
> ```java
> if (employee.isEligibleForFullBenefits())
> ```

### What is the difference between identifiers and keywords?

An **identifier** names a program element such as a class, variable, method, or package. Java identifiers must follow the language's lexical rules.

A **keyword** is a word with special meaning in Java's grammar. Reserved keywords cannot normally be used as identifiers. Some words are instead contextual keywords or restricted identifiers, depending on the language version and grammatical position.

For a simple analogy, an identifier is like the freely chosen name of a shop, whereas a reserved keyword is a name the language has already assigned a special role.

### What are Java's keywords?

| Category | Keywords | | | | | | |
| :--- | --- | --- | --- | --- | --- | --- | --- |
| Access control | private | protected | public | | | | |
| Class, method, and field modifiers | abstract | class | extends | final | implements | interface | native |
| | new | static | strictfp | synchronized | transient | volatile | enum |
| Control flow | break | continue | return | do | while | if | else |
| | for | instanceof | switch | case | default | assert | |
| Exception handling | try | catch | throw | throws | finally | | |
| Packages | import | package | | | | | |
| Primitive types | boolean | byte | char | double | float | int | long |
| | short | | | | | | |
| References and declarations | super | this | void | | | | |
| Unused reserved keywords | goto | const | | | | | |

**Notes:**

- Java keywords use lowercase letters. IDEs commonly highlight them with special formatting.
- `default` appears in `switch` statements and in Java 8+ interface default methods.
- Java's *default* (package-private) access is obtained by **omitting** an explicit access modifier. The `default` keyword cannot be used to declare ordinary package-private methods.
- `true`, `false`, and `null` are literals rather than keywords, but they also cannot be used as regular identifiers.

Official reference: [Java language keywords](https://docs.oracle.com/javase/tutorial/java/nutsandbolts/_keywords.html).

### ⭐️ Prefix and postfix increment/decrement

Java provides `++` and `--` to increment or decrement numeric variables by one.

- **Prefix** (`++a` or `--a`): update the variable first, then use its new value in the expression. For example, `b = ++a` increments `a` before assigning the result to `b`.
- **Postfix** (`a++` or `a--`): use the variable's old value first, then increment or decrement it. For example, `b = a++` assigns the original `a` to `b`, then increments `a`.

A useful memory aid is **prefix changes first; postfix uses first**.


**Additional upstream source references:**

- [Original source reference 1](https://docs.oracle.com/javase/tutorial/java/nutsandbolts/%5C_keywords.html)
```mermaid
flowchart LR
    %% Define global styling
    classDef step fill:#4CA497,color:#fff,rx:10,ry:10
    classDef example fill:#E99151,color:#fff,rx:10,ry:10

    subgraph Prefix["Prefix form ++a / --a"]
        direction TB
        style Prefix fill:#F5F7FA,stroke:#E0E6ED,stroke-width:1.5px
        P1["Step 1: increment/decrement the variable"]:::step --> P2["Step 2: use the updated value"]:::step
        P3["Example: b = ++a<brfirst a=a+1, then b=a"]:::example
    end

    subgraph Suffix["Postfix form a++ / a--"]
        direction TB
        style Suffix fill:#F5F7FA,stroke:#E0E6ED,stroke-width:1.5px
        S1["Step 1: use the original value"]:::step --> S2["Step 2: increment/decrement the variable"]:::step
        S3["Example: b = a++<brfirst b=a, then a=a+1"]:::example
    end

    linkStyle default stroke-width:1.5px,opacity:0.8
```

Interview exercise: after executing the code below, what are the values of `a`, `b`, `c`, `d`, and `e`?

```java
int a = 9;
int b = a++;
int c = ++a;
int d = c--;
int e = --d;
```

Answer: `a = 11`, `b = 9`, `c = 10`, `d = 10`, and `e = 10`.

### ⭐️ Bit-shift operators

Shifts move an integer's binary digits left or right. Java's JDK uses them in several algorithms, including the hash-spreading function of `HashMap` in Java 8:

```java
static final int hash(Object key) {
    int h;
    // key.hashCode() returns the hash code
    // ^ is bitwise XOR
    // >>> is unsigned right shift, with zero fill
    return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
  }

```

**Why use shifts?**

1. **Efficient bit manipulation:** processors have dedicated shift instructions, although optimizing compilers can also transform multiplication and division by powers of two. A shift is not automatically faster in every context.
2. **Compact storage:** a single `int` or `long` can represent many flags.

Applications include bit fields, hashing, cryptographic transformations, compression, checksums such as CRC, and power-of-two alignment. Understanding shifts also makes Java source code easier to analyze.

```mermaid
flowchart TB
    %% Define consistent styles
    classDef left fill:#4CA497,color:#fff,rx:10,ry:10
    classDef right fill:#00838F,color:#fff,rx:10,ry:10
    classDef uright fill:#E99151,color:#fff,rx:10,ry:10

    subgraph ShiftOps["Three Java shift operators"]
        direction TB
        style ShiftOps fill:#F0F2F5,stroke:#E0E6ED,stroke-width:1.5px

        subgraph Left["Left shift <<"]
            style Left fill:#F5F7FA,stroke:#E0E6ED,stroke-width:1.5px
            L1["Move left by n bits"]:::left
            L2["Drop high bits; fill low bits with zeros"]:::left
            L3["Effect: approximately × 2^n"]:::left
            L4["Example: 8 << 2 = 32"]:::left
        end

        subgraph Right["Signed right shift >>"]
            style Right fill:#F5F7FA,stroke:#E0E6ED,stroke-width:1.5px
            R1["Move right by n bits"]:::right
            R2["Drop low bits; sign-extend"]:::right
            R3["Effect: signed division rounding downward"]:::right
            R4["Example: -8 >> 2 = -2"]:::right
        end

        subgraph URight["Unsigned right shift >>>"]
            style URight fill:#F5F7FA,stroke:#E0E6ED,stroke-width:1.5px
            U1["Move right by n bits"]:::uright
            U2["Drop low bits; zero-fill high bits"]:::uright
            U3["Effect: logical right shift"]:::uright
            U4["Example: -8 >>> 2 = 1073741822"]:::uright
        end
    end

    linkStyle default stroke-width:1.5px,opacity:0.8
```

Java defines three shift operators:

- **`<<`:** shifts left, discarding high bits and filling low bits with zero. Without overflow, this corresponds to multiplying by a power of two.
- **`>>`:** signed right shift; fills high bits with the sign bit. For negative values, it is not always equivalent to ordinary integer division.
- **`>>>`:** unsigned right shift; always fills high bits with zero.

Shifts operate on integral types, not `double` or `float`. A `byte`, `short`, or `char` left operand is promoted to `int`; `long` stays `long`.

**What happens when the shift count exceeds the type width?** Java masks the count: an `int` uses its low five bits (effectively modulo 32), and a `long` uses its low six bits (modulo 64). Thus, shifting an `int` by 32 is equivalent to shifting by zero, while 42 is equivalent to 10.

**Left-shift example:**

```java
int i = -1;
System.out.println("Initial value: " + i);
System.out.println("Initial value in binary: " + Integer.toBinaryString(i));
i <<= 10;
System.out.println("After left shift by 10: " + i);
System.out.println("After left shift, binary: " + Integer.toBinaryString(i));
```

Output:

```plain
Initial value: -1
Initial value in binary: 11111111111111111111111111111111
After left shift by 10: -1024
After left shift, binary: 11111111111111111111110000000000
```

Shifting an `int` left by 42 positions has the same effect as shifting it by 10 (`42 % 32 == 10`), so this example produces the same result.

```java
int i = -1;
System.out.println("Initial value: " + i);
System.out.println("Initial value in binary: " + Integer.toBinaryString(i));
i <<= 42;
System.out.println("After left shift by 10: " + i);
System.out.println("After left shift, binary: " + Integer.toBinaryString(i));
```

Signed and unsigned right shifts follow the same shift-distance rules; further examples are omitted for brevity.

### What is the difference between continue, break, and return?

Normally a loop stops when its condition becomes false or the intended iterations complete. Three control-flow statements can change what happens next:

1. **`continue`** skips the remainder of the current iteration and proceeds toward the next iteration.
2. **`break`** exits the nearest enclosing loop or applicable switch statement.

**`return`** exits the current method:

1. `return;` ends a `void` method without a result.
2. `return value;` exits a non-`void` method, providing a value to its caller.

```mermaid
flowchart TB
    subgraph Method["Method body"]
        direction TB
        style Method fill:#F5F7FA,stroke:#E0E6ED,stroke-width:1.5px
        Start["Method starts"] --> Loop

        subgraph Loop["Loop for/while"]
            direction TB
            style Loop fill:#F0F2F5,stroke:#E0E6ED,stroke-width:1.5px
            L1["Loop condition"] -->|"true"| L2["Execute loop body"]
            L2 --> L3{{"Encounter keyword?"}}
            L3 -->|"continue"| Continue["Skip this iteration<br/>Continue to next iteration"]
            L3 -->|"break"| Break["Exit loop"]
            L3 -->|"none"| L1
            Continue --> L1
        end

        Break --> AfterLoop["After loop"]
        L1 -->|"false"| AfterLoop
        AfterLoop --> L4{{"Encounter return?"}}
        L4 -->|"yes"| Return["Exit method"]
        L4 -->|"no"| End["Method completes"]
    end

    classDef start fill:#E99151,color:#fff,rx:10,ry:10
    classDef loop fill:#4CA497,color:#fff,rx:10,ry:10
    classDef decision fill:#00838F,color:#fff,rx:10,ry:10
    classDef alert fill:#C44545,color:#fff,rx:10,ry:10

    class Start,End start
    class L1,L2,AfterLoop loop
    class L3,L4 decision
    class Continue,Break,Return alert

    linkStyle default stroke-width:1.5px,opacity:0.8
```

What does the following program print?

```java
public static void main(String[] args) {
    boolean flag = false;
    for (int i = 0; i <= 3; i++) {
        if (i == 0) {
            System.out.println("0");
        } else if (i == 1) {
            System.out.println("1");
            continue;
        } else if (i == 2) {
            System.out.println("2");
            flag = true;
        } else if (i == 3) {
            System.out.println("3");
            break;
        } else if (i == 4) {
            System.out.println("4");
        }
        System.out.println("xixi");
    }
    if (flag) {
        System.out.println("haha");
        return;
    }
    System.out.println("heihei");
}
```

Output:

```plain
0
xixi
1
2
xixi
3
haha
```

## ⭐️ Primitive data types

### What are Java's primitive data types?

Java defines eight primitive types:

- Six numeric types:
  - Four integral types: `byte`, `short`, `int`, and `long`.
  - Two floating-point types: `float` and `double`.
- One character type: `char`.
- One boolean type: `boolean`.

```mermaid
flowchart TB
    Root["Java's 8 primitive types"] --> Numeric["Numeric types (6)"]
    Root --> Char["Character"]
    Root --> Bool["Boolean"]

    Numeric --> IntType["Integral types (4)"]
    Numeric --> FloatType["Floating-point types (2)"]

    IntType --> byte["byte<br/>8 bits"]
    IntType --> short["short<br/>16 bits"]
    IntType --> int["int<br/>32 bits"]
    IntType --> long["long<br/>64 bits"]

    FloatType --> float["float<br/>32 bits"]
    FloatType --> double["double<br/>64 bits"]

    Char --> char["char<br/>16 bits"]
    Bool --> boolean["boolean<br/>Storage size unspecified"]

    classDef root fill:#E99151,color:#fff,rx:10,ry:10
    classDef category fill:#00838F,color:#fff,rx:10,ry:10
    classDef type fill:#4CA497,color:#fff,rx:10,ry:10

    class Root root
    class Numeric,Char,Bool,IntType,FloatType category
    class byte,short,int,long,float,double,char,boolean type

    linkStyle default stroke-width:1.5px,opacity:0.8
```

Here are the widths, default field values, and value ranges:

| Primitive type | Bits | Bytes | Default field value | Range |
| --- | --- | --- | --- | --- |
| `byte` | 8 | 1 | 0 | -128 to 127 |
| `short` | 16 | 2 | 0 | -32768 to 32767 |
| `int` | 32 | 4 | 0 | -2147483648 to 2147483647 |
| `long` | 64 | 8 | 0L | -9223372036854775808 to 9223372036854775807 |
| `char` | 16 | 2 | `'\u0000'` | 0 to 65535 |
| `float` | 32 | 4 | 0.0f | Approximately ±3.4028235E38; smallest positive nonzero value approximately 1.4E-45, plus ±0, ±infinity and NaN |
| `double` | 64 | 8 | 0.0d | Approximately ±1.7976931348623157E308; smallest positive nonzero value approximately 4.9E-324, plus ±0, ±infinity and NaN |
| `boolean` | Not specified | Not specified | false | `true` or `false` |

**Why is the largest signed positive integer one less than the magnitude of the smallest negative integer?** Signed integers use two's-complement representation, which has one zero value and one more negative value than positive values. For example, an 8-bit `byte` represents values from -128 to 127.

The Java language specifies the logical values of `boolean`, but not a universal number of bytes occupied by every boolean. Storage depends on the JVM and use case.

Java's numeric primitive widths are specified by the language and do not vary between processor architectures. This helps make programs portable.

**Important notes:**

1. Integer literals are ordinarily `int`. Use the `L` suffix for `long` literals, especially when values exceed `int` range. A smaller literal may widen automatically: `long n = 1;`.
2. A floating-point literal with a decimal point or exponent is ordinarily `double`. Append `f` or `F` for `float`. A suitable integer literal can also convert to `float`, as in `float n = 1;`.
3. Use single quotes for a `char` literal (such as `'h'`) and double quotes for a `String` literal (such as `"hello"`).

The eight corresponding wrapper classes are `Byte`, `Short`, `Integer`, `Long`, `Float`, `Double`, `Character`, and `Boolean`.

### What are the differences between primitive and wrapper types?

- **Usage:** primitives are useful for local variables, fields, and parameters. Wrappers are reference types and can be used as generic type arguments.
- **Storage:** primitive local variables are represented in stack-frame local-variable tables (or optimized by the JVM). Primitive instance fields belong to objects. Wrapper instances are generally heap objects, although optimizing JVMs may eliminate some allocations.
- **Size:** primitives typically avoid the object overhead associated with wrappers.
- **Default values:** primitive fields have non-null default values such as zero or false. Wrapper reference fields default to `null`.
- **Equality:** `==` compares primitive values, but reference identity when both operands are wrappers. To compare wrapper numeric values, use `equals()` or the appropriate comparison API.

**Do objects always physically live on the heap?** The JVM specifies heap allocation for objects and arrays, but an optimizing JIT may eliminate a physical allocation using escape analysis and scalar replacement. This does not imply that every optimized object is allocated as a complete object on the stack.

**A common misconception:** primitive types do not *always* live on the stack. Their location depends on whether they are local variables, instance fields, or static fields.

```java
public class Test {
    // Instance field stored with the object on the heap
    int a = 10;
    // Static fields are a JVM implementation detail; on JDK 8+ HotSpot their values are on the Java heap.
    // Static field belongs to the class rather than individual objects.
    static int b = 20;

    public void method() {
        // Local variable in a stack frame
        int c = 30;
        static int d = 40; // Compile error: local variables cannot be static
    }
}
```

### What is the wrapper-class caching mechanism?

Several wrapper classes cache commonly used values to avoid allocating a new instance every time.

- `Byte`, `Short`, `Integer`, and `Long` generally cache values from -128 to 127.
- `Character` normally caches values from 0 to 127.
- `Boolean` returns its predefined `TRUE` or `FALSE` instance.

HotSpot permits expanding the upper bound of the `Integer` cache with `-XX:AutoBoxCacheMax=<size>`, without changing the lower bound of -128. Oversized caches can waste memory.

The other wrapper classes do not expose that same tuning flag.

**Integer cache implementation:**

```java
public static Integer valueOf(int i) {
    if (i >= IntegerCache.low && i <= IntegerCache.high)
        return IntegerCache.cache[i + (-IntegerCache.low)];
    return new Integer(i);
}
private static class IntegerCache {
    static final int low = -128;
    static final int high;
    static {
        // high value may be configured by property
        int h = 127;
    }
}
```

**`Character` cache implementation:**

```java
public static Character valueOf(char c) {
    if (c <= 127) { // must cache
      return CharacterCache.cache[(int)c];
    }
    return new Character(c);
}

private static class CharacterCache {
    private CharacterCache(){}
    static final Character cache[] = new Character[127 + 1];
    static {
        for (int i = 0; i < cache.length; i++)
            cache[i] = new Character((char)i);
    }

}
```

**`Boolean` cache implementation:**

```java
public static Boolean valueOf(boolean b) {
    return (b ? TRUE : FALSE);
}
```

Values outside the relevant cached range may require a new object. The cache size balances memory usage against allocation overhead.

`Float` and `Double` do not have the same integral-value caching behavior.

```java
Integer i1 = 33;
Integer i2 = 33;
System.out.println(i1 == i2);// prints true

Float i11 = 333f;
Float i22 = 333f;
System.out.println(i11 == i22);// prints false

Double i3 = 1.2;
Double i4 = 1.2;
System.out.println(i3 == i4);// prints false
```

What does the following code print: `true` or `false`?

```java
Integer i1 = 40;
Integer i2 = new Integer(40);
System.out.println(i1==i2);
```

The declaration `Integer i1 = 40` triggers autoboxing, using `Integer.valueOf(40)`, which normally returns a cached instance. In contrast, `new Integer(40)` creates a new instance. The constructor is deprecated and should not be used in new code.

Therefore, the result of `i1 == i2` is **`false`**, even though both objects represent the number 40. Prefer value-based comparison such as `equals()` rather than depending on the cache's reference identity.

![](https://oss.javaguide.cn/github/javaguide/up-1ae0425ce8646adfb768b5374951eeb820d.png)

### What are autoboxing and unboxing?

- **Boxing:** converting a primitive value into an instance of its wrapper class.
- **Unboxing:** converting a wrapper object into the corresponding primitive value.

```mermaid
flowchart LR
  subgraph Row["Boxing vs. unboxing"]
    direction LR
    style Row fill:#F0F2F5,stroke:#E0E6ED,stroke-width:1.5px

    subgraph Unboxing["Unboxing process"]
      direction LR
      style Unboxing fill:#F5F7FA,stroke:#E0E6ED,stroke-width:1.5px
      D["Integer obj"] -->|"Automatic unboxing"| E["obj.intValue()"]
      E --> F["int primitive type"]
    end

    subgraph Boxing["Boxing process"]
      direction LR
      style Boxing fill:#F5F7FA,stroke:#E0E6ED,stroke-width:1.5px
      A["int i = 10"] -->|"Automatic boxing"| B["Integer.valueOf(10)"]
      B --> C["Integer object"]
    end
  end

  classDef core fill:#4CA497,color:#fff,rx:10,ry:10
  classDef highlight fill:#E99151,color:#fff,rx:10,ry:10

  class A,D core
  class C,F highlight

  linkStyle default stroke-width:1.5px,opacity:0.8
```

Example:

```java
Integer i = 10;  // boxing
int n = i;   // unboxing
```

The two statements above compile into bytecode similar to the following:

```java
   L1

    LINENUMBER 8 L1

    ALOAD 0

    BIPUSH 10

    INVOKESTATIC java/lang/Integer.valueOf (I)Ljava/lang/Integer;

    PUTFIELD AutoBoxTest.i : Ljava/lang/Integer;

   L2

    LINENUMBER 9 L2

    ALOAD 0

    ALOAD 0

    GETFIELD AutoBoxTest.i : Ljava/lang/Integer;

    INVOKEVIRTUAL java/lang/Integer.intValue ()I

    PUTFIELD AutoBoxTest.n : I

    RETURN
```

The bytecode shows that boxing usually calls a wrapper method such as `Integer.valueOf()`, while unboxing invokes a method such as `intValue()`.

For example:

- `Integer i = 10` behaves like `Integer i = Integer.valueOf(10)`.
- `int n = i` behaves like `int n = i.intValue()`.

**Avoid unnecessary autoboxing and unboxing in performance-sensitive loops.** Boxing may allocate objects and incur overhead, while unboxing a `null` wrapper results in a `NullPointerException`.

```java
private static long sum() {
    // Use primitive long instead of boxed Long
    Long sum = 0L;
    for (long i = 0; i <= Integer.MAX_VALUE; i++)
        sum += i;
    return sum;
}
```

### Why can floating-point arithmetic lose precision?

Consider the following calculation:

```java
float a = 2.0f - 1.9f;
float b = 1.8f - 1.7f;
System.out.printf("%.9f",a);// 0.100000024
System.out.println(b);// 0.099999905
System.out.println(a == b);// false
```

**Why does this happen?**

Most computers use fixed-width binary floating-point representations for `float` and `double`. Many decimal fractions have infinitely repeating binary expansions and must be rounded to nearby representable values. This can cause precision loss. However, values such as 0.5 and 0.25 have finite binary representations and can be represented exactly.

For example, decimal 0.2 cannot be represented exactly as a finite binary fraction:

```java
// Convert 0.2 to binary by repeatedly doubling the fractional part.
// The resulting integer parts, read top to bottom, yield the binary digits.
0.2 * 2 = 0.4 -> 0
0.4 * 2 = 0.8 -> 0
0.8 * 2 = 1.6 -> 1
0.6 * 2 = 1.2 -> 1
0.2 * 2 = 0.4 -> 0(cycle repeats)
...
```

For more detail, see [Computer Systems Fundamentals: Floating-Point Numbers](http://kaito-kidd.com/2018/08/08/computer-system-float-point/).

### How can we avoid lost precision in decimal calculations?

`BigDecimal` represents decimal numbers exactly and supports calculations with explicitly specified precision and rounding modes. Operations can still require rounding when limited precision or division rules are used, or when converting results to `float` or `double`. For calculations involving money or other exact decimal quantities, `BigDecimal` is commonly used.

```java
BigDecimal a = new BigDecimal("1.0");
BigDecimal b = new BigDecimal("1.00");
BigDecimal c = new BigDecimal("0.8");

BigDecimal x = a.subtract(c);
BigDecimal y = b.subtract(c);

System.out.println(x); /* 0.2 */
System.out.println(y); /* 0.20 */
// Check object identity, not numerical equality
System.out.println(Objects.equals(x, y)); /* false */
// Use compareTo to check numerical equality; zero means equal
System.out.println(0 == x.compareTo(y)); /* true */
```

See the [detailed BigDecimal guide](https://javaguide.cn/java/basis/bigdecimal.html).

### How can integers larger than long be represented?

Primitive numeric types have fixed ranges, and calculations may overflow. Java's largest primitive integer type is the 64-bit `long`. To represent larger integers, use `BigInteger`.

```java
long l = Long.MAX_VALUE;
System.out.println(l + 1); // -9223372036854775808
System.out.println(l + 1 == Long.MIN_VALUE); // true
```

`BigInteger` uses an array-backed representation for arbitrary-precision integer values (subject to available memory). Operations generally cost more than equivalent calculations with primitive integer types.

## Variables

### ⭐️ How do member variables differ from local variables?

| Dimension | Member variables (fields) | Local variables |
| --- | --- | --- |
| Declaration | Inside a class, outside methods; instance or static fields | Inside methods, constructors, or blocks |
| Modifiers | Access modifiers, `static`, `final`, etc. | No access modifiers or `static`; `final` is allowed |
| Storage | Instance fields belong to objects; static field storage is JVM-specific | Local-variable tables in JVM stack frames, subject to optimization |
| Lifetime | Instance fields exist while objects do; static fields while the class is loaded | Related to block execution, scope, and frame lifetime |
| Defaults | Type-specific defaults; final fields must meet definite-assignment rules | No automatic default; must be definitely assigned before reading |

Method and constructor parameters are a separate variable category in the Java Language Specification. They are initialized by the arguments provided when the method or constructor is called.

A local reference variable is distinct from the referenced object: the variable holds a reference, while the object generally resides on the heap. JIT optimizations can eliminate some allocations.

**Why do fields have default values?** The Java Language Specification (JLS) defines default initialization for class and instance fields and array elements: numerical values are zero, booleans are false, and references are null. Local variables are not default-initialized. The compiler enforces *definite assignment* before local variables are read.

**What about final fields?** Default initialization and definite assignment are separate rules. Blank instance `final` fields must be assigned through a valid initialization path before constructors complete normally; blank static `final` fields must be assigned in static initialization. They can also be initialized at their declarations.

A local variable can be declared without an initializer as long as it is assigned before any read, or is never read at all:

```java
int unused; // Valid: declared, never read
int count;
// System.out.println(count); // Compile error: not definitely assigned before reading
count = 10;
System.out.println(count); // Valid
```

References: [JLS §4.12.5 — Initial Values](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.12.5) and [JLS §8.3.1.2 — final Fields](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.3.1.2).

Example of member and local variables:

```java
public class VariableExample {

    // Instance field
    private String name;
    private int age;

    // Local variables in a method
    public void method() {
        int num1 = 10; // Local variable represented in the stack frame
        String str = "Hello, world!"; // Local variable represented in the stack frame
        System.out.println(num1);
        System.out.println(str);
    }

    // Local variables in a parameterized method
    public void method2(int num2) {
        int sum = num2 + 10; // Local variable represented in the stack frame
        System.out.println(sum);
    }

    // Local variables in a constructor
    public VariableExample(String name, int age) {
        this.name = name; // Assign to the instance field
        this.age = age; // Assign to the instance field
        int num3 = 20; // Local variable represented in the stack frame
        String str2 = "Hello, " + this.name + "!"; // Local variable represented in the stack frame
        System.out.println(num3);
        System.out.println(str2);
    }
}

```

### What are static variables used for?

A `static` variable belongs to a class, rather than to each individual instance. All instances of that class share the same field. Creating a new object does not allocate a new copy of the static field.

![](https://oss.javaguide.cn/github/javaguide/java/basis/java-basis-variables-static-variable.png)

Prefer accessing a static field through the class name (such as `StaticVariableExample.staticVar`), as long as access control allows it. Code in an unrelated class cannot directly access a `private` field.

```java
public class StaticVariableExample {
    // Static field
    public static int staticVar = 0;
}
```

A static field may also be declared `final` to prevent reassignment after initialization. Not every `static final` field is a compile-time constant.

```java
public class ConstantVariableExample {
    // Constant
    public static final int constantVar = 0;
}
```

### How do character and string literals differ?

- **Syntax:** a character literal uses single quotes around one UTF-16 code unit; a string literal uses double quotes around zero or more characters.
- **Meaning:** a `char` is a 16-bit unsigned integral value; a string literal denotes a reference to a `String` object, not a directly accessible memory address.
- **Size:** `char` is exactly 16 bits wide. Actual `String` memory consumption depends on implementation and cannot be determined just from the encoded byte count.

**Note:** a Java `char` is two bytes (16 bits).

Example:

```java
public class StringExample {
    // Character constant
    public static final char LETTER_A = 'A';

    // String constant
    public static final String GREETING_MESSAGE = "Hello, world!";
    public static void main(String[] args) {
        System.out.println("Character width in bytes: "+Character.BYTES);
        System.out.println("String UTF-8 encoded byte count: "+GREETING_MESSAGE.getBytes(java.nio.charset.StandardCharsets.UTF_8).length);
    }
}
```

Output:

```plain
Character width in bytes: 2
String UTF-8 encoded byte count: 13
```

## Methods

### What is a return value, and what kinds of methods exist?

A method's **return value** is a result provided to the caller for use in other expressions or statements.

Depending on parameters and return values, methods fit four common categories:

**1. No parameters and no return value**

```java
public void f1() {
    //......
}
// This method returns no value, even though it uses return
public void f(int a) {
    if (...) {
        // End method execution; the next print statement does not execute
        return;
    }
    System.out.println(a);
}
```

**2. Parameters but no return value**

```java
public void f2(Parameter 1, ..., Parameter n) {
    //......
}
```

**3. Return value but no parameters**

```java
public int f3() {
    //......
    return x;
}
```

**4. Both parameters and a return value**

```java
public int f4(int a, int b) {
    return a * b;
}
```

### Why can't static methods directly call instance methods or fields?

A static method executes without an implicit current instance (`this`). It cannot directly access instance members, but it can access them through an explicit object reference.

This restriction is a language rule and has nothing to do with whether the instance members have already been allocated.

```java
public class Example {
    // Define a character constant
    public static final char LETTER_A = 'A';

    // Define a string constant
    public static final String GREETING_MESSAGE = "Hello, world!";

    public static void main(String[] args) {
        // Print the character constant value
        System.out.println("Character constant value: " + LETTER_A);

        // Print the string constant value
        System.out.println("String constant value: " + GREETING_MESSAGE);
    }
}
```

### ⭐️ What is the difference between static methods and instance methods?

**1. How they are called**

Call a static method using its class name, for example `ClassName.methodName()`. Java also permits calling a static method through an object expression, but that form is discouraged because it suggests that the method belongs to the object.

Instance methods require an object reference or an implicit `this` inside an instance context. Static methods do not require an instance of their declaring class.

```java
public class Person {
    public void method() {
      //......
    }

    public static void staicMethod(){
      //......
    }
    public static void main(String[] args) {
        Person person = new Person();
        // Call instance method
        person.method();
        // Call static method
        Person.staicMethod()
    }
}
```

**2. What members they can access**

A static method can directly access static fields and methods of its declaring class, but not instance fields or methods without an object reference. An instance method can access both static and instance members, subject to access restrictions.

### ⭐️ How do overloading and overriding differ?

- **Overloading** means declaring multiple methods with the same name but different parameter lists so callers can supply different arguments.
- **Overriding** means a subclass provides a new implementation for an inherited instance method, preserving a compatible method contract.

#### Overloading

Overloaded methods may have the same name but must differ by number, order, or types of parameters. Return types and access modifiers **alone do not distinguish overloads**.

*Core Java* illustrates the concept using the `StringBuilder` constructors:

> ```java
> StringBuilder sb = new StringBuilder();
> StringBuilder sb2 = new StringBuilder("HelloWorld");
> ```
>
> The compiler chooses the applicable method based on the provided arguments. If no overload matches—or more than one is applicable without a most-specific choice—compilation fails. This is called *overload resolution*.

Any eligible method can be overloaded, not only constructors.

#### Overriding

An override is a compile-time-checked relationship between corresponding superclass and subclass instance methods. **Dynamic dispatch** then determines which overridden implementation executes at runtime.

1. The method name and parameter signature must be compatible. The return type must match or be covariant; checked exceptions must not be broader than permitted by the overridden method.
2. The override may not reduce accessibility. Private methods are not inherited for overriding; final methods cannot be overridden; static methods are **hidden**, not overridden.
3. Constructors are not overridden.

#### Summary

Overriding preserves the external method contract while changing the implementation.

| Property | Overloading | Overriding |
| --- | --- | --- |
| Scope | Same class or visible methods through inheritance | Parent–child instance-method relationship |
| Method name | Same | Same |
| Parameters | Must differ | Compatible signature required |
| Return type | Cannot be the only distinguishing factor | Same, or a covariant reference return type |
| Access | May vary under the usual accessibility rules | Cannot be more restrictive |
| Binding | Compile-time overload selection | Runtime virtual dispatch |

A common reminder for overriding is **"two same, two narrower, one wider"** (see [issue #892](https://github.com/Snailclimb/JavaGuide/issues/892)):

- Same method name and matching parameter signature.
- Same or narrower return type and permitted checked-exception declarations.
- Same or wider access level.

**Nuance:** `void` and primitive return types cannot change when overriding. Covariant returns are possible only for reference types, for which a subclass may return a subtype of the superclass method's declared return type.

```java
public class Hero {
    public String name() {
        return "Superhero";
    }
}
public class SuperMan extends Hero{
    @Override
    public String name() {
        return "Superman";
    }
    public Hero hero() {
        return new Hero();
    }
}

public class SuperSuperMan extends SuperMan {
    @Override
    public String name() {
        return "Super-duper hero";
    }

    @Override
    public SuperMan hero() {
        return new SuperMan();
    }
}
```

### What are variable-length arguments (varargs)?

Java 5 introduced varargs, which permit callers to pass zero or more values for a parameter declared using `...`.

For example, the following method accepts any number of values:

```java
public static void method1(String... args) {
   //......
}
```

A varargs parameter must be the **last** formal parameter. Other parameters may precede it.

```java
public static void method2(String arg1, String... args) {
   //......
}
```

**What if fixed-arity and varargs overloads both match a call?**

Java's overload-resolution rules prefer applicable fixed-arity methods before considering variable-arity applicability. The following example demonstrates this behavior:

```java
/**
 * Find JavaGuide on WeChat to request the original author's Java interview handbook
 *
 * @author Guide
 * @date 2021/12/13 16:52
 **/
public class VariableLengthArgument {

    public static void printVariable(String... args) {
        for (String s : args) {
            System.out.println(s);
        }
    }

    public static void printVariable(String arg1, String arg2) {
        System.out.println(arg1 + arg2);
    }

    public static void main(String[] args) {
        printVariable("a", "b");
        printVariable("a", "b", "c", "d");
    }
}
```

Output:

```plain
ab
a
b
c
d
```

At the bytecode level, a varargs parameter is represented by an array. The compiled class file makes this visible.

```java
public class VariableLengthArgument {

    public static void printVariable(String... args) {
        String[] var1 = args;
        int var2 = args.length;

        for(int var3 = 0; var3 < var2; ++var3) {
            String s = var1[var3];
            System.out.println(s);
        }

    }
    // ......
}
```

## References

- [JDK vs. JRE](https://stackoverflow.com/questions/1906445/what-is-the-difference-between-jdk-and-jre)
- [Oracle JDK vs. OpenJDK](https://www.educba.com/oracle-vs-openjdk/)
- [Differences between Oracle JDK and OpenJDK](https://stackoverflow.com/questions/22358071/differences-between-oracle-jdk-and-openjdk)
- [Understanding Java shift operators (Chinese)](https://juejin.cn/post/6844904025880526861)

<!-- @include: @article-footer.snippet.md -->
