---
title: "Java Reflection: Concepts, APIs and Practical Examples"
description: "Learn Java reflection through Class, Method and Field, including reflective access, use in Spring and MyBatis, dynamic proxies, advantages, risks and practical examples."
category: Java
tag:
  - Java Fundamentals
head:
  - - meta
    - name: keywords
      content: "Java reflection,reflection API,Class,Method,Field,dynamic proxies,Spring,MyBatis,runtime introspection"
---

## What is reflection?

If you have studied how frameworks work internally—or have built a framework yourself—you have probably encountered the concept of **reflection**.

Reflection is often described as a foundational capability of frameworks because it allows programs to inspect classes and invoke their methods at runtime.

Through reflection, a program can inspect fields, methods and constructors, and, when access-control rules and module boundaries permit, invoke methods or read and modify fields. Different APIs have different scopes: for example, `getMethods()` returns public methods, including inherited ones, whereas `getDeclaredMethods()` returns methods declared directly by a class, excluding inherited methods.

## Where is reflection used?

Most day-to-day application development involves business logic rather than direct calls to Java's reflection APIs.

However, reflection is one reason frameworks can provide such convenient features out of the box. Spring, Spring Boot, MyBatis and many other frameworks use reflection extensively.

**Dynamic proxies also play an important role in these frameworks, and JDK dynamic proxies use reflective invocation through the `Method` API.**

The following example shows an invocation handler used with JDK dynamic proxies:

```java
public class DebugInvocationHandler implements InvocationHandler {
    /**
     * The actual target object behind the proxy.
     */
    private final Object target;

    public DebugInvocationHandler(Object target) {
        this.target = target;
    }


    public Object invoke(Object proxy, Method method, Object[] args) throws InvocationTargetException, IllegalAccessException {
        System.out.println("before method " + method.getName());
        Object result = method.invoke(target, args);
        System.out.println("after method " + method.getName());
        return result;
    }
}

```

Java **annotations** are another important reflection use case.

How does a Spring class annotated with `@Component` become a Spring bean? How can `@Value` inject a value from a configuration file?

Frameworks can inspect classes, fields, methods and parameters at runtime, read their annotation metadata and perform the necessary processing. Reflection supplies the introspection and invocation mechanisms; the framework implements the behavior associated with the annotations.

## Advantages and disadvantages of reflection

**Advantages:** Reflection makes code more flexible and enables frameworks to discover and interact with components without knowing all implementation types at compile time.

**Disadvantages:** Reflective access adds complexity and can introduce risks if access is not controlled. Reflection can also bypass some assumptions made by compile-time generic type checking, since Java generics primarily use type erasure. Reflective operations may carry performance overhead compared with direct invocation, although the actual impact depends on workload, JVM optimizations and the framework's usage pattern.

Related reading: [Java Reflection: Why is it so slow?](https://stackoverflow.com/questions/1392351/java-reflection-why-is-it-so-slow)

## Reflection in practice

### Four ways to obtain a Class object

To inspect a class dynamically, we need its `Class` object. The `Class` API exposes information about a type, including methods and fields. Java provides several ways to obtain it:

**1. Use a class literal when the type is known at compile time:**

```java
Class alunbarClass = TargetObject.class;
```

Obtaining a class literal by itself does not trigger class initialization.

**2. Use `Class.forName()` with the fully qualified class name:**

```java
Class alunbarClass1 = Class.forName("cn.javaguide.TargetObject");
```

The one-argument form of `Class.forName()` normally initializes the named class.

**3. Use `instance.getClass()` on an existing object:**

```java
TargetObject o = new TargetObject();
Class alunbarClass2 = o.getClass();
```

**4. Use `ClassLoader.loadClass()` with the fully qualified class name:**

```java
ClassLoader.getSystemClassLoader().loadClass("cn.javaguide.TargetObject");
```

The usual `loadClass()` call loads the class without triggering initialization. In particular, it does not execute static initializers simply by loading the class.

### Basic reflection operations

1. First, define the `TargetObject` class we will inspect:

```java
package cn.javaguide;

public class TargetObject {
    private String value;

    public TargetObject() {
        value = "JavaGuide";
    }

    public void publicMethod(String s) {
        System.out.println("I love " + s);
    }

    private void privateMethod() {
        System.out.println("value is " + value);
    }
}
```

2. Use reflection to inspect and interact with its fields and methods:

```java
package cn.javaguide;

import java.lang.reflect.Field;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;

public class Main {
    public static void main(String[] args) throws ClassNotFoundException, NoSuchMethodException, IllegalAccessException, InstantiationException, InvocationTargetException, NoSuchFieldException {
        /**
         * Get the Class object for TargetObject and create an instance.
         */
        Class<?> targetClass = Class.forName("cn.javaguide.TargetObject");
        TargetObject targetObject = (TargetObject) targetClass.getDeclaredConstructor().newInstance();
        /**
         * Get all methods declared directly by TargetObject.
         */
        Method[] methods = targetClass.getDeclaredMethods();
        for (Method method : methods) {
            System.out.println(method.getName());
        }

        /**
         * Find a public method by its name and parameter type, then invoke it.
         */
        Method publicMethod = targetClass.getDeclaredMethod("publicMethod",
                String.class);

        publicMethod.invoke(targetObject, "JavaGuide");

        /**
         * Find the value field and modify it.
         */
        Field field = targetClass.getDeclaredField("value");
        // Request access to a non-public field.
        field.setAccessible(true);
        field.set(targetObject, "JavaGuide");

        /**
         * Invoke a private method.
         */
        Method privateMethod = targetClass.getDeclaredMethod("privateMethod");
        // Request access to a non-public method.
        privateMethod.setAccessible(true);
        privateMethod.invoke(targetObject);
    }
}

```

Output (the order of methods returned by `getDeclaredMethods()` is not guaranteed):

```plain
publicMethod
privateMethod
I love JavaGuide
value is JavaGuide
```

**Important:** If the example throws `ClassNotFoundException`, verify that the package and fully qualified class name match the location of your own `TargetObject` class.

See also: [Introduction to Java Reflection](https://www.cnblogs.com/chanshuyi/p/head_first_of_reflection.html).

```java
Class<?> targetClass = Class.forName("cn.javaguide.TargetObject");
```

On Java 9 and later, strong module encapsulation may also prevent `setAccessible(true)` from opening non-public members across module boundaries. Such access may throw `InaccessibleObjectException`; a reflective call is not an unrestricted bypass of module security.

<!-- @include: @article-footer.snippet.md -->
