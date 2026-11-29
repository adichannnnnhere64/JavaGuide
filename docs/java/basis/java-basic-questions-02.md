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

**Thread safety**

`String` is immutable, so its state cannot be changed by another thread after construction. Both `StringBuilder` and `StringBuffer` inherit methods such as `append()`, `insert()`, and `indexOf()` from `AbstractStringBuilder`. However, their synchronization approaches differ:

- **`StringBuffer`:** many of its operations are synchronized, which provides method-level thread safety at some performance cost. A sequence of separate method calls is not automatically atomic.
- **`StringBuilder`:** its methods are not synchronized and it is generally more efficient in single-threaded use, but the same builder should not be mutated concurrently without external synchronization.

<img src="https://oss.javaguide.cn/github/javaguide/java/basis/stringbuffer-methods.png" style="zoom:50%;" />

**Performance**

`StringBuffer` has synchronization overhead, while `StringBuilder` avoids that overhead. Actual differences depend on workload, JDK version, and JVM optimizations, including lock elimination. There is no universal percentage difference.

**Which one should you use?**

- Small amounts of text that do not need mutation: `String`.
- Repeated text assembly in a single-threaded context: `StringBuilder`.
- Shared mutable text buffers where individual method-level synchronization is necessary: `StringBuffer`. For multi-step operations, consider stronger coordination instead.

### ⭐️ Why is String immutable?

Java's `String` class has historically used a private final array to store its contents. ~~The array's final modifier alone makes the String immutable.~~

```java
public final class String implements java.io.Serializable, Comparable<String>, CharSequence {
    private final char value[];
  //...
}
```

