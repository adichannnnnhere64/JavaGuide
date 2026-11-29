---
title: "Java Interview Questions Part 2: OOP, Object and Strings"
description: "Java interview questions about object-oriented programming, encapsulation, inheritance, polymorphism, interfaces, abstract classes, copying, Object, equality, hash codes, and strings."
category: Java
tag:
  - Java Fundamentals
head:
  - - meta
    - name: keywords
      content: "Java OOP,encapsulation,inheritance,polymorphism,interfaces,abstract classes,deep copy,shallow copy,Object,equals,hashCode,String,interview questions"
---

<!-- @include: @article-header.snippet.md -->

## Object-oriented programming fundamentals

### ⭐️ What is the difference between object-oriented and procedural programming?

**Procedural programming** (POP) and **object-oriented programming** (OOP) are two ways of organizing software:

- **Procedural programming:** divides a problem into procedures or functions and solves it by calling those functions.
- **Object-oriented programming:** models entities as objects combining state and behavior; objects collaborate through method calls.

Well-designed object-oriented code can offer several advantages:

- **Maintainability:** encapsulated components with clear responsibilities are easier to update.
- **Reusability:** inheritance and polymorphism can reduce duplication where appropriate.
- **Extensibility:** modular abstractions can make it easier to add new functionality.

