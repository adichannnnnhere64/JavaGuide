---
title: Java基础常见面试题总结(上)
category: Java
description: Java基础常见面试题总结：包含Java语言特点、JVM/JDK/JRE区别、字节码详解、基本数据类型、自动装箱拆箱、方法重载与重写等核心知识点，助力Java开发者面试通关。
tag:
  - Java基础
head:
  - - meta
    - name: keywords
      content: Java基础,JVM,JDK,JRE,Java SE,字节码,Java编译,自动装箱,基本数据类型,方法重载,Java面试题
---

## 基础概念与常识

### Java 语言有哪些特点？

1. 简单易学（语法简单，上手容易）；
2. 面向对象（封装，继承，多态）；
3. 平台无关性（Java 虚拟机实现平台无关性）；
4. 支持多线程（C++ 语言没有内置的多线程机制，因此必须调用操作系统的多线程功能来进行多线程程序设计，而 Java 语言却提供了多线程支持）；
5. 可靠性（具备异常处理和自动内存管理机制）；
6. 安全性（Java 语言本身的设计就提供了多重安全防护机制如访问权限修饰符、限制程序直接访问操作系统资源）；
7. 高效性（通过 Just In Time 编译器等技术的优化，Java 语言的运行效率还是非常不错的）；
8. 支持网络编程并且很方便；
9. 编译与解释并存；
10. ……

