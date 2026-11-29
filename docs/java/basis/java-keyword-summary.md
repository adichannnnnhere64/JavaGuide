---
title: "Java Keywords: final, static, this and super"
description: "An in-depth overview of common Java keywords, including final, static, this, and super, with examples of static fields, initialization blocks, nested classes, and imports."
category: Java
tag:
  - Java Fundamentals
head:
  - - meta
    - name: keywords
      content: "Java keywords,final,static,this,super,static variables,static methods,static initialization,static nested classes"
---

# Java Keywords: final, static, this, and super

## The final keyword

The keyword **`final`** restricts modification, overriding, or inheritance depending on what it modifies. It can be applied to classes, methods, and variables:

1. **Final classes cannot be extended.** Their instance methods cannot be overridden in subclasses because the class itself cannot be subclassed.

2. **Final methods cannot be overridden.** A subclass may inherit and call such methods, but cannot supply an override.

3. **Final variables can be assigned only once.** For primitive variables, their values cannot change after initialization. For reference variables, the reference cannot be reassigned, although the referenced object may still be mutable. Only `final` variables that meet the Java Language Specification's *constant variable* requirements are compile-time constants.

There are two common reasons to mark a method `final`:

1. **Preserving behavior:** prevent subclasses from changing the method's semantics through overriding.
2. **Potential optimization:** older Java implementations sometimes used finality to facilitate inlining. Modern JIT compilers can inline many non-final methods, however, and using `final` is not generally necessary for that optimization.

## The static keyword

The keyword **`static`** has four commonly discussed uses:

1. **Static fields and methods:** They belong to a class, not to any particular instance. All instances of the class share its static fields. Prefer accessing these members through the class name, for example `ClassName.fieldName` and `ClassName.methodName()`. Physical storage depends on the JVM implementation. In HotSpot on JDK 8 and later, class metadata is stored in Metaspace (native memory), while class static field values are stored in the Java heap.
2. **Static initialization blocks:** Blocks declared with `static { ... }` run as part of class initialization, typically before creating the first instance. They execute once per class initialization (for a given class loader), not once per object.
3. **Static nested classes:** A `static` nested class does not implicitly reference an instance of its enclosing class. As a result, it can be instantiated without first creating an enclosing instance and cannot directly access enclosing-instance fields or methods.
4. **Static imports:** Introduced in Java 5, `import static` allows unqualified use of selected static fields and methods imported from another type.

## The this keyword

The keyword `this` refers to the current object instance. For example:

```java
class Manager {
    Employees[] employees;
    void manageEmployees() {
        int totalEmp = this.employees.length;
        System.out.println("Total employees: " + totalEmp);
        this.report();
    }
    void report() { }
}
```

Here, `this` is used twice:

- `this.employees.length` accesses the `employees` field of the current `Manager` instance.
- `this.report()` invokes a method on the current `Manager` instance.

In this example, `this` is optional because the unqualified field and method names refer to the same members. Explicitly using `this` can still improve readability or distinguish fields from local variables.

## The super keyword

The keyword `super` refers to members of a superclass that are accessible from a subclass. For example:

```java
public class Super {
    protected int number;
    protected void showNumber() {
        System.out.println("number = " + number);
    }
}
public class Sub extends Super {
    void bar() {
        super.number = 10;
        super.showNumber();
    }
}
```

The `Sub` class uses `super.number` to access the inherited `number` field and `super.showNumber()` to invoke the superclass implementation.

**Important points about `this` and `super`:**

- In the traditional constructor invocation rules, `super(...)` calls a superclass constructor and `this(...)` delegates to another constructor of the same class. Older Java releases required these explicit constructor invocations to appear first; newer Java language levels permit certain statements before a constructor invocation, subject to strict restrictions. Check the language level used by your project.
- Neither `this` nor the instance-member form of `super` can be used in a static method.

**Why?**