Procedural approaches can be simpler for straightforward tasks. Performance is not an intrinsic advantage of either paradigm; it depends on the concrete algorithms, compiler, runtime, and application design. See the [upstream performance discussion](https://github.com/Snailclimb/JavaGuide/issues/431).

![Why procedural and object-oriented performance cannot be compared in isolation](https://oss.javaguide.cn/github/javaguide/java/basis/pop-vs-oop-performance.png)

Maintainability, extensibility, and development efficiency can be as important as performance. Modern languages commonly support multiple programming styles.

For example, consider calculating the area and circumference of a circle in two ways.

**Object-oriented approach:**

```java
public class Circle {
    // Define the radius
    private double radius;

    // Constructor
    public Circle(double radius) {
        this.radius = radius;
    }

    // Calculate area
    public double getArea() {
        return Math.PI * radius * radius;
    }

    // Calculate circumference
    public double getPerimeter() {
        return 2 * Math.PI * radius;
    }

    public static void main(String[] args) {
        // Create a circle with radius 3
        Circle circle = new Circle(3.0);

        // Print the area and circumference
        System.out.println("Area: " + circle.getArea());
        System.out.println("Circumference: " + circle.getPerimeter());
    }
}
```

The `Circle` class represents a circle using a radius field and methods to calculate its area and circumference.

**Procedural approach:**

```java
public class Main {
    public static void main(String[] args) {
        // Define the radius
        double radius = 3.0;

        // Calculate area and circumference
        double area = Math.PI * radius * radius;
        double perimeter = 2 * Math.PI * radius;

        // Print the area and circumference
        System.out.println("Area: " + area);
        System.out.println("Circumference: " + perimeter);
    }
}
```

This example uses a radius directly to calculate the area and circumference without modeling a separate circle object.

### Which operator creates an object? How do objects and references differ?

Use the `new` operator to create an instance of a class. The JVM heap holds class instances and arrays. Reference values may be stored in local variables, instance fields, static fields, or array elements—they do not necessarily reside on a stack.

- A reference can identify one object or contain `null`.
- An object may have many references pointing to it.

Think of an object as a balloon and references as strings tied to it: several strings can point to the same balloon.

### ⭐️ How do object equality and reference equality differ?

- **Object equality** is generally defined by a class's `equals()` implementation, reflecting a logical equality contract.
- **Reference equality**, tested by `==`, means that both references identify the same object or both are `null`. Java does not expose physical memory addresses through this comparison.

For example:

```java
String str1 = "hello";
String str2 = new String("hello");
String str3 = "hello";
// Use == to test reference identity
System.out.println(str1 == str2);
System.out.println(str1 == str3);
// Use equals() to test content equality
System.out.println(str1.equals(str2));
System.out.println(str1.equals(str3));

```

Output:

```plain
false
true
true
true
```

The result shows:

- `str1` and `str2` refer to distinct objects, while `str1` and `str3` refer to the same object. The `==` operator compares their reference values.
- All three strings have equal contents. `String.equals()` compares text even when two references point to different instances.

### Can a class work without declaring a constructor?

Yes. Constructors initialize objects. If a class declares no constructors, the compiler generates a default no-argument constructor subject to the language's accessibility rules.

Once you declare any constructor, the compiler no longer supplies that default constructor. If your design or framework requires a no-argument constructor, declare one explicitly. The parentheses in `new MyClass()` are part of the constructor invocation.

### What are the characteristics of constructors? Can they be overridden?

- **Name:** the same as the class name.
- **Return type:** a constructor has no declared return type, not even `void`.
- **Execution:** invoked during object construction, not through ordinary method dispatch.

Constructors **cannot be overridden**, because they are not inherited methods, but they **can be overloaded** by using distinct parameter lists.

### ⭐️ What are the three main OOP principles?

#### Encapsulation

Encapsulation hides implementation details and internal state behind an intentional public interface. Rather than allowing arbitrary code to modify fields, an object exposes operations that enforce its invariants.

An air conditioner provides a useful analogy: its remote exposes controls while keeping its internal electronics hidden. Similarly, public methods expose supported behavior without requiring callers to manipulate internal object state. If a field should not be modified externally, the class can omit public setters.

```java
public class Student {
    private int id;// private id field
    private String name;// private name field

    // id getter
    public int getId() {
        return id;
    }

    // id setter
    public void setId(int id) {
        this.id = id;
    }

    // name getter
    public String getName() {
        return name;
    }

    // name setter
    public void setName(String name) {
        this.name = name;
    }
}
```

#### Inheritance

Different objects can share features. Students, for instance, may share class assignments and student IDs but have different skills or personalities.

**Inheritance** allows a subclass to reuse or extend an existing class's behavior. It can introduce new methods and fields or override inherited instance methods. This may reduce duplication, though it also couples the subclass to its superclass.

Remember:

1. A subclass instance has state associated with its superclass, but superclass `private` members are not inherited as directly accessible subclass members.
2. A subclass can add fields and methods of its own.
3. A subclass can override eligible inherited methods to specialize behavior.

#### Polymorphism

**Polymorphism** lets a common superclass or interface reference represent objects with different implementations.

- A reference's declared type must be compatible with the runtime object's class or implemented interface.
- Overridden **instance methods** are selected through dynamic dispatch at runtime.
- The reference's declared type determines which methods are accessible without a cast or other type refinement.
- If the concrete subclass overrides a method, the subclass implementation executes; otherwise the inherited implementation executes.

```mermaid
flowchart LR
    subgraph OOP["Three pillars of OOP"]
        style OOP fill:#F0F2F5,stroke:#E0E6ED,stroke-width:1.5px

        subgraph Encapsulation["Encapsulation"]
            style Encapsulation fill:#F5F7FA,stroke:#E0E6ED,stroke-width:1.5px
            E1["Hide internal state"]:::core
            E2["Provide public methods"]:::core
            E3["Protect data"]:::core
        end

        subgraph Inheritance["Inheritance"]
            style Inheritance fill:#F5F7FA,stroke:#E0E6ED,stroke-width:1.5px
            I1["Reuse code"]:::core
            I2["Extend functionality"]:::core
            I3["Single inheritance"]:::highlight
        end

        subgraph Polymorphism["Polymorphism"]
            style Polymorphism fill:#F5F7FA,stroke:#E0E6ED,stroke-width:1.5px
            P1["Superclass reference to subclass"]:::core
            P2["Runtime dispatch"]:::core
            P3["Method overriding"]:::core
        end
    end

    classDef core fill:#4CA497,color:#fff,rx:10,ry:10
    classDef highlight fill:#E99151,color:#fff,rx:10,ry:10

    linkStyle default stroke-width:1.5px,opacity:0.8
```

### ⭐️ What are the similarities and differences between interfaces and abstract classes?

#### Similarities

- **Instantiation:** neither an abstract class nor an interface can be directly instantiated. Concrete subclasses and implementers can be instantiated.
- **Abstract methods:** both can declare abstract methods, which a concrete class must implement unless it inherits an appropriate implementation.

#### Differences

- **Purpose:** an interface expresses a contract or capability; an abstract class is useful for shared state or implementation across related types.
- **Inheritance:** a class extends at most one class but can implement many interfaces; an interface may extend multiple interfaces.
- **Fields:** interface fields are implicitly `public static final` and require initializers. Abstract classes may declare mutable fields with different access modifiers.
- **Methods:** abstract classes may define abstract and concrete methods. Prior to Java 8, interface instance methods were generally abstract. Java 8 added `default` and `static` interface methods; Java 9 added `private` interface methods.

Java 8's `default` methods give interfaces a reusable implementation that an implementing class may override. They can help libraries evolve interfaces without forcing every existing implementation to change.

```java
public interface MyInterface {
    default void defaultMethod() {
        System.out.println("This is a default method.");
    }
}
```

An interface's `static` methods cannot be overridden in an implementing class. Call them using the interface name, such as `MyInterface.staticMethod()`. They are often used for utilities associated with the interface.

```java
public interface MyInterface {
    static void staticMethod() {
        System.out.println("This is a static method in the interface.");
    }
}
```

Java 9 introduced `private` interface methods, which allow implementation code to be shared within an interface without exposing internal helpers publicly.

```java
public interface MyInterface {
    // Default method
    default void defaultMethod() {
        commonMethod();
    }

    // Static method
    static void staticMethod() {
        commonMethod();
    }

    // Private static helper callable by static and default methods
    private static void commonMethod() {
        System.out.println("This is a private method used internally.");
    }

      // Private instance method, callable by default methods
    private void instanceCommonMethod() {
        System.out.println("This is a private instance method used internally.");
    }
}
```

### What are reference copies, shallow copies, and deep copies?

```mermaid
flowchart LR
    Copy["Object copies"] --> RefCopy["Reference copy<br/>Two references to one object"]
    Copy --> ShallowCopy["Shallow copy<br/>Copy values; share referenced objects"]
    Copy --> DeepCopy["Deep copy<br/>Recursively copy nested objects"]

    classDef main fill:#005D7B,color:#fff,rx:10,ry:10
    class Copy main

    linkStyle default stroke-width:1.5px,opacity:0.8
```

The key distinctions are:

- **Shallow copy:** creates a new outer object and copies its field values. If a field refers to another object, the copied field still refers to the **same nested object**.
- **Deep copy:** creates another outer object and copies nested objects as required by the copying policy, rather than sharing those references.

Consider an example.

#### Shallow copy

The following code implements `Cloneable` and overrides `clone()` to delegate to the `Object.clone()` implementation.

```java
public class Address implements Cloneable{
    private String name;
    // Constructor, getter and setter omitted
    @Override
    public Address clone() {
        try {
            return (Address) super.clone();
        } catch (CloneNotSupportedException e) {
            throw new AssertionError();
        }
    }
}

public class Person implements Cloneable {
    private Address address;
    // Constructor, getter and setter omitted
    @Override
    public Person clone() {
        try {
            Person person = (Person) super.clone();
            return person;
        } catch (CloneNotSupportedException e) {
            throw new AssertionError();
        }
    }
}
```

Test:

```java
Person person1 = new Person(new Address("Wuhan"));
Person person1Copy = person1.clone();
// true
System.out.println(person1.getAddress() == person1Copy.getAddress());
```

The output shows that the original `person1` and its clone still refer to the **same `Address` instance**.

#### Deep copy

Now modify `Person.clone()` to create a separate copy of its `Address` instance as well.

```java
@Override
public Person clone() {
    try {
        Person person = (Person) super.clone();
        person.setAddress(person.getAddress().clone());
        return person;
    } catch (CloneNotSupportedException e) {
        throw new AssertionError();
    }
}
```

Test:

```java
Person person1 = new Person(new Address("Wuhan"));
Person person1Copy = person1.clone();
// false
System.out.println(person1.getAddress() == person1Copy.getAddress());
```

The copied `Person` and its `Address` are now distinct from the originals.

**What is a reference copy?** It is another reference variable pointing to the same object; no new object is created.

The diagram compares all three types:

![Reference copy, shallow copy, and deep copy](https://oss.javaguide.cn/github/javaguide/java/basis/shallow&deep-copy.png)

## ⭐️ Object

### What common methods does Object provide?

`Object` is the common superclass of Java classes and supplies fundamental methods. Note that `finalize()` was deprecated in Java 9 and marked for removal in Java 18. New code should not rely on finalization.

```java
/**
 * Native final method returning the runtime Class object; cannot be overridden.
 */
public final native Class<?> getClass()
/**
 * Native method returning a hash code, used in structures such as HashMap.
 */
public native int hashCode()
/**
 * Checks reference identity by default; String overrides it to compare text.
 */
public boolean equals(Object obj)
/**
 * Native method creating and returning a copy of the object.
 */
protected native Object clone() throws CloneNotSupportedException
/**
 * Returns the class name followed by @ and a hexadecimal hash representation.
 */
public String toString()
/**
 * Native final method waking one thread waiting on this object's monitor.
 */
public final native void notify()
/**
 * Native final method waking all threads waiting on this object's monitor.
 */
public final native void notifyAll()
/**
 * Native final method waiting on this object's monitor, releasing its monitor lock.
 */
public final native void wait(long timeout) throws InterruptedException
/**
 * The nanos argument adds up to 999999 nanoseconds to the wait timeout.
 */
public final void wait(long timeout, int nanos) throws InterruptedException
/**
 * Waits without a timeout until notified or interrupted.
 */
public final void wait() throws InterruptedException
/**
 * Obsolete finalization hook, deprecated and marked for removal.
 */
protected void finalize() throws Throwable { }
```

### How does == differ from equals()?

The `==` operator has different meanings for different operand types:

- For primitives, it compares primitive values.
- For references, it checks whether two reference values identify the same object (or both are `null`), not whether two memory addresses are numerically identical.

> In both cases, `==` compares values. A Java reference is not specified to be a raw physical memory address.

`equals()` belongs to `Object` and is inherited by Java classes. It compares objects, not primitive variables. Subclasses may override it to implement logical equality.

The default `Object.equals()` implementation is:

```java
public boolean equals(Object obj) {
     return (this == obj);
}
```

There are two common cases:

- **No override:** the class inherits `Object.equals()`, which tests reference identity.
- **Override:** the class defines a meaningful logical equality relation based on its state while respecting the required contract.

For example (an IDE will usually suggest using `equals()` rather than `==` for string-content comparisons):

```java
String a = new String("ab"); // a is one reference
String b = new String("ab"); // bis a different reference to an equal object
String aa = "ab"; // from the string pool
String bb = "ab"; // looked up in the string pool
System.out.println(aa == bb);// true
System.out.println(a == b);// false
System.out.println(a.equals(b));// true
System.out.println(42 == 42.0);// true
```

`String.equals()` is overridden to compare character contents, while `Object.equals()` tests reference identity.

A string literal such as `String aa = "ab"` refers to an interned string. The JVM can reuse a matching object already in the string pool. If none is present, it creates or interns the required object.

By contrast, `new String("ab")` creates a distinct object initialized from the literal contents, even if the string pool already contains an equal string.

The `String.equals()` implementation is:

```java
public boolean equals(Object anObject) {
    if (this == anObject) {
        return true;
    }
    if (anObject instanceof String) {
        String anotherString = (String)anObject;
        int n = value.length;
        if (n == anotherString.value.length) {
            char v1[] = value;
            char v2[] = anotherString.value;
            int i = 0;
            while (n-- != 0) {
                if (v1[i] != v2[i])
                    return false;
                i++;
            }
            return true;
        }
    }
    return false;
}
```

### What does hashCode() do?

The `hashCode()` method returns an `int` hash code, allowing hash-based data structures to narrow down where an object can be found.

![Java hashCode() method](https://oss.javaguide.cn/github/javaguide/java/basis/java-hashcode-method.png)

Every Java class inherits or overrides `Object.hashCode()`. Its implementation is native in common JVM implementations.

> **Implementation detail:** In certain OpenJDK 8 HotSpot builds, identity hashes can be derived from a thread-local Marsaglia xorshift pseudorandom generator, not directly from memory addresses. Exact behavior varies by implementation. Historical HotSpot implementations offered multiple hash strategies controlled by flags such as `-XX:hashCode=4`. See:
>
> - <https://hg.openjdk.org/jdk8u/jdk8u/hotspot/file/87ee5ee27509/src/share/vm/runtime/globals.hpp> (around line 1127)
> - <https://hg.openjdk.org/jdk8u/jdk8u/hotspot/file/87ee5ee27509/src/share/vm/runtime/synchronizer.cpp> (around line 537)

```java
public native int hashCode();
```

Hash tables support efficient lookup by mapping keys to buckets using their hash values.

### Why do we need hashCode()?

Consider how `HashSet` detects duplicates. When inserting an object, it calls `hashCode()`, applies a hash-spreading function, and selects a bucket.

1. If the bucket is empty, it adds a new entry.
2. If entries already occupy the bucket, it checks candidate entries in a linked list or tree:
   - If the hash values differ, the candidate is not equal.
   - When hashes match, `equals()` checks logical equality.
     - If `equals()` returns `true`, the set already contains an equivalent entry.
     - Otherwise, it adds a new entry.

Hashing reduces the number of potential equality comparisons.

**Why does Java provide both hashCode() and equals()?**

Hash-based collections such as `HashMap` and `HashSet` use hashes to locate candidate entries and `equals()` to distinguish truly equal values from collisions.

**Why not use hashCode() alone?**

Different objects can share a hash value; this is called a **hash collision**. Equal hash codes do not establish logical equality.

In summary:

- Matching hash codes **do not imply** equal objects.
- Hash collisions require additional equality comparisons.
- Under the `equals()`/`hashCode()` contract, objects with different hashes cannot be equal.

### Why must hashCode() also be overridden when equals() is overridden?

Java requires that if `a.equals(b)` returns `true`, both objects must have the same hash code. Overriding `equals()` while retaining an incompatible `hashCode()` can violate this rule, leading to incorrect behavior in `HashMap`, `HashSet`, and similar collections.

**Think about it:** What happens if two distinct objects represent an equal logical key but end up in different hash buckets?

**Remember:**

- Equal objects must have equal hash codes.
- Equal hash codes do not imply equal objects.

Further reading: [Java hashCode and equals questions](https://www.cnblogs.com/skywang12345/p/3324958.html).

## String

### ⭐️ How do String, StringBuffer, and StringBuilder differ?

**Mutability**

`String` is immutable: a method that appears to change it creates or returns another string rather than modifying an existing string's contents. `StringBuilder` and `StringBuffer` are mutable and can update their buffers in place.

Both builder classes extend `AbstractStringBuilder` and share operations such as `append()`, `insert()`, and `indexOf()`. Their internal data representation differs across JDK versions.

```java
abstract class AbstractStringBuilder implements Appendable, CharSequence {
    char[] value;
    public AbstractStringBuilder append(String str) {
        if (str == null)
            return appendNull();
        int len = str.length();
        ensureCapacityInternal(count + len);
        str.getChars(0, len, value, count);
        count += len;
        return this;
    }
    //...
}
```

**线程安全性**

`String` 中的对象是不可变的，也就可以理解为常量，线程安全。`AbstractStringBuilder` 是 `StringBuilder` 与 `StringBuffer` 的公共父类，定义了一些字符串的基本操作，如 `expandCapacity`、`append`、`insert`、`indexOf` 等公共方法。`StringBuffer` 对方法加了同步锁或者对调用的方法加了同步锁，所以是线程安全的。`StringBuilder` 并没有对方法进行加同步锁，所以是非线程安全的。

<img src="https://oss.javaguide.cn/github/javaguide/java/basis/stringbuffer-methods.png" style="zoom:50%;" />

**性能**

两者的性能差异主要来源于线程安全机制：

- `StringBuffer` 的方法通常是同步的（线程安全），因此会带来一定的性能开销；
- `StringBuilder` 没有同步开销（非线程安全），在单线程场景下通常具有更好的性能表现。
  相同情况下使用 `StringBuilder` 相比使用 `StringBuffer` 仅能获得 10%~15% 左右的性能提升，但却要冒多线程不安全的风险。
  另外，具体的性能差异并不是固定的，在现代 JVM 中由于锁优化（如锁消除），两者在某些场景下性能差距可能较小。

**对于三者使用的总结：**

- 操作少量的数据: 适用 `String`
- 单线程操作字符串缓冲区下操作大量数据: 适用 `StringBuilder`
- 多线程操作字符串缓冲区下操作大量数据: 适用 `StringBuffer`

### ⭐️ String 为什么是不可变的？

`String` 类中使用 `final` 关键字修饰字符数组来保存字符串，~~所以 `String` 对象是不可变的。~~

```java
public final class String implements java.io.Serializable, Comparable<String>, CharSequence {
    private final char value[];
  //...
}
```

> 🐛 修正：我们知道被 `final` 关键字修饰的类不能被继承，修饰的方法不能被重写，修饰的变量是基本数据类型则值不能改变，修饰的变量是引用类型则不能再指向其他对象。因此，`final` 关键字修饰的数组保存字符串并不是 `String` 不可变的根本原因，因为这个数组保存的字符串是可变的（`final` 修饰引用类型变量的情况）。
>
> `String` 真正不可变有下面几点原因：
>
> 1. 保存字符串的数组被 `final` 修饰且为私有的，并且 `String` 类没有提供/暴露修改这个字符串的方法。
> 2. `String` 类被 `final` 修饰导致其不能被继承，进而避免了子类破坏 `String` 不可变。
>
> 相关阅读：[如何理解 String 类型值的不可变？ - 知乎提问](https://www.zhihu.com/question/20618891/answer/114125846)
>
> 补充（来自[issue 675](https://github.com/Snailclimb/JavaGuide/issues/675)）：在 Java 9 之后，`String`、`StringBuilder` 与 `StringBuffer` 的实现改用 `byte` 数组存储字符串。
>
> ```java
> public final class String implements java.io.Serializable,Comparable<String>, CharSequence {
>     // @Stable 注解表示变量最多被修改一次，称为“稳定的”。
>     @Stable
>     private final byte[] value;
> }
>
> abstract class AbstractStringBuilder implements Appendable, CharSequence {
>     byte[] value;
>
> }
> ```
>
> **Java 9 为何要将 `String` 的底层实现由 `char[]` 改成了 `byte[]` ?**
>
> 新版的 String 内部支持两种编码方案：Latin-1 和 UTF-16。如果字符串中的所有字符都能用 Latin-1 表示，就使用 Latin-1；否则使用 UTF-16。汉字不在 Latin-1 的字符范围内。Latin-1 方案下，每个字符内容使用一个字节存储，相比原来的 `char[]` 可以节省一半的字符数据空间。
>
> JDK 官方就说了绝大部分字符串对象只包含 Latin-1 可表示的字符。
>
> ![](https://oss.javaguide.cn/github/javaguide/jdk9-string-latin1.png)
>
> 如果字符串包含 Latin-1 无法表示的字符（例如汉字），内部会使用 UTF-16，每个代码单元使用两个字节。
>
> 这是官方的介绍：<https://openjdk.java.net/jeps/254>。

### ⭐️ 字符串拼接用“+” 还是 StringBuilder?

Java 不支持用户自定义运算符重载，但语言规范为字符串连接专门定义了 `+` 和 `+=` 运算符。

```java
String str1 = "he";
String str2 = "llo";
String str3 = "world";
String str4 = str1 + str2 + str3;
```

上面的代码对应的字节码如下：

![](https://oss.javaguide.cn/github/javaguide/java/image-20220422161637929.png)

对于这里展示的 JDK 8 字节码，字符串“+”拼接被 `javac` 转换为 `StringBuilder.append()` 调用。JDK 9 起，`javac` 默认改用 `invokedynamic` 和 `StringConcatFactory`，因此不能把 `StringBuilder` 视为所有版本都必须采用的实现方式。

不过，在循环内使用“+”进行字符串的拼接的话，存在比较明显的缺陷：**编译器不会创建单个 `StringBuilder` 以复用，会导致创建过多的 `StringBuilder` 对象**。

```java
String[] arr = {"he", "llo", "world"};
String s = "";
for (int i = 0; i < arr.length; i++) {
    s += arr[i];
}
System.out.println(s);
```

`StringBuilder` 对象是在循环内部被创建的，这意味着每循环一次就会创建一个 `StringBuilder` 对象。

![](https://oss.javaguide.cn/github/javaguide/java/image-20220422161320823.png)

如果直接使用 `StringBuilder` 对象进行字符串拼接的话，就不会存在这个问题了。

```java
String[] arr = {"he", "llo", "world"};
StringBuilder s = new StringBuilder();
for (String value : arr) {
    s.append(value);
}
System.out.println(s);
```

![](https://oss.javaguide.cn/github/javaguide/java/image-20220422162327415.png)

如果你使用 IDEA 的话，IDEA 自带的代码检查机制也会提示你修改代码。

在 JDK 9 中，字符串相加“+”改为用动态方法 `makeConcatWithConstants()` 来实现，通过提前分配空间从而减少了部分临时对象的创建。然而这种优化主要针对简单的字符串拼接，如： `a+b+c`。对于循环中的大量拼接操作，仍然会逐个动态分配内存（类似于两个两个 append 的概念），并不如手动使用 StringBuilder 来进行拼接效率高。这个改进是 JDK9 的 [JEP 280](https://openjdk.org/jeps/280) 提出的，关于这部分改进的详细介绍，推荐阅读这篇文章： [还在无脑用 StringBuilder？来重温一下字符串拼接吧](https://juejin.cn/post/7182872058743750715) 以及参考 [issue#2442](https://github.com/Snailclimb/JavaGuide/issues/2442)。

### String#equals() 和 Object#equals() 有何区别？

`String` 中的 `equals` 方法是被重写过的，比较的是 String 字符串的值是否相等。`Object` 的 `equals` 方法判断两个引用是否指向同一个对象。

### ⭐️ 字符串常量池的作用了解吗？

**字符串常量池** 是 JVM 为了提升性能和减少内存消耗针对字符串（String 类）专门开辟的一块区域，主要目的是为了避免字符串的重复创建。

```java
// 1.在字符串常量池中查询字符串对象 "ab"，如果没有则创建"ab"并放入字符串常量池
// 2.将字符串对象 "ab" 的引用赋值给 aa
String aa = "ab";
// 直接返回字符串常量池中字符串对象 "ab"，赋值给引用 bb
String bb = "ab";
System.out.println(aa==bb); // true
```

更多关于字符串常量池的介绍可以看一下 [Java 内存区域详解](https://javaguide.cn/java/jvm/memory-area.html) 这篇文章。

### ⭐️ String s1 = new String("abc");这句话创建了几个字符串对象？

先说答案：会创建 1 或 2 个字符串对象。

1. 字符串常量池中不存在 "abc"：会创建 2 个 字符串对象。一个在字符串常量池中，由 `ldc` 指令触发创建。一个在堆中，由 `new String()` 创建，并使用常量池中的 "abc" 进行初始化。
2. 字符串常量池中已存在 "abc"：会创建 1 个 字符串对象。该对象在堆中，由 `new String()` 创建，并使用常量池中的 "abc" 进行初始化。

下面开始详细分析。

1、如果字符串常量池中不存在字符串对象 “abc”，那么它首先会在字符串常量池中创建字符串对象 "abc"，然后在堆内存中再创建其中一个字符串对象 "abc"。

示例代码（JDK 1.8）：

```java
String s1 = new String("abc");
```

对应的字节码：

```java
// 在堆内存中分配一个尚未初始化的 String 对象。
// #2 是常量池中的一个符号引用，指向 java/lang/String 类。
// 在类加载的解析阶段，这个符号引用会被解析成直接引用，即指向实际的 java/lang/String 类。
0 new #2 <java/lang/String>
// 复制栈顶的 String 对象引用，为后续的构造函数调用做准备。
// 此时操作数栈中有两个相同的对象引用：一个用于传递给构造函数，另一个用于保持对新对象的引用，后续将其存储到局部变量表。
3 dup
// JVM 先检查字符串常量池中是否存在 "abc"。
// 如果常量池中已存在 "abc"，则直接返回该字符串的引用；
// 如果常量池中不存在 "abc"，则 JVM 会在常量池中创建该字符串字面量并返回它的引用。
// 这个引用被压入操作数栈，用作构造函数的参数。
4 ldc #3 <abc>
// 调用构造方法，使用从常量池中加载的 "abc" 初始化堆中的 String 对象
// 新的 String 对象将包含与常量池中的 "abc" 相同的内容，但它是一个独立的对象，存储于堆中。
6 invokespecial #4 <java/lang/String.<init> : (Ljava/lang/String;)V>
// 将堆中的 String 对象引用存储到局部变量表
9 astore_1
// 返回，结束方法
10 return
```

`ldc (load constant)` 指令的确是从常量池中加载各种类型的常量，包括字符串常量、整数常量、浮点数常量，甚至类引用等。对于字符串常量，`ldc` 指令的行为如下：

1. **从常量池加载字符串**：`ldc` 首先检查字符串常量池中是否已经有内容相同的字符串对象。
2. **复用已有字符串对象**：如果字符串常量池中已经存在内容相同的字符串对象，`ldc` 会将该对象的引用加载到操作数栈上。
3. **没有则创建新对象并加入常量池**：如果字符串常量池中没有相同内容的字符串对象，JVM 会在常量池中创建一个新的字符串对象，并将其引用加载到操作数栈中。

2、如果字符串常量池中已存在字符串对象“abc”，则只会在堆中创建 1 个字符串对象“abc”。

示例代码（JDK 1.8）：

```java
// 字符串常量池中已存在字符串对象“abc”
String s1 = "abc";
// 下面这段代码只会在堆中创建 1 个字符串对象“abc”
String s2 = new String("abc");
```

对应的字节码：

```java
0 ldc #2 <abc>
2 astore_1
3 new #3 <java/lang/String>
6 dup
7 ldc #2 <abc>
9 invokespecial #4 <java/lang/String.<init> : (Ljava/lang/String;)V>
12 astore_2
13 return
```

这里就不对上面的字节码进行详细注释了，7 这个位置的 `ldc` 命令不会在堆中创建新的字符串对象“abc”，这是因为 0 这个位置已经执行了一次 `ldc` 命令，已经在堆中创建过一次字符串对象“abc”了。7 这个位置执行 `ldc` 命令会直接返回字符串常量池中字符串对象“abc”对应的引用。

### String#intern 方法有什么作用？

`String.intern()` 是一个 `native`（本地） 方法，用来处理字符串常量池中的字符串对象引用。它的工作流程可以概括为以下两种情况：

1. **常量池中已有相同内容的字符串对象**：如果字符串常量池中已经有一个与调用 `intern()` 方法的字符串内容相同的 `String` 对象，`intern()` 方法会直接返回常量池中该对象的引用。
2. **常量池中没有相同内容的字符串对象**：如果字符串常量池中还没有一个与调用 `intern()` 方法的字符串内容相同的对象，`intern()` 方法会将当前字符串对象的引用添加到字符串常量池中，并返回该引用。

总结：

- `intern()` 方法的主要作用是确保字符串引用在常量池中的唯一性。
- 当调用 `intern()` 时，如果常量池中已经存在相同内容的字符串，则返回常量池中已有对象的引用；否则，将该字符串添加到常量池并返回其引用。

示例代码（JDK 1.8） :

```java
// s1 指向字符串常量池中的 "Java" 对象
String s1 = "Java";
// s2 也指向字符串常量池中的 "Java" 对象，和 s1 是同一个对象
String s2 = s1.intern();
// 在堆中创建一个新的 "Java" 对象，s3 指向它
String s3 = new String("Java");
// s4 指向字符串常量池中的 "Java" 对象，和 s1 是同一个对象
String s4 = s3.intern();
// s1 和 s2 指向的是同一个常量池中的对象
System.out.println(s1 == s2); // true
// s3 指向堆中的对象，s4 指向常量池中的对象，所以不同
System.out.println(s3 == s4); // false
// s1 和 s4 都指向常量池中的同一个对象
System.out.println(s1 == s4); // true
```

### String 类型的变量和常量做“+”运算时发生了什么？

先来看字符串不加 `final` 关键字拼接的情况（JDK1.8）：

```java
String str1 = "str";
String str2 = "ing";
String str3 = "str" + "ing";
String str4 = str1 + str2;
String str5 = "string";
System.out.println(str3 == str4);//false
System.out.println(str3 == str5);//true
System.out.println(str4 == str5);//false
```

> **注意**：比较 String 字符串的值是否相等，可以使用 `equals()` 方法。 `String` 中的 `equals` 方法是被重写过的。 `Object` 的 `equals` 方法判断两个引用是否指向同一个对象，而 `String` 的 `equals` 方法比较的是字符串的值是否相等。如果你使用 `==` 比较两个字符串是否相等的话，IDEA 还是提示你使用 `equals()` 方法替换。

![](https://oss.javaguide.cn/java-guide-blog/image-20210817123252441.png)

**对于编译期可以确定值的字符串表达式，编译器会进行常量折叠，并把结果作为字符串常量写入 class 文件的常量池；对应的字符串对象在运行时被创建并驻留到字符串池中。**

在编译过程中，Javac 编译器（下文中统称为编译器）会进行一个叫做 **常量折叠(Constant Folding)** 的代码优化。《深入理解 Java 虚拟机》中是也有介绍到：

![](https://oss.javaguide.cn/javaguide/image-20210817142715396.png)

常量折叠会把常量表达式的值求出来作为常量嵌在最终生成的代码中，这是 Javac 编译器会对源代码做的极少量优化措施之一（代码优化几乎都在即时编译器中进行）。

对于 `String str3 = "str" + "ing";` 编译器会给你优化成 `String str3 = "string";`。

并不是所有的常量都会进行折叠，只有编译器在程序编译期就可以确定值的常量才可以：

- 基本数据类型( `byte`、`boolean`、`short`、`char`、`int`、`float`、`long`、`double`)以及字符串常量。
- `final` 修饰的基本数据类型和字符串变量
- 字符串通过 “+”拼接得到的字符串、基本数据类型之间算数运算（加减乘除）、基本数据类型的位运算（<<、\>>、\>>>）

**引用的值在程序编译期是无法确定的，编译器无法对其进行优化。**

对象引用和“+”的字符串拼接方式，实际上是通过 `StringBuilder` 调用 `append()` 方法实现的，拼接完成之后调用 `toString()` 得到一个 `String` 对象。

```java
String str4 = new StringBuilder().append(str1).append(str2).toString();
```

我们在平时写代码的时候，尽量避免多个字符串对象拼接，因为这样会重新创建对象。如果需要改变字符串的话，可以使用 `StringBuilder` 或者 `StringBuffer`。

不过，字符串使用 `final` 关键字声明之后，可以让编译器当做常量来处理。

示例代码：

```java
final String str1 = "str";
final String str2 = "ing";
// 下面两个表达式其实是等价的
String c = "str" + "ing";// 常量池中的对象
String d = str1 + str2; // 常量池中的对象
System.out.println(c == d);// true
```

被 `final` 关键字修饰之后的 `String` 会被编译器当做常量来处理，编译器在程序编译期就可以确定它的值，其效果就相当于访问常量。

如果，编译器在运行时才能知道其确切值的话，就无法对其优化。

示例代码（`str2` 在运行时才能确定其值）：

```java
final String str1 = "str";
final String str2 = getStr();
String c = "str" + "ing";// 常量池中的对象
String d = str1 + str2; // 在堆上创建的新的对象
System.out.println(c == d);// false
public static String getStr() {
      return "ing";
}
```

## 参考

- 深入解析 String#intern：<https://tech.meituan.com/2014/03/06/in-depth-understanding-string-intern.html>
- Java String 源码解读：<http://keaper.cn/2020/09/08/java-string-mian-mian-guan/>
- R 大（RednaxelaFX）关于常量折叠的回答：<https://www.zhihu.com/question/55976094/answer/147302764>

<!-- @include: @article-footer.snippet.md -->
