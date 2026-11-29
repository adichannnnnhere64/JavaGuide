---
title: "Java Interview Questions, Part 3: Exceptions, Generics, Reflection and More"
description: "Advanced Java interview questions covering exceptions, generics, reflection, annotations, dynamic proxies, SPI, serialization, Java I/O, and syntactic sugar."
category: Java
tag:
  - Java Fundamentals
head:
  - - meta
    - name: keywords
      content: "Java exceptions,generics,reflection,annotations,SPI,serialization,Java IO,syntactic sugar,try-with-resources,BIO,NIO,AIO,Java interviews"
---

## Exceptions

**Overview of the Java exception class hierarchy:**

![Java exception hierarchy](https://oss.javaguide.cn/github/javaguide/java/basis/types-of-exceptions-in-java.png)

### What is the difference between Exception and Error?

All objects that can be thrown in Java derive from `java.lang.Throwable`, which has two main branches:

- **`Exception`** represents conditions applications can potentially handle, usually with `catch`. Exceptions include *checked exceptions*, which must be caught or declared, and *unchecked exceptions*, which have no compile-time catch-or-declare requirement.
- **`Error`** typically represents serious problems, such as `VirtualMachineError`, `OutOfMemoryError`, or `NoClassDefFoundError`. Although Java permits catching an `Error`, applications generally should not attempt to recover indiscriminately from such failures. A fatal error may terminate a thread or otherwise prevent normal execution.

### ClassNotFoundException vs. NoClassDefFoundError

- `ClassNotFoundException` is a checked exception that can arise when application code explicitly requests a class by name through reflection or a class loader and that class cannot be found. The caller may anticipate and handle the failure.
- `NoClassDefFoundError` is an `Error` encountered when the JVM cannot obtain a class definition it needs. Missing runtime dependencies can cause it; failures during class initialization may also cause later uses of a class to fail this way. It often prevents the current operation from continuing, but does not necessarily terminate the entire JVM process.

### ⭐️ Checked exceptions vs. unchecked exceptions

A **checked exception** must be caught or included in a method's `throws` declaration; otherwise, compilation fails.

For example, this kind of file I/O operation can produce a checked exception:

![](https://oss.javaguide.cn/github/javaguide/java/basis/checked-exception.png)

Subclasses of `Exception` other than `RuntimeException` and its subclasses are checked. Common examples include `IOException`, `ClassNotFoundException`, and `SQLException`.

An **unchecked exception** does not have to be caught or declared for compilation. The `RuntimeException` hierarchy—and, under the Java Language Specification, the `Error` hierarchy—are unchecked.

Examples of common runtime exceptions include:

- `NullPointerException`: attempting to use a null reference where an object is required.
- `IllegalArgumentException`: an invalid method argument.
- `NumberFormatException`: invalid numeric text (a subclass of `IllegalArgumentException`).
- `ArrayIndexOutOfBoundsException`: an invalid array index.
- `ClassCastException`: an invalid reference-type cast.
- `ArithmeticException`: certain invalid arithmetic operations.
- `SecurityException`: an operation rejected by security checks.
- `UnsupportedOperationException`: an operation not supported by an object or API.

![](https://oss.javaguide.cn/github/javaguide/java/basis/unchecked-exception.png)

### Do you prefer checked or unchecked exceptions?

A useful default is to use unchecked exceptions for programming errors and checked exceptions when callers are expected to recover meaningfully.

For example, a `NullPointerException` often indicates a bug. Rather than adding a broad `try-catch` that hides the problem, investigate and fix the defective logic.

A checked exception can make sense for a recoverable condition that is explicitly part of a method's contract—for example, a transaction operation requiring the caller to handle insufficient funds. The caller might respond by requesting a different amount or presenting a balance warning. This is a design decision, though: domain errors are also often modeled using return types or unchecked exceptions, so the choice should fit the API.

### Useful methods on Throwable

- `String getMessage()`: provides the throwable's detail message, if any.
- `String toString()`: returns a brief description, usually including the class name and message.
- `String getLocalizedMessage()`: returns a localized description when a subclass overrides it; otherwise, it normally returns the same content as `getMessage()`.
- `void printStackTrace()`: prints a stack trace to the standard error stream by default.

### How do try, catch, and finally work?

- A `try` block encloses code whose exceptions may need handling. It can be followed by one or more `catch` clauses and/or a `finally` clause.
- A `catch` clause handles compatible thrown exceptions.
- A `finally` clause normally runs after `try` or `catch`, including when a return is pending. There are exceptions when the JVM or process terminates abruptly.

Example:

```java
try {
    System.out.println("Try to do something");
    throw new RuntimeException("RuntimeException");
} catch (Exception e) {
    System.out.println("Catch Exception -> " + e.getMessage());
} finally {
    System.out.println("Finally");
}
```

Output:

```plain
Try to do something
Catch Exception -> RuntimeException
Finally
```

**Important: avoid `return` inside a `finally` block.** If both the `try` block and `finally` block return, the return from `finally` overrides the pending return from `try`. This also risks suppressing a thrown exception.

Example:

```java
public static void main(String[] args) {
    System.out.println(f(2));
}

public static int f(int value) {
    try {
        return value * value;
    } finally {
        if (value == 2) {
            return 0;
        }
    }
}
```

Output:

```plain
0
```

### Does finally always run?

Not always. A `finally` block normally executes during stack unwinding and method completion, but it cannot run if the process terminates before execution reaches it.

For example, calling `System.exit()` can terminate the JVM before the `finally` block executes:

```java
try {
    System.out.println("Try to do something");
    throw new RuntimeException("RuntimeException");
} catch (Exception e) {
    System.out.println("Catch Exception -> " + e.getMessage());
    // Terminate the currently running JVM
    System.exit(1);
} finally {
    System.out.println("Finally");
}
```

Output:

```plain
Try to do something
Catch Exception -> RuntimeException
```

A forced process termination (for example `Runtime.halt()`, an operating-system kill, or power loss) can also prevent `finally` from executing. An ordinary uncaught exception does not, by itself, bypass `finally`; the relevant blocks run as the thread unwinds.

Related discussion: <https://github.com/Snailclimb/JavaGuide/issues/190>.

For a deeper explanation, consider how the Java compiler translates `try`, `catch`, and `finally` into bytecode.

### How does try-with-resources replace try-catch-finally?

1. **Supported resources:** any object that implements `java.lang.AutoCloseable` or `java.io.Closeable`.
2. **Execution order:** resources declared by `try-with-resources` are automatically closed before associated `catch` and `finally` blocks execute. Multiple resources close in reverse declaration order.

*Effective Java* recommends `try-with-resources` for resources that must be closed because it typically produces shorter, clearer code and makes exceptions easier to diagnose.

Resources such as `InputStream`, `OutputStream`, `Scanner`, and `PrintWriter` require appropriate lifecycle management. A traditional `try-catch-finally` implementation might look like this:

```java
// Read the contents of the text file
Scanner scanner = null;
try {
    scanner = new Scanner(new File("D://read.txt"));
    while (scanner.hasNext()) {
        System.out.println(scanner.nextLine());
    }
} catch (FileNotFoundException e) {
    e.printStackTrace();
} finally {
    if (scanner != null) {
        scanner.close();
    }
}
```

Java 7 and later provide `try-with-resources`, which can simplify the preceding code:

```java
try (Scanner scanner = new Scanner(new File("test.txt"))) {
    while (scanner.hasNext()) {
        System.out.println(scanner.nextLine());
    }
} catch (FileNotFoundException fnfe) {
    fnfe.printStackTrace();
}
```

When several resources must be closed, `try-with-resources` remains concise. Declare multiple resources inside the parentheses, separated by semicolons, and the language will close them in reverse order.

```java
try (BufferedInputStream bin = new BufferedInputStream(new FileInputStream(new File("test.txt")));
     BufferedOutputStream bout = new BufferedOutputStream(new FileOutputStream(new File("out.txt")))) {
    int b;
    while ((b = bin.read()) != -1) {
        bout.write(b);
    }
}
catch (IOException e) {
    e.printStackTrace();
}
```

### ⭐️ What are Java exception-handling best practices?

- Do not reuse a static exception instance for unrelated failures; its stack trace can become misleading. Construct a new exception object when throwing a new failure.
- Include a useful, meaningful error message.
- Prefer a specific exception type such as `NumberFormatException` over a vague parent type when the narrower type correctly describes the problem.
- Avoid repeatedly logging the same error at every layer. If a boundary already logs the exception type, message, and stack trace, logging the identical event again while rethrowing it can clutter logs and obscure the root cause.
- Preserve useful causes when wrapping exceptions, and do not swallow errors silently.

## Generics

### What are generics, and why use them?

**Java generics** were introduced in JDK 5. They improve code reuse, readability, and type safety by letting classes, interfaces, and methods accept type parameters.

The compiler uses generic type information to reject incompatible values at compile time. For example, `ArrayList<Person> persons = new ArrayList<Person>()` declares a collection of `Person` objects; inserting an unrelated type is a compile-time error.

```java
ArrayList<E> extends AbstractList<E>
```

When using a raw `List`, retrieved values have the type `Object` and usually need explicit casts. Generics allow the compiler to insert appropriate checks and casts while preserving the declared element type for ordinary use.

### What are the three principal forms of generics?

Generics are typically introduced through **generic classes**, **generic interfaces**, and **generic methods**.

**1. Generic classes:**

```java
// Any valid identifier works here; T, E, K and V are common generic type parameter names
// Specify the concrete type argument when instantiating the generic class
public class Generic<T>{

    private T key;

    public Generic(T key) {
        this.key = key;
    }

    public T getKey(){
        return key;
    }
}
```

For example, a generic class can be instantiated with a concrete type parameter:

```java
Generic<Integer> genericInteger = new Generic<Integer>(123456);
```

**2. Generic interfaces:**

```java
public interface Generator<T> {
    public T method();
}
```

An interface can be implemented without fixing its type parameter:

```java
class GeneratorImpl<T> implements Generator<T>{
    @Override
    public T method() {
        return null;
    }
}
```

Or a concrete type argument can be supplied in an implementation:

```java
class GeneratorImpl implements Generator<String> {
    @Override
    public String method() {
        return "hello";
    }
}
```

**3. Generic methods:**

```java
   public static < E > void printArray( E[] inputArray )
   {
         for ( E element : inputArray ){
            System.out.printf( "%s ", element );
         }
         System.out.println();
    }
```

Example usage:

```java
// Create arrays containing Integer, Double and Character elements
Integer[] intArray = { 1, 2, 3 };
String[] stringArray = { "Hello", "World" };
printArray( intArray  );
printArray( stringArray  );
```

> Note: `public static <E> void printArray(E[] inputArray)` is a static generic method. A static method cannot refer to the type parameter declared by its enclosing generic class because there is no enclosing instance type context. It may, however, declare its own type parameter such as `<E>`. This is not a consequence of static methods loading earlier.

### Where are generics useful in projects?

- A generic API response wrapper such as `CommonResult<T>` lets the response payload type vary while maintaining a consistent API shape.
- A reusable Excel utility such as `ExcelUtil<T>` can support exports of different row types.
- General-purpose collections utilities, such as `Collections.sort()` and `Collections.binarySearch()`, use generics to preserve type safety.

## ⭐️ Reflection

For an in-depth treatment, see [Java Reflection Explained](https://javaguide.cn/java/basis/reflection.html).

### What is reflection?

Java **reflection** is the capability to inspect classes and interact with objects, methods, fields, and constructors dynamically at runtime.

In ordinary code, many types, methods, and fields are determined at compile time. Reflection allows a program to inspect a type at runtime, discover its members and constructors, and—subject to access checks and module boundaries—construct objects, invoke methods, or read and modify fields.

This ability to introspect and interact with types at runtime underpins numerous **general-purpose frameworks and libraries**, making it possible to work with types that were not known when framework code was compiled.

### What are the benefits and drawbacks of reflection?

**Advantages:**

1. **Flexibility and dynamic behavior:** Code can load classes, create instances, and interact with members based on configuration, annotations, or runtime inputs. Frameworks such as Spring, Hibernate, and MyBatis use these capabilities for dependency injection, AOP, ORM, and annotation processing.
2. **Decoupling and reuse:** Reflection enables reusable infrastructure that works with many types, such as object mappers, serializers, and bean utilities, with less direct coupling to concrete classes.

**Disadvantages:**

1. **Performance overhead:** Reflective invocation may cost more than direct calls because of lookup, access checking, and optimization constraints. Frameworks often cache metadata, and the actual overhead varies by JDK and workload.
2. **Encapsulation and security:** Deep reflection can suppress some Java language access checks when access control and module openness permit. It can also circumvent compile-time assumptions related to generic types. Strong encapsulation on Java 9+ can reject such access and raise `InaccessibleObjectException`.
3. **Maintainability:** Excessive reflection makes code harder to understand, debug, and refactor, with some errors surfacing only at runtime.

Related reading: [Why is Java reflection so slow?](https://stackoverflow.com/questions/1392351/java-reflection-why-is-it-so-slow).

### Where is reflection used in practice?

Backend code often benefits from reflection even when application developers rarely call the reflection APIs directly. Spring, Spring Boot, and MyBatis rely heavily on runtime inspection and method invocation.

**1. Dependency injection and inversion of control (IoC)**

An IoC container can discover classes annotated with `@Component`, `@Service`, `@Repository`, or `@Controller`. It can create bean instances and wire dependencies using constructors, fields, or methods, including via reflective access.

**2. Annotation processing**

An annotation does not itself execute application logic. A compiler, annotation processor, framework, or runtime tool must interpret it. Frameworks can use reflection to inspect annotations such as `@Value`, read their parameters, look up configuration values, and inject those values.

**3. Dynamic proxies and AOP**

Aspect-oriented programming (AOP) can add cross-cutting behavior such as logging, transactions, and authorization around method calls. JDK dynamic proxies use `Proxy` and `InvocationHandler`, and the handler can invoke methods on the underlying target through `Method.invoke()`.

```java
public class DebugInvocationHandler implements InvocationHandler {
    private final Object target; // Target object

    public DebugInvocationHandler(Object target) { this.target = target; }

    // proxy: proxy instance, method: invoked method, args: method arguments
    public Object invoke(Object proxy, Method method, Object[] args) throws Throwable {
        System.out.println("Aspect advice: before/after method " + method.getName() + " (before)");
        // Invoke the corresponding method on the target object through reflection
        Object result = method.invoke(target, args);
        System.out.println("Aspect advice: before/after method " + method.getName() + " (after)");
        return result;
    }
}
```

**4. Object-relational mapping (ORM)**

Frameworks such as MyBatis and Hibernate can map database rows to Java objects. Reflection allows an ORM to inspect fields and methods, map column names to properties using configuration or conventions, invoke setters, or access fields. Conversely, an ORM can read object properties before preparing database operations. Actual ORM implementations also rely on other techniques such as generated accessors and metadata caching.

## Proxies

For more detail, see [Java Proxy Patterns](https://javaguide.cn/java/basis/proxy.html).

### How are dynamic proxies implemented?

A **dynamic proxy** can add behavior around method calls without modifying a target class's source code.

Two common approaches in Java are **JDK dynamic proxies** and **CGLIB proxies**.

**JDK dynamic proxies**

The JDK provides a proxy mechanism based on interfaces. The proxy class implements one or more specified interfaces, and `Proxy.newProxyInstance()` creates an instance at runtime. The proxy implementation is generated dynamically rather than written by the application developer.

Calls to proxy methods are dispatched to an `InvocationHandler`, whose `invoke()` method can add processing before or after delegating to the original target method.

**CGLIB proxies**

CGLIB is a third-party bytecode-generation library based on subclassing. Unlike JDK interface proxies, it does not require the target class to implement an interface. At runtime, it can generate a subclass and override eligible methods to intercept calls. A class declared `final` cannot be subclassed; `final`, `private`, and `static` methods cannot be overridden in the normal way.

Its `MethodInterceptor` intercepts eligible invocations, allowing code to execute before or after delegating to the superclass method.

### Static proxies vs. dynamic proxies

The main differences are **when the proxy implementation is established, how reusable it is, and the maintenance cost**.

| Aspect | Static Proxy | Dynamic Proxy |
| --- | --- | --- |
| When defined | A proxy class is written before compilation and compiled into bytecode | A proxy class or implementation is generated at runtime |
| Implementation | Manually write proxy logic, usually delegating to a target | Reusable handler or interceptor adds behavior without a hand-written proxy class for each target |
| Interface requirement | Optional; static proxies may share an interface with the target | JDK proxies are interface-based; subclass proxies such as CGLIB require inheritable types |
| Maintenance | More boilerplate as proxy types grow; new interface methods may require updates | Common interceptors can be reused across many methods and types |
| Main advantage | Straightforward implementation with minimal dependencies | Flexible, reusable behavior for many target classes |
| Typical uses | Simple decorators and fixed wrappers | Spring AOP, RPC and ORM frameworks |

### ⭐️ JDK proxies vs. CGLIB proxies

1. JDK dynamic proxies implement interfaces. CGLIB creates a subclass and therefore does not need interfaces but cannot proxy a `final` class or override `final` or `private` methods.
2. Performance depends on the JDK version, use case, and framework implementation. JDK proxies can perform very well on modern JVMs; avoid claiming that one option is universally faster without measurement.

### ⭐️ How do frameworks use dynamic proxies?

A classic example is **Spring AOP**.

AOP (aspect-oriented programming) encapsulates concerns shared across business operations, such as transactions, logging, and permissions. This reduces duplicated logic and can improve separation of concerns and maintainability.

Spring AOP uses dynamic proxies: depending on its configuration and the target type, it may use JDK interface proxies or subclass-based proxies (commonly CGLIB). When no suitable interface is available, subclass-based proxying can be used, subject to the usual constraints.

![Spring AOP proxy process](https://oss.javaguide.cn/github/javaguide/system-design/framework/spring/230ae587a322d6e4d09510161987d346.jpeg)

## Annotations

### What are annotations?

Java introduced **annotations** in Java 5. They attach metadata to declarations such as classes, methods, fields, and parameters, for consumption by the compiler or by tools at build time or runtime.

An annotation type is a special kind of interface associated with `java.lang.annotation.Annotation`:

```java
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.SOURCE)
public @interface Override {

}

public interface Override extends Annotation{

}
```

The JDK provides built-in annotations such as `@Override` and `@Deprecated`, and developers can declare their own.

### How are annotations processed?

Annotations have an effect only when some part of the toolchain interprets them. Two common approaches are:

- **Compile-time processing:** the compiler or an annotation processor scans metadata while compiling. For example, `@Override` causes the compiler to verify that a method actually overrides or implements an applicable method.
- **Runtime reflection:** frameworks can examine runtime-retained annotations, including Spring annotations such as `@Value` and `@Component`, and then perform the corresponding behavior.

## ⭐️ Service Provider Interface (SPI)

For more details, see [Java SPI Explained](https://javaguide.cn/java/basis/spi.html).

### What is SPI?

**SPI** stands for *Service Provider Interface*. It describes a contract through which providers can supply implementations of a service to an application or framework.

SPI separates a service's contract from its implementation and decouples service consumers from providers. As a result, an implementation can be replaced or extended without changing consumer code.

Examples of SPI-style mechanisms appear in JDBC driver loading, logging abstractions, various frameworks, and Apache Dubbo extensions.

<img src="https://oss.javaguide.cn/github/javaguide/java/basis/spi/22e1830e0b0e4115a882751f6c417857tplv-k3u1fbpfcp-zoom-1.jpeg" style="zoom:50%;" />

### How does SPI differ from API?

Both **API** (*Application Programming Interface*) and **SPI** define contracts, but the direction of extension differs.

![SPI versus API](https://oss.javaguide.cn/github/javaguide/java/basis/spi-vs-api.png)

Modules communicate through interfaces between consumers and providers.

- With an **API**, the provider commonly publishes the contract and implementation. Consumers call that provider's functionality without needing to understand its internals.
- With an **SPI**, the host application or framework defines a contract that multiple independent providers implement. The host can then discover and call those providers.

For example, imagine a company designing a chip and defining an interface or production specification. Different manufacturers can implement that specification in their own ways while delivering a compatible result. This is analogous to an SPI contract with multiple providers.

### What are the advantages and drawbacks of SPI?

SPI improves modularity, extensibility, and replaceability, but has a few practical considerations:

- `ServiceLoader` locates and instantiates providers lazily. If the application enumerates all providers to choose one, it may trigger loading every available provider.
- A single `ServiceLoader` instance is not thread-safe by default. However, separately created instances do not inherently conflict merely because they are used concurrently.

## ⭐️ Serialization and deserialization

For a more comprehensive discussion, see [Java Serialization Explained](https://javaguide.cn/java/basis/serialization.html).

### What are serialization and deserialization?

When Java objects must be persisted, transferred over a network, or exchanged with other components, they generally need a suitable representation.

- **Serialization:** converting an object or data structure into a format suitable for storage or transmission, such as a byte sequence, JSON, or XML.
- **Deserialization:** reconstructing data structures or objects from their serialized representation.

In object-oriented Java, serialization commonly operates on object state. Other programming languages also have structured data types that can be serialized; for instance, C++ supports both `struct` and `class` types.

Common applications include:

- Serializing request or response data for network transfers such as remote procedure calls (RPC), then deserializing it at the destination.
- Saving a representation of an object's state to a file and reconstructing it later.
- Encoding values when writing them to a cache or database, then decoding them when reading.
- Preserving data for long-term storage or communication between components. Ordinary objects already held in JVM memory do not require serialization just to be used.

Serialization is often described as transforming object state into a storable or transmissible representation that permits reconstruction in the same or another environment. The reverse operation is called deserialization (or *unmarshalling*). Some complex object graphs cannot be reconstructed perfectly without application-specific rules.

In short, **serialization makes object state suitable for transmission or persistence**.

![](https://oss.javaguide.cn/github/javaguide/a478c74d-2c48-40ae-9374-87aacf05188c.png)

<p style="text-align:right;font-size:13px;color:gray">https://www.corejavaguru.com/java/serialization/interview-questions-1</p>

**Which TCP/IP layer does serialization belong to?**

Communicating applications need compatible data formats and protocols. The TCP/IP four-layer model consists of:

1. Application layer
2. Transport layer
3. Internet layer
4. Network access layer

![TCP/IP four-layer model](https://oss.javaguide.cn/github/javaguide/cs-basics/network/tcp-ip-4-model.png)

In the seven-layer OSI reference model, the presentation layer describes transformations between application data and its encoded representation. The TCP/IP model groups application, presentation, and session-layer concerns into its application layer. Thus, application-level serialization formats generally belong to the TCP/IP application layer.

### How can fields be excluded from Java serialization?

For built-in Java object serialization, mark instance fields with `transient` if they should not be serialized.

The `transient` modifier prevents the normal Java serialization mechanism from recording an instance field's value; after default deserialization, it has its type's default value unless custom deserialization logic reconstructs it.

Important details:

- `transient` applies to fields, not classes or methods.
- A transient `int` field normally becomes `0` after deserialization.
- Static fields belong to the class rather than a specific object, so standard object serialization excludes them whether or not `transient` is present.

### What serialization formats are commonly used?

Built-in JDK object serialization is often avoided for network services because of security and interoperability concerns. Binary alternatives include Hessian, Kryo, Protocol Buffers, and Protostuff.

Text formats such as JSON and XML are more readable and broadly interoperable. They may have different performance and size trade-offs from binary formats; select a format based on the actual workload and interoperability requirements rather than assuming text is always unsuitable.

### Why is built-in Java serialization often discouraged?

Common reasons include:

- **Limited cross-language interoperability:** Java's native serialized object format is mainly designed around Java object types.
- **Performance and size:** Serialized data may be relatively large, affecting memory and network costs compared with compact purpose-built formats.
- **Security risks:** Deserializing untrusted bytes can create unexpected object graphs and, when vulnerable classes are present, trigger dangerous behaviors. Treat untrusted native Java deserialization as a significant security risk. Related reading: [Java deserialization vulnerabilities](https://cryin.github.io/blog/secure-development-java-deserialization-vulnerability/).

## Java I/O

For comprehensive explanations, see:

- [Java I/O fundamentals](https://javaguide.cn/java/io/io-basis.html)
- [Design patterns in Java I/O](https://javaguide.cn/java/io/io-design-patterns.html)
- [Java I/O models](https://javaguide.cn/java/io/io-model.html)

### What are Java I/O streams?

I/O means **input/output**. Input transfers data into a program, while output sends data to external destinations such as files, databases, or remote hosts. Java's I/O APIs distinguish input and output streams, and divide many stream classes into **byte streams** and **character streams**.

Four foundational abstract classes underpin the traditional `java.io` stream hierarchy:

- `InputStream` and `Reader`: bases for byte and character input.
- `OutputStream` and `Writer`: bases for byte and character output.

### Why distinguish byte streams from character streams?

Even though stored and transmitted data ultimately consists of bytes, text needs to be decoded and encoded according to a character set.

- Character streams perform text-oriented processing, including conversion between bytes and characters using an encoding.
- Byte streams are appropriate for raw binary data; treating bytes as text with the wrong charset can produce incorrect characters.

The choice affects correctness and convenience. Encoding and decoding also have a processing cost, although that is not a reason to avoid character streams when handling text.

### Which design patterns appear in Java I/O?

See [Design Patterns in Java I/O](https://javaguide.cn/java/io/io-design-patterns.html).

### ⭐️ BIO, NIO, and AIO: what is the difference?

See [Java I/O Models](https://javaguide.cn/java/io/io-model.html).

## Syntactic sugar

### What is syntactic sugar?

**Syntactic sugar** describes language syntax designed to make source code more convenient and readable without fundamentally changing the language's expressive capabilities.

Java's enhanced `for` loop is one familiar example. Its behavior can be expressed using an ordinary loop or an iterator.

```java
String[] strs = {"JavaGuide", "JavaGuide official account", "Blog: https://javaguide.cn/"};
for (String s : strs) {
    System.out.println(s);
}
```

The JVM does not directly understand every high-level syntactic construct. The Java compiler lowers many such constructs into simpler bytecode-level operations during compilation. In `javac`, for example, the compilation pipeline includes transformations often described as *desugaring*.

### What syntactic sugar does Java provide?

Frequently cited examples include generics, boxing and unboxing, varargs, enums, inner classes, enhanced `for` loops, `try-with-resources`, and lambda expressions.

See [Understanding Java Syntactic Sugar](./syntactic-sugar.md) for details.

<!-- @include: @article-footer.snippet.md -->