Static members belong to the class and run without a current object, so `this` has no meaning in a static context. Moreover, `super` is not an independent object reference pointing to a separate parent object: it is a restricted language construct for accessing inherited behavior or invoking superclass constructors.

## References

- <https://www.codejava.net/java-core/the-java-language/java-keywords>
- <https://blog.csdn.net/u013393958/article/details/79881037>

# Understanding static in detail

## The four main uses of static

1. Static fields and methods.
2. Static initialization blocks.
3. Static nested classes.
4. Static imports (introduced in Java 5).

### Static fields and methods (common)

Static members belong to a class, not to a specific object, and its instances share static fields. Prefer calling static members with the class name. The actual storage location of static variables is a JVM implementation detail.

The **method area**, like the Java heap, is a runtime data area shared across threads. The JVM specification uses the method area for per-class structures, such as runtime constant pools, field and method information, and the code for methods and constructors. Each JVM implementation decides how those structures are stored.

HotSpot in JDK 7 and earlier primarily implemented the method area using the permanent generation (PermGen), although PermGen and the method area were not synonymous. HotSpot removed PermGen in JDK 8: class metadata moved to Metaspace, which uses native memory, while data such as string constants and class static fields resides on the Java heap.

Typical calls are:

- `ClassName.staticField`
- `ClassName.staticMethod()`

A field or method declared `private` can be accessed only from code that has the appropriate private access under Java's access-control rules, rather than freely from unrelated classes.

Consider this class:

```java
public class StaticBean {
    String name;
    // Static field shared by all instances
    static int age;
    public StaticBean(String name) {
        this.name = name;
    }
    // Static method
    static void sayHello() {
        System.out.println("Hello i am java");
    }
    @Override
    public String toString() {
        return "StaticBean{"+
                "name=" + name + ",age=" + age +
                "}";
    }
}
```

```java
public class StaticDemo {
    public static void main(String[] args) {
        StaticBean staticBean = new StaticBean("1");
        StaticBean staticBean2 = new StaticBean("2");
        StaticBean staticBean3 = new StaticBean("3");
        StaticBean staticBean4 = new StaticBean("4");
        StaticBean.age = 33;
        System.out.println(staticBean + " " + staticBean2 + " " + staticBean3 + " " + staticBean4);
        // StaticBean{name=1,age=33} StaticBean{name=2,age=33} StaticBean{name=3,age=33} StaticBean{name=4,age=33}
        StaticBean.sayHello();// Hello i am java
    }
}
```

Each of the four `StaticBean` objects has its own `name`, but they all observe the same static `age`.

### Static initialization blocks

Static blocks are declared within a class and outside its methods. Static initialization occurs before instance initialization when the class is actively used for the first time. Regardless of the number of instances, a given class's static initialization runs only once for each class initialization.

The syntax is:

```plain
static {
    statements;
}
```

A class can contain multiple static blocks. During class initialization, the JVM executes them in their textual order, interleaved with static field initializers as defined by the language. **Loading a class** can happen before **initializing it**.