> 🐛 **Correction:** `final` prevents a reference field from being reassigned, but it does not stop the referenced array's elements from being changed. Therefore, a final array reference alone cannot guarantee immutability.
>
> `String` is immutable in ordinary Java code because its internal storage is not exposed for mutation, its APIs preserve the string's contents, and the class is `final` so a subclass cannot undermine these guarantees.
>
> Related discussion: [Why is String immutable?](https://www.zhihu.com/question/20618891/answer/114125846).
>
> **Java 9 update ([issue #675](https://github.com/Snailclimb/JavaGuide/issues/675)):** Java 9 introduced compact strings. The implementation uses `byte[]` storage instead of the earlier `char[]` representation. The following excerpt is illustrative, not a complete JDK class definition:
>
> ```java
> public final class String implements java.io.Serializable, Comparable<String>, CharSequence {
>     @Stable
>     private final byte[] value;
> }
>
> abstract class AbstractStringBuilder implements Appendable, CharSequence {
>     byte[] value;
> }
> ```
>
> **Why did Java 9 replace the internal char[] with byte[]?**
>
> The string implementation can store characters using a Latin-1 representation when all of them fit in the Latin-1 range, or use a UTF-16 representation otherwise. Compact Latin-1 strings need one byte per character rather than two bytes per UTF-16 code unit.
>
> The JDK team expected many real-world strings to be representable using Latin-1.
>
> ![](https://oss.javaguide.cn/github/javaguide/jdk9-string-latin1.png)
>
> Strings containing characters not representable in Latin-1 use the UTF-16 representation; each UTF-16 code unit requires two bytes.
>
> Read the official proposal: <https://openjdk.java.net/jeps/254>.

### ⭐️ Should you concatenate strings with + or StringBuilder?

Java does not offer user-defined operator overloading, but the Java language explicitly supports `+` and `+=` for strings.

```java
String str1 = "he";
String str2 = "llo";
String str3 = "world";
String str4 = str1 + str2 + str3;
```

The following bytecode corresponds to the previous Java 8 example:

![](https://oss.javaguide.cn/github/javaguide/java/image-20220422161637929.png)

In Java 8, `javac` usually compiled string concatenation with `+` to operations using `StringBuilder.append()`. Beginning with Java 9, `javac` ordinarily uses `invokedynamic` and `StringConcatFactory`, so it is incorrect to claim all Java versions must use `StringBuilder`.

**Repeated concatenation inside a loop** is a different question. In some loops, repeatedly constructing strings using `+` can create needless temporary objects when a reusable builder would be more efficient.

```java
String[] arr = {"he", "llo", "world"};
String s = "";
for (int i = 0; i < arr.length; i++) {
    s += arr[i];
}
System.out.println(s);
```

The previous example creates a builder during repeated loop iterations, which may result in many short-lived objects.

![](https://oss.javaguide.cn/github/javaguide/java/image-20220422161320823.png)

Using a `StringBuilder` created **outside** the loop can avoid repeated intermediate string construction in many common cases.

```java
String[] arr = {"he", "llo", "world"};
StringBuilder s = new StringBuilder();
for (String value : arr) {
    s.append(value);
}
System.out.println(s);
```

![](https://oss.javaguide.cn/github/javaguide/java/image-20220422162327415.png)

IntelliJ IDEA can detect some inefficient concatenation patterns and suggest an alternative.

Java 9's `invokedynamic`-based string concatenation improves the implementation of many ordinary expressions, such as `a + b + c`. It does not imply that repeated concatenation in a loop always becomes equivalent to manually reusing a builder. Benchmark representative workloads before choosing an implementation solely for speed.

This change is described in [JEP 280](https://openjdk.org/jeps/280). Related reading: [Revisiting StringBuilder and String Concatenation](https://juejin.cn/post/7182872058743750715) and [issue #2442](https://github.com/Snailclimb/JavaGuide/issues/2442).

### How does String.equals() differ from Object.equals()?

`Object.equals()` uses reference identity by default. `String` overrides it to compare the character content of two strings.

### ⭐️ What is the string pool for?

The **string pool** allows the JVM to reuse interned String objects with identical contents. It can reduce duplicate allocations and help avoid some memory overhead.

```java
// 1. Look up "ab" in the string pool; create and intern it if missing
// 2. Assign the interned "ab" reference to aa
String aa = "ab";
// Reuse the interned "ab" reference for bb
String bb = "ab";
System.out.println(aa==bb); // true
```

For more information, read the [JVM memory areas guide](https://javaguide.cn/java/jvm/memory-area.html).

### ⭐️ How many String objects does new String("abc") create?

The usual interview answer is **one or two String objects**, depending on whether the literal `"abc"` has already been interned.

1. If there is no interned `"abc"` yet, the JVM can first create the interned literal and then allocate the distinct object created by `new String()`: two objects.
2. If `"abc"` is already interned, only the new object is needed.

The exact observation depends on when the class, constant pool, and literal are resolved, so this is an explanatory model rather than a precise object-allocation count for every JVM optimization.

First, consider an example where the pooled literal has not previously been used (JDK 8):

```java
String s1 = new String("abc");
```

Corresponding bytecode:

```java
// Allocate a new, uninitialized String instance on the heap.
// #2 is a constant-pool symbolic reference to java/lang/String.
// Class resolution links the symbolic reference to the actual class.
0 new #2 <java/lang/String>
// Duplicate the top reference to keep it available after construction.
// Two identical references are now on the operand stack.
3 dup
// The JVM resolves the interned "abc" literal.
// If "abc" is already interned, its reference is reused.
// Otherwise, an interned String for "abc" becomes available.
// Push the literal's reference onto the operand stack as a constructor argument.
4 ldc #3 <abc>
// Invoke the constructor, initializing the new String from the literal.
// The new heap String has the same content but a distinct identity.
6 invokespecial #4 <java/lang/String.<init> : (Ljava/lang/String;)V>
// Store the new heap object's reference in a local variable.
9 astore_1
// Return from the method.
10 return
```

The `ldc` instruction loads constants from a class's runtime constant pool, including string literals, numeric constants, and class literals.

When `ldc` refers to a string:

1. The JVM resolves the literal to its interned String object.
2. If an appropriate pooled String already exists, its reference is reused.
3. Otherwise, the JVM arranges for the corresponding interned String to exist and places its reference on the operand stack.

Now consider a case where the literal `"abc"` is already in the pool. The next expression needs only the distinct object allocated by `new String("abc")`.

Example (JDK 8):

```java
// An interned String for "abc" already exists.
String s1 = "abc";
// This example allocates one additional String object for "abc".
String s2 = new String("abc");
```

Corresponding bytecode:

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

In this second bytecode example, a later `ldc` for `"abc"` can reuse the String object resolved by an earlier `ldc` instruction. It does not have to create another pooled object with the same contents.

### What does String.intern() do?

`String.intern()` is a native method on `String` that obtains a canonical pooled reference for the string's contents:

1. **An equal string is already interned:** `intern()` returns the existing pooled reference.
2. **No equal string is interned:** `intern()` arranges for an equivalent string to be recorded in the pool and returns its canonical reference.

The precise implementation and object-reuse behavior depend on the JDK. For JDK 7 and later HotSpot, an existing string object can often become the canonical pooled object.

**Summary:** `intern()` guarantees canonical references for equal string contents within the relevant JVM string pool. It does not make otherwise mutable types immutable.

Example (JDK 8):

```java
// s1 references the pooled "Java" String
String s1 = "Java";
// s2 references the same pooled "Java" String
String s2 = s1.intern();
// Create a distinct heap String for s3
String s3 = new String("Java");
// s4 references the same pooled String as s1
String s4 = s3.intern();
// s1 and s2 refer to the same pooled object
System.out.println(s1 == s2); // true
// s3 refers to a new heap object; s4 refers to the pooled object
System.out.println(s3 == s4); // false
// s1 and s4 refer to the same pooled object
System.out.println(s1 == s4); // true
```

### What happens when String variables and constants are concatenated with +?

First, consider concatenation involving non-`final` variables in Java 8:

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

> **Reminder:** use `equals()` to compare String values, not `==`. `String.equals()` compares character contents; `Object.equals()` tests reference identity. IntelliJ IDEA may also recommend `equals()` when comparing String values.

![](https://oss.javaguide.cn/java-guide-blog/image-20210817123252441.png)

**When the compiler can determine an expression's String value at compile time, it can fold the expression into a constant.** The resulting constant is recorded in the class file and resolved to an interned String at runtime.

The `javac` compiler performs an optimization known as **constant folding**, also described in *Understanding the Java Virtual Machine*:

![](https://oss.javaguide.cn/javaguide/image-20210817142715396.png)

For example, `String str3 = "str" + "ing";` can be compiled as though it were `String str3 = "string";`.

Not every expression can be folded. The expression must be a **compile-time constant expression** under Java's language rules. Relevant examples include:

- Literal primitive values and string literals.
- Some `final` primitive and String variables initialized with constant expressions.
- Arithmetic and bitwise expressions over constants, and string concatenation of constant expressions.

Expressions whose values depend on runtime object references or mutable variables are not compile-time constants. Runtime string concatenation is implemented using version-dependent mechanisms such as `StringBuilder` in Java 8 and `invokedynamic` / `StringConcatFactory` in newer JDKs.

```java
String str4 = new StringBuilder().append(str1).append(str2).toString();
```

When concatenating many values in a loop, avoid repeatedly creating intermediate strings when a reusable `StringBuilder` would be clearer and more efficient.

A `final` String variable initialized with a **compile-time constant expression** can itself be a constant variable and participate in compile-time folding.

Example:

```java
final String str1 = "str";
final String str2 = "ing";
// The following two expressions are equivalent
String c = "str" + "ing";// An interned string, if a constant expression
String d = str1 + str2; // An interned string, if a constant expression
System.out.println(c == d);// true
```

If a `final String` is initialized from a compile-time constant expression, the compiler knows its value and may fold subsequent constant expressions.

But `final` does **not** automatically imply a compile-time constant. If the initializer can only be evaluated at runtime, it cannot be folded in the same way.

Example (where `str2` is determined at runtime):

```java
final String str1 = "str";
final String str2 = getStr();
String c = "str" + "ing";// An interned string, if a constant expression
String d = str1 + str2; // A runtime-computed String object
System.out.println(c == d);// false
public static String getStr() {
      return "ing";
}
```

## References

- [Understanding String.intern() in depth (Chinese)](https://tech.meituan.com/2014/03/06/in-depth-understanding-string-intern.html)
- [Reading the Java String source (Chinese)](http://keaper.cn/2020/09/08/java-string-mian-mian-guan/)
- [RednaxelaFX on constant folding (Chinese)](https://www.zhihu.com/question/55976094/answer/147302764)

<!-- @include: @article-footer.snippet.md -->