> **🐛 修正（参见：[issue#544](https://github.com/Snailclimb/JavaGuide/issues/544)）**：C++11 开始（2011 年的时候），C++ 就引入了多线程库，在 Windows、Linux、macOS 都可以使用 `std::thread` 和 `std::async` 来创建线程。参考链接：<http://www.cplusplus.com/reference/thread/thread/?kw=thread>

🌈 拓展一下：

“Write Once, Run Anywhere（一次编写，随处运行）”这句宣传口号，真心经典，流传了好多年！以至于，直到今天，依然有很多人觉得跨平台是 Java 语言最大的优势。实际上，跨平台已经不是 Java 最大的卖点了，各种 JDK 新特性也不是。目前市面上虚拟化技术已经非常成熟，比如你通过 Docker 就很容易实现跨平台了。在我看来，Java 强大的生态才是！

### Java SE vs Java EE

- Java SE（Java Platform, Standard Edition）: Java 平台标准版，Java 编程语言的基础，它包含了支持 Java 应用程序开发和运行的核心类库以及虚拟机等核心组件。Java SE 可以用于构建桌面应用程序或简单的服务器应用程序。
- Java EE（Java Platform, Enterprise Edition）：Java 平台企业版，建立在 Java SE 的基础上，包含了支持企业级应用程序开发和部署的标准和规范（比如 Servlet、JSP、EJB、JDBC、JPA、JTA、JavaMail、JMS）。 Java EE 可以用于构建分布式、可移植、健壮、可伸缩和安全的服务端 Java 应用程序，例如 Web 应用程序。

简单来说，Java SE 是 Java 的基础版本，Java EE 是 Java 的高级版本。Java SE 更适合开发桌面应用程序或简单的服务器应用程序，Java EE 更适合开发复杂的企业级应用程序或 Web 应用程序。

除了 Java SE 和 Java EE，还有一个 Java ME（Java Platform，Micro Edition）。Java ME 是 Java 的微型版本，主要用于开发嵌入式消费电子设备的应用程序，例如手机、PDA、机顶盒、冰箱、空调等。Java ME 无需重点关注，知道有这个东西就好了，现在已经用不上了。

### ⭐️ JVM vs JDK vs JRE

#### JVM

Java 虚拟机（Java Virtual Machine, JVM）是运行 Java 字节码的虚拟机。JVM 有针对不同系统的特定实现（Windows，Linux，macOS），目的是使用相同的字节码，它们都会给出相同的结果。字节码和不同系统的 JVM 实现是 Java 语言“一次编译，随处可以运行”的关键所在。

如下图所示，不同编程语言（Java、Groovy、Kotlin、JRuby、Clojure ...）通过各自的编译器编译成 `.class` 文件，并最终通过 JVM 在不同平台（Windows、Mac、Linux）上运行。

![运行在 Java 虚拟机之上的编程语言](https://oss.javaguide.cn/github/javaguide/java/basis/java-virtual-machine-program-language-os.png)

**JVM 并不是只有一种！只要满足 JVM 规范，每个公司、组织或者个人都可以开发自己的专属 JVM。** 也就是说我们平时接触到的 HotSpot VM 仅仅是 JVM 规范的一种实现而已。

除了我们平时最常用的 HotSpot VM 外，还有 J9 VM、Zing VM、JRockit VM 等 JVM。维基百科上就有常见 JVM 的对比：[Comparison of Java virtual machines](https://en.wikipedia.org/wiki/Comparison_of_Java_virtual_machines)，感兴趣的可以去看看。并且，你可以在 [Java SE Specifications](https://docs.oracle.com/javase/specs/index.html) 上找到各个版本的 JDK 对应的 JVM 规范。

![](https://oss.javaguide.cn/github/javaguide/java/basis/JavaSeSpecifications.jpg)

#### JDK 和 JRE

JDK（Java Development Kit）是一个功能齐全的 Java 开发工具包，供开发者使用，用于创建和编译 Java 程序。它包含了 JRE（Java Runtime Environment），以及编译器 javac 和其他工具，如 javadoc（文档生成器）、jdb（调试器）、jconsole（监控工具）、javap（反编译工具）等。

JRE 是运行已编译 Java 程序所需的环境，主要包含以下两个部分：

1. **JVM** : 也就是我们上面提到的 Java 虚拟机。
2. **Java 基础类库（Class Library）**：一组标准的类库，提供常用的功能和 API（如 I/O 操作、网络通信、数据结构等）。

简单来说，JRE 只包含运行 Java 程序所需的环境和类库，而 JDK 不仅包含 JRE，还包括用于开发和调试 Java 程序的工具。

如果需要编写、编译 Java 程序或使用 JDK 附带的开发工具，就需要安装 JDK。某些会在运行时编译 Java 源码的应用程序（如 JSP 转换为 Servlet）也可能需要 JDK。Java 核心反射 API 属于运行时类库，使用反射本身并不要求安装完整 JDK。

下图清晰展示了 JDK、JRE 和 JVM 的关系。

![jdk-include-jre](https://oss.javaguide.cn/github/javaguide/java/basis/jdk-include-jre.png)

不过，从 JDK 9 开始，就不需要区分 JDK 和 JRE 的关系了，取而代之的是模块系统（JDK 被重新组织成 94 个模块）+ [jlink](http://openjdk.java.net/jeps/282) 工具（随 Java 9 一起发布的新命令行工具，用于生成自定义 Java 运行时映像，该映像仅包含给定应用程序所需的模块）。并且，从 JDK 11 开始，Oracle 不再提供单独的 JRE 下载。

在 [Java 9 新特性概览](https://javaguide.cn/java/new-features/java9.html)这篇文章中，我在介绍模块化系统的时候提到：

> 在引入了模块系统之后，JDK 被重新组织成 94 个模块。Java 应用可以通过新增的 jlink 工具，创建出只包含所依赖的 JDK 模块的自定义运行时镜像。这样可以极大的减少 Java 运行时环境的大小。

也就是说，可以用 jlink 根据自己的需求，创建一个更小的 runtime（运行时），而不是不管什么应用，都是同样的 JRE。

定制的、模块化的 Java 运行时映像有助于简化 Java 应用的部署和节省内存并增强安全性和可维护性。这对于满足现代应用程序架构的需求，如虚拟化、容器化、微服务和云原生开发，是非常重要的。

### ⭐️ 什么是字节码？采用字节码的好处是什么？

在 Java 中，JVM 可以理解的代码就叫做字节码（即扩展名为 `.class` 的文件），它不面向任何特定的处理器，只面向虚拟机。Java 语言通过字节码的方式，在一定程度上解决了传统解释型语言执行效率低的问题，同时又保留了解释型语言可移植的特点。所以， Java 程序运行时相对来说还是高效的（不过，和 C、 C++，Rust，Go 等语言还是有一定差距的），而且，由于字节码并不针对一种特定的机器，因此，Java 程序无须重新编译便可在多种不同操作系统的计算机上运行。

**Java 程序从源代码到运行的过程如下图所示**：

![Java程序转变为机器代码的过程](https://oss.javaguide.cn/github/javaguide/java/basis/java-code-to-machine-code.png)

我们需要格外注意的是 `.class->机器码` 这一步。以 HotSpot 为例，JVM 加载字节码后可以先解释执行，并识别经常调用的方法和代码块（即热点代码），再由 **JIT（Just in Time Compilation）** 编译器将热点字节码编译为机器码。在当前 JVM 进程后续执行这些代码时，可以直接使用已编译的机器码。这也解释了我们为什么经常会说 **Java 是编译与解释共存的语言**。不过，JVM 规范并不要求具体实现必须包含解释器或 JIT 编译器。

> 🌈 拓展阅读：
>
> - [基本功 | Java 即时编译器原理解析及实践 - 美团技术团队](https://mp.weixin.qq.com/s/7PH8o1tbjLsM4-nOnjbwLw)
> - [基于静态编译构建微服务应用 - 阿里巴巴中间件](https://mp.weixin.qq.com/s/4haTyXUmh8m-dBQaEzwDJw)

![Java程序转变为机器代码的过程](https://oss.javaguide.cn/github/javaguide/java/basis/java-code-to-machine-code-with-jit.png)

> HotSpot 采用了惰性评估(Lazy Evaluation)的做法，根据二八定律，消耗大部分系统资源的只有那一小部分的代码（热点代码），而这也就是 JIT 所需要编译的部分。JVM 会根据代码每次被执行的情况收集信息并相应地做出一些优化，因此执行的次数越多，它的速度就越快。

JDK、JRE、JVM、JIT 这四者的关系如下图所示。

![JDK、JRE、JVM、JIT 这四者的关系](https://oss.javaguide.cn/github/javaguide/java/basis/jdk-jre-jvm-jit.png)

下面这张图是 JVM 的大致结构模型。

![JVM 的大致结构模型](https://oss.javaguide.cn/github/javaguide/java/basis/jvm-rough-structure-model.png)

### ⭐️ 为什么说 Java 语言“编译与解释并存”？

其实这个问题我们讲字节码的时候已经提到过，因为比较重要，所以我们这里再提一下。

我们可以将高级编程语言按照程序的执行方式分为两种：

- **编译型**：[编译型语言](https://zh.wikipedia.org/wiki/%E7%B7%A8%E8%AD%AF%E8%AA%9E%E8%A8%80) 会通过[编译器](https://zh.wikipedia.org/wiki/%E7%B7%A8%E8%AD%AF%E5%99%A8)将源代码一次性翻译成可被该平台执行的机器码。一般情况下，编译语言的执行速度比较快，开发效率比较低。常见的编译性语言有 C、C++、Go、Rust 等等。
- **解释型**：[解释型语言](https://zh.wikipedia.org/wiki/%E7%9B%B4%E8%AD%AF%E8%AA%9E%E8%A8%80)会通过[解释器](https://zh.wikipedia.org/wiki/直譯器)一句一句的将代码解释（interpret）为机器代码后再执行。解释型语言开发效率比较快，执行速度比较慢。常见的解释性语言有 Python、JavaScript、PHP 等等。

![编译型语言和解释型语言](https://oss.javaguide.cn/github/javaguide/java/basis/compiled-and-interpreted-languages.png)

根据维基百科介绍：

> 为了改善解释语言的效率而发展出的[即时编译](https://zh.wikipedia.org/wiki/即時編譯)技术，已经缩小了这两种语言间的差距。这种技术混合了编译语言与解释型语言的优点，它像编译语言一样，先把程序源代码编译成[字节码](https://zh.wikipedia.org/wiki/字节码)。到执行期时，再将字节码直译，之后执行。[Java](https://zh.wikipedia.org/wiki/Java)与[LLVM](https://zh.wikipedia.org/wiki/LLVM)是这种技术的代表产物。
>
> 相关阅读：[基本功 | Java 即时编译器原理解析及实践](https://mp.weixin.qq.com/s/7PH8o1tbjLsM4-nOnjbwLw)

**为什么说 Java 语言“编译与解释并存”？**

这是因为常见的 Java 实现同时使用编译和解释技术：Java 源码先由编译器生成字节码（`.class` 文件），字节码可由 JVM 解释执行，也可在运行时由 JIT 编译为机器码。字节码并非必须由解释器执行，具体执行策略由 JVM 实现决定。

### AOT 有什么优点？为什么不全部使用 AOT 呢？

JDK 9 曾通过 JEP 295 引入实验性的 AOT（Ahead of Time Compilation）工具 `jaotc`，但该工具已在 JDK 17 中移除。因此，JDK 17 及之后的标准 JDK 不再包含这套内置 AOT 编译器；下文讨论的是一般意义上的 AOT，以及 GraalVM Native Image 等独立工具链（Native Image 是 GraalVM 提供的一项 AOT 技术，后文会进一步介绍 GraalVM）。和 JIT 不同，AOT 会在程序执行前将代码编译为机器码，能够减少运行时预热开销并改善启动速度，但具体的内存占用、峰值性能和适用场景取决于所使用的 AOT 实现与应用负载。

下面的对比以常见的 HotSpot JIT 和 GraalVM Native Image 为例。不同 AOT 工具的实现方式并不完全相同，实际表现还会受到构建参数、应用负载，以及是否使用 PGO（Profile-Guided Optimization，即利用程序实际运行时收集的性能信息辅助优化）等因素影响。

| 对比维度         | JIT（即时编译）                          | AOT（提前编译）                                    |
| ---------------- | ---------------------------------------- | -------------------------------------------------- |
| **编译时机**     | 运行时根据代码执行情况编译               | 构建阶段提前编译                                   |
| **启动与预热**   | 启动后通常需要解释执行和编译热点代码     | 通常启动更快，不需要等待 JIT 预热                  |
| **长期运行性能** | 可以利用运行时采集的信息持续优化热点代码 | 缺少完整的运行时信息，具体表现取决于实现和构建配置 |
| **运行时内存**   | 需要保存编译器、性能数据和生成的机器码   | Native Image 等实现通常占用更少的运行时内存        |
| **运行依赖**     | 需要 JVM 和相应运行时                    | Native Image 可以生成独立的本地可执行文件          |
| **动态特性**     | 支持运行时加载、反射和字节码生成         | 闭世界分析工具通常需要元数据或构建期处理           |
| **常见场景**     | 长时间运行、重视持续吞吐量的服务         | CLI、Serverless、弹性扩缩容和冷启动敏感的服务      |

<img src="https://oss.javaguide.cn/github/javaguide/java/basis/jit-vs-aot.png" alt="JIT vs AOT" style="zoom: 25%;" />

AOT 的优势主要体现在启动速度和运行时内存占用，比较适合冷启动频繁、实例生命周期较短或者需要快速扩容的应用。JIT 则能根据程序运行时收集到的信息优化热点代码，长时间运行的服务通常更容易发挥这方面的优势。二者的吞吐量和延迟表现不能只由编译方式直接下结论，还需要结合具体工具链和实际负载测试。

提到 AOT 就不得不提 [GraalVM](https://www.graalvm.org/) 了！GraalVM 是一种高性能的 JDK（完整的 JDK 发行版本），它可以运行 Java 和其他 JVM 语言，以及 JavaScript、Python 等非 JVM 语言。 GraalVM 不仅能提供 AOT 编译，还能提供 JIT 编译。感兴趣的同学，可以去看看 GraalVM 的官方文档：<https://www.graalvm.org/latest/docs/>。如果觉得官方文档看着比较难理解的话，也可以找一些文章来看看，比如：

- [基于静态编译构建微服务应用](https://mp.weixin.qq.com/s/4haTyXUmh8m-dBQaEzwDJw)
- [走向 Native 化：Spring&Dubbo AOT 技术示例与原理讲解](https://cn.dubbo.apache.org/zh-cn/blog/2023/06/28/%e8%b5%b0%e5%90%91-native-%e5%8c%96springdubbo-aot-%e6%8a%80%e6%9c%af%e7%a4%ba%e4%be%8b%e4%b8%8e%e5%8e%9f%e7%90%86%e8%ae%b2%e8%a7%a3/)

**既然 AOT 这么多优点，那为什么不全部使用这种编译方式呢？**

以 GraalVM Native Image 为例，它在构建本地可执行文件时会进行闭世界分析：构建器从程序入口出发，分析哪些类、方法和字段可能在运行时被访问，只把可达代码和必要的元数据放进最终产物。程序依旧可以接收动态输入和创建对象；构建阶段完全未知的代码则不会自动进入分析结果。

下面这段代码中的类名来自运行时参数，构建器无法仅靠静态调用关系确定要保留哪些类：

```java
String className = args[0];
Class<?> clazz = Class.forName(className);
Object instance = clazz.getDeclaredConstructor().newInstance();
```

反射、动态代理和 JNI 在 Native Image 中仍然可以使用。对于静态分析无法推断的动态访问，通常需要[可达性元数据](https://www.graalvm.org/latest/reference-manual/native-image/metadata/)，提前声明运行时可能访问的类、方法、字段、代理接口和 JNI 元素。运行时动态加载未知类、生成并加载新字节码的限制会更严格，因为相关代码在构建阶段并不存在。

Spring 使用 AOT 处理来适配这种执行方式。它会在构建阶段分析应用上下文，生成 Java 源码、代理字节码以及反射、资源和代理所需的 `RuntimeHints`。CGLIB 通常借助 ASM 在运行时生成代理类；到了 Native Image 场景，这类工作可以提前到构建阶段完成。框架或应用提供相应的构建期适配后，Spring、CGLIB 和 ASM 仍可参与 AOT 应用的构建与运行。具体机制可以参考 [Spring AOT 官方文档](https://docs.spring.io/spring-framework/reference/core/aot.html)。

AOT 把一部分运行时工作和信息搬到了构建阶段，同时增加了构建时间、元数据维护和兼容性适配成本。对于依赖运行时动态加载、Java Agent 或大量动态字节码生成的应用，JIT 模式通常更省事；对于冷启动和内存占用敏感的应用，AOT 更有吸引力。

### Oracle JDK vs OpenJDK

可能在看这个问题之前很多人和我一样并没有接触和使用过 OpenJDK。那么 Oracle JDK 和 OpenJDK 之间是否存在重大差异？下面我通过收集到的一些资料，为你解答这个被很多人忽视的问题。

首先，2006 年 SUN 公司将 Java 开源，也就有了 OpenJDK。2009 年 Oracle 收购了 Sun 公司，于是自己在 OpenJDK 的基础上搞了一个 Oracle JDK。Oracle JDK 是不开源的，并且刚开始的几个版本（Java8 ~ Java11）还会相比于 OpenJDK 添加一些特有的功能和工具。

其次，对于 Java 7 而言，OpenJDK 和 Oracle JDK 是十分接近的。 Oracle JDK 是基于 OpenJDK 7 构建的，只添加了一些小功能，由 Oracle 工程师参与维护。

下面这段话摘自 Oracle 官方在 2012 年发表的一个博客：

> 问：OpenJDK 存储库中的源代码与用于构建 Oracle JDK 的代码之间有什么区别？
>
> 答：非常接近 - 我们的 Oracle JDK 版本构建过程基于 OpenJDK 7 构建，只添加了几个部分，例如部署代码，其中包括 Oracle 的 Java 插件和 Java WebStart 的实现，以及一些闭源的第三方组件，如图形光栅化器，一些开源的第三方组件，如 Rhino，以及一些零碎的东西，如附加文档或第三方字体。展望未来，我们的目的是开源 Oracle JDK 的所有部分，除了我们考虑商业功能的部分。

最后，简单总结一下 Oracle JDK 和 OpenJDK 的区别：

1. **是否开源**：OpenJDK 是一个参考模型并且是完全开源的，而 Oracle JDK 是基于 OpenJDK 实现的，并不是完全开源的（个人观点：众所周知，JDK 原来是 SUN 公司开发的，后来 SUN 公司又卖给了 Oracle 公司，Oracle 公司以 Oracle 数据库而著名，而 Oracle 数据库又是闭源的，这个时候 Oracle 公司就不想完全开源了，但是原来的 SUN 公司又把 JDK 给开源了，如果这个时候 Oracle 收购回来之后就把他给闭源，必然会引起很多 Java 开发者的不满，导致大家对 Java 失去信心，那 Oracle 公司收购回来不就把 Java 烂在手里了吗！然后，Oracle 公司就想了个骚操作，这样吧，我把一部分核心代码开源出来给你们玩，并且我要和你们自己搞的 JDK 区分下，你们叫 OpenJDK，我叫 Oracle JDK，我发布我的，你们继续玩你们的，要是你们搞出来什么好玩的东西，我后续发布 Oracle JDK 也会拿来用一下，一举两得！）OpenJDK 开源项目：[https://github.com/openjdk/jdk](https://github.com/openjdk/jdk)。
2. **是否免费**：Oracle JDK 的许可取决于具体版本和更新版本。Oracle JDK 21 及之后的特定更新在 NFTC 有效期内允许包括商业生产在内的免费使用；例如，Oracle 计划对 JDK 21 更新采用 NFTC 至 2026 年 9 月，对 JDK 25 更新采用 NFTC 至 2028 年 9 月。免费期结束后改变的是后续更新的许可，已经下载的版本仍按下载时的许可证使用。Oracle 的 OpenJDK 构建则使用 GPLv2 + Classpath Exception。
3. **功能性**：Oracle JDK 在 OpenJDK 的基础上添加了一些特有的功能和工具，比如 Java Flight Recorder（JFR，一种监控工具）、Java Mission Control（JMC，一种监控工具）等工具。不过，在 Java 11 之后，OracleJDK 和 OpenJDK 的功能基本一致，之前 OracleJDK 中的私有组件大多数也已经被捐赠给开源组织。
4. **长期支持**：OpenJDK 项目本身不承诺商业 LTS 服务；Oracle 以及多家 OpenJDK 发行版厂商会为特定版本提供长期支持。Java 8、11、17、21、25 是 Oracle LTS 版本，Oracle 计划未来每两年发布一个 LTS 版本。
5. **协议**：Oracle JDK 的许可证随版本和更新版本而异，可能是 NFTC 或 OTN；BCL 仅用于 2019 年 4 月 16 日之前发布的版本。Oracle OpenJDK 使用 GPLv2 + Classpath Exception。

> 既然 Oracle JDK 这么好，那为什么还要有 OpenJDK？
>
> 答：
>
> 1. OpenJDK 是开源的，开源意味着你可以对它根据你自己的需要进行修改、优化，比如 Alibaba 基于 OpenJDK 开发了 Dragonwell8：[https://github.com/alibaba/dragonwell8](https://github.com/alibaba/dragonwell8)
> 2. OpenJDK 是商业免费的（这也是为什么通过 yum 包管理器上默认安装的 JDK 是 OpenJDK 而不是 Oracle JDK）。虽然 Oracle JDK 也是商业免费（比如 JDK 8），但并不是所有版本都是免费的。
> 3. OpenJDK 与 Oracle JDK 的特性版本都遵循六个月发布节奏；各发行版的更新与支持周期则可能不同。
>
> 基于以上这些原因，OpenJDK 还是有存在的必要的！

![oracle jdk release cadence](https://oss.javaguide.cn/github/javaguide/java/basis/oracle-jdk-release-cadence.jpg)

**Oracle JDK 和 OpenJDK 如何选择？**

建议选择 OpenJDK 或者基于 OpenJDK 的发行版，比如 AWS 的 Amazon Corretto，阿里巴巴的 Alibaba Dragonwell。

🌈 拓展一下：

- BCL 协议（Oracle Binary Code License Agreement）：可以使用 JDK（支持商用），但是不能进行修改。
- OTN 协议（Oracle Technology Network License Agreement）：11 及之后新发布的 JDK 用的都是这个协议，可以自己私下用，但是商用需要付费。

### Java 和 C++ 的区别？

我知道很多人没学过 C++，但是面试官就是没事喜欢拿咱们 Java 和 C++ 比呀！没办法！！！就算没学过 C++，也要记下来。

虽然，Java 和 C++ 都是面向对象的语言，都支持封装、继承和多态，但是，它们还是有挺多不相同的地方：

- Java 不提供指针来直接访问内存，程序内存更加安全
- Java 的类是单继承的，C++ 支持多重继承；虽然 Java 的类不可以多继承，但是接口可以多继承。
- Java 有自动内存管理垃圾回收机制(GC)，不需要程序员手动释放无用内存。
- C ++同时支持方法重载和操作符重载，但是 Java 只支持方法重载（操作符重载增加了复杂性，这与 Java 最初的设计思想不符）。
- ……

## 基本语法

### 注释有哪几种形式？

Java 中的注释有三种：

1. **单行注释**：通常用于解释方法内某单行代码的作用。

2. **多行注释**：通常用于解释一段代码的作用。

3. **文档注释**：通常用于生成 Java 开发文档。

用的比较多的还是单行注释和文档注释，多行注释在实际开发中使用的相对较少。

![](https://oss.javaguide.cn/github/javaguide/java/basis/image-20220714112336911.png)

在我们编写代码的时候，如果代码量比较少，我们自己或者团队其他成员还可以很轻易地看懂代码，但是当项目结构一旦复杂起来，我们就需要用到注释了。注释并不会执行（编译器在编译代码之前会把代码中的所有注释抹掉，字节码中不保留注释），是我们程序员写给自己看的，注释是你的代码说明书，能够帮助看代码的人快速地理清代码之间的逻辑关系。因此，在写程序的时候随手加上注释是一个非常好的习惯。

《Clean Code》这本书明确指出：

> **代码的注释不是越详细越好。实际上好的代码本身就是注释，我们要尽量规范和美化自己的代码来减少不必要的注释。**
>
> **若编程语言足够有表达力，就不需要注释，尽量通过代码来阐述。**
>
> 举个例子：
>
> 去掉下面复杂的注释，只需要创建一个与注释所言同一事物的函数即可
>
> ```java
> // check to see if the employee is eligible for full benefits
> if ((employee.flags & HOURLY_FLAG) && (employee.age > 65))
> ```
>
> 应替换为
>
> ```java
> if (employee.isEligibleForFullBenefits())
> ```

### 标识符和关键字的区别是什么？

在我们编写程序的时候，需要大量地为程序、类、变量、方法等取名字，于是就有了 **标识符**。简单来说， **标识符就是一个名字**。

有一些标识符，Java 语言已经赋予了其特殊的含义，只能用于特定的地方，这些特殊的标识符就是 **关键字**。简单来说，**关键字是被赋予特殊含义的标识符**。比如，在我们的日常生活中，如果我们想要开一家店，则要给这个店起一个名字，起的这个“名字”就叫标识符。但是我们店的名字不能叫“警察局”，因为“警察局”这个名字已经被赋予了特殊的含义，而“警察局”就是我们日常生活中的关键字。

### Java 语言关键字有哪些？

| 分类                 | 关键字   |            |          |              |            |           |        |
| :------------------- | -------- | ---------- | -------- | ------------ | ---------- | --------- | ------ |
| 访问控制             | private  | protected  | public   |              |            |           |        |
| 类，方法和变量修饰符 | abstract | class      | extends  | final        | implements | interface | native |
|                      | new      | static     | strictfp | synchronized | transient  | volatile  | enum   |
| 程序控制             | break    | continue   | return   | do           | while      | if        | else   |
|                      | for      | instanceof | switch   | case         | default    | assert    |        |
| 错误处理             | try      | catch      | throw    | throws       | finally    |           |        |
| 包相关               | import   | package    |          |              |            |           |        |
| 基本类型             | boolean  | byte       | char     | double       | float      | int       | long   |
|                      | short    |            |          |              |            |           |        |
| 变量引用             | super    | this       | void     |              |            |           |        |
| 保留字               | goto     | const      |          |              |            |           |        |

> Tips：所有的关键字都是小写的，在 IDE 中会以特殊颜色显示。
>
> `default` 这个关键字很特殊，既属于程序控制，也属于类，方法和变量修饰符，还属于访问控制。
>
> - 在程序控制中，当在 `switch` 中匹配不到任何情况时，可以使用 `default` 来编写默认匹配的情况。
> - 在类，方法和变量修饰符中，从 JDK8 开始引入了默认方法，可以使用 `default` 关键字来定义一个方法的默认实现。
> - 在访问控制中，如果一个方法前没有任何修饰符，则默认会有一个修饰符 `default`，但是这个修饰符加上了就会报错。

⚠️ 注意：虽然 `true`, `false`, 和 `null` 看起来像关键字但实际上他们是字面值，同时你也不可以作为标识符来使用。

官方文档：[https://docs.oracle.com/javase/tutorial/java/nutsandbolts/\_keywords.html](https://docs.oracle.com/javase/tutorial/java/nutsandbolts/_keywords.html)

### ⭐️ 自增自减运算符

在写代码的过程中，常见的一种情况是需要某个整数类型变量增加 1 或减少 1。Java 提供了自增运算符 (`++`) 和自减运算符 (`--`) 来简化这种操作。

`++` 和 `--` 运算符可以放在变量之前，也可以放在变量之后：

- **前缀形式**（例如 `++a` 或 `--a`）：先自增/自减变量的值，然后再使用该变量，例如，`b = ++a` 先将 `a` 增加 1，然后把增加后的值赋给 `b`。
- **后缀形式**（例如 `a++` 或 `a--`）：先使用变量的当前值，然后再自增/自减变量的值。例如，`b = a++` 先将 `a` 的当前值赋给 `b`，然后再将 `a` 增加 1。

为了方便记忆，可以使用下面的口诀：**符号在前就先加/减，符号在后就后加/减**。

```mermaid
flowchart LR
    %% 定义全局样式
    classDef step fill:#4CA497,color:#fff,rx:10,ry:10
    classDef example fill:#E99151,color:#fff,rx:10,ry:10

    subgraph Prefix["前缀形式 ++a / --a"]
        direction TB
        style Prefix fill:#F5F7FA,stroke:#E0E6ED,stroke-width:1.5px
        P1["第一步：变量自增/自减"]:::step --> P2["第二步：使用新值参与运算"]:::step
        P3["示例：b = ++a<br先 a=a+1，再 b=a"]:::example
    end

    subgraph Suffix["后缀形式 a++ / a--"]
        direction TB
        style Suffix fill:#F5F7FA,stroke:#E0E6ED,stroke-width:1.5px
        S1["第一步：使用当前值参与运算"]:::step --> S2["第二步：变量自增/自减"]:::step
        S3["示例：b = a++<br先 b=a，再 a=a+1"]:::example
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

    // 成员变量
    private String name;
    private int age;

    // 方法中的局部变量
    public void method() {
        int num1 = 10; // 栈中分配的局部变量
        String str = "Hello, world!"; // 栈中分配的局部变量
        System.out.println(num1);
        System.out.println(str);
    }

    // 带参数的方法中的局部变量
    public void method2(int num2) {
        int sum = num2 + 10; // 栈中分配的局部变量
        System.out.println(sum);
    }

    // 构造方法中的局部变量
    public VariableExample(String name, int age) {
        this.name = name; // 对成员变量进行赋值
        this.age = age; // 对成员变量进行赋值
        int num3 = 20; // 栈中分配的局部变量
        String str2 = "Hello, " + this.name + "!"; // 栈中分配的局部变量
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