![](https://oss.javaguide.cn/github/javaguide/88531075.jpg)

A static initializer can assign a static field declared later, but Java restricts forward references to such fields in certain contexts.

### Static nested classes

The key distinction between a non-static inner class and a static nested class is the relationship to the enclosing instance. A non-static inner class typically carries an implicit reference to its enclosing object; a static nested class does not.

This means:

1. A static nested class does not require an enclosing object to be created.
2. It cannot directly access non-static members of an enclosing object.

**Example: a singleton with a static nested holder class**

```java
public class Singleton {
    // Prevent callers from creating objects using the constructor
    private Singleton() {
    }
    // Accessible only from the enclosing Singleton class
    private static class SingletonHolder {
        private static final Singleton INSTANCE = new Singleton();
    }
    public static Singleton getUniqueInstance() {
        return SingletonHolder.INSTANCE;
    }
}
```

On the first active use of `SingletonHolder.INSTANCE` via `getUniqueInstance()`, the holder class is initialized and its `INSTANCE` is created. The JVM may load `SingletonHolder` earlier, but that alone does not initialize the class. Class initialization is synchronized by the JVM.

This *initialization-on-demand holder idiom* provides both lazy initialization and thread-safe publication.

### Static imports

The syntax begins with `import static`.

A static import makes static members of another class available without qualifying every use with the class name:

```java
// Import all static members of Math so max() can be called directly.
// To import one member instead, use import static java.lang.Math.max;
import static java.lang.Math.*;
public class Demo {
  public static void main(String[] args) {
    int max = max(1,2);
    System.out.println(max);
  }
}
```

## Additional considerations

### Static methods versus instance methods

A static method belongs to a class, while an instance method operates in the context of an object of that class. If behavior does not require an instance, a static method may be appropriate; if it needs instance state or polymorphic overriding, use an instance method.

There is no general guarantee that making a method static reduces memory consumption or improves performance. Prefer the design that correctly expresses the behavior.

Example:

```java
class Foo {
    int i;
    public Foo(int i) {
       this.i = i;
    }
    public static String method1() {
       return "An example string that doesn't depend on i (an instance variable)";
    }
    public int method2() {
       return this.i + 1;  // Depends on i
    }
}
```

You can call a static method using `Foo.method1()`. You cannot call the instance method `method2()` in the same way. Instead, create an instance:

```java
Foo bar = new Foo(1);
bar.method2();
```

To summarize:

- Static methods are best called as `ClassName.methodName()`. Java also permits invocation through an object expression, although that form is generally discouraged. Instance methods require an object.
- A static method cannot directly access the enclosing class's instance fields or instance methods without an object reference. Instance methods can access both instance and static members according to access rules.

### Static initialization blocks versus instance initialization blocks

**Similarities:** A class can define multiple blocks of each kind. Within their respective initialization sequences, both static and instance initialization blocks run in source order alongside the corresponding field initializers.

**Differences:** Static initialization runs once when the class is initialized, which is not necessarily the first time an instance is created. An instance initialization block runs during the initialization of each newly created instance, alongside instance field initializers. The normal initialization sequence invokes the superclass constructor before performing the subclass's instance initialization, which precedes the remainder of its constructor body. When one constructor delegates to another constructor of the same class through `this(...)`, instance initialization is performed only once along that chain. A block written inside a normal method is simply a local code block.

> **Correction (see [issue #677](https://github.com/Snailclimb/JavaGuide/issues/677)):** A static block may run when an object is first instantiated, but class initialization can also be triggered before any instance is created—for example by `Class.forName("ClassDemo")` using the default initializing overload.
>
> Static blocks are useful for setup that must occur when the class is initialized. Static methods, by contrast, execute when they are explicitly invoked.

Example:

```java
public class Test {
    public Test() {
        System.out.print("Constructor--");
    }
    // Instance initialization block
    {
        System.out.print("Instance block--");
    }
    // Static initialization block
    static {
        System.out.print("Static block--");
    }
    private static void test() {
        System.out.print("Static method--");
        {
            System.out.print("Local block in static method--");
        }
    }
    public static void main(String[] args) {
        Test test = new Test();
        Test.test();
    }
}
```

The output is:

```plain
Static block--Instance block--Constructor--Static method--Local block in static method--
```

When only `Test.test();` is executed (without creating an instance), the output is:

```plain
Static block--Static method--Local block in static method--
```

When only `new Test();` is executed, the output is:

```plain
Static block--Instance block--Constructor--
```

An instance initialization block is useful for shared initialization logic across constructors. A constructor can then perform additional instance-specific setup. Regardless of which constructor is invoked, the instance initialization sequence follows the language's constructor-chaining rules.

### References

- <https://blog.csdn.net/chen13579867831/article/details/78995480>
- <https://www.cnblogs.com/chenssy/p/3388487.html>
- <https://www.cnblogs.com/Qian123/p/5713440.html>

<!-- @include: @article-footer.snippet.md -->
