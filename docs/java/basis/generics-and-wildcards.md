---
title: "Java Generics and Wildcards: Type Erasure, Bounds and PECS"
description: "Learn Java generics, type erasure, bridge methods, bounded wildcards, and Producer Extends Consumer Super through practical examples."
category: Java
tag:
  - Java Fundamentals
head:
  - - meta
    - name: keywords
      content: "Java generics,wildcards,type erasure,bridge methods,PECS,generic methods,upper bounded wildcards,lower bounded wildcards"
---

## Generics

### What are generics, and what are they used for?

**Java generics** were introduced in JDK 5. Type parameters improve readability, reuse, and compile-time type safety. **Unless otherwise stated, the discussion below uses Java 8 behavior.**

The compiler can check type arguments and prevent incompatible objects from being passed to a generic API. For example, `ArrayList<Person> persons = new ArrayList<Person>()` declares a list that accepts `Person` objects. Trying to add an unrelated type causes a compile-time error. Since JDK 7, the diamond operator lets us write `new ArrayList<>()` and infer the type argument.

```java
ArrayList<E> extends AbstractList<E>
```

A raw `List` returns elements as `Object`, often requiring manual casts. With generics, the compiler tracks the element type and supplies any necessary casts.

### What are the main uses of generics?

There are three common forms: **generic classes**, **generic interfaces**, and **generic methods**.

**1. Generic classes**

```java
// T can be any valid identifier; T, E, K and V are common type parameter names
// Choose a concrete type argument when creating an instance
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

To create a generic class instance:

```java
Generic<Integer> genericInteger = new Generic<Integer>(123456);
// Since JDK 7, you can use new Generic<>(123456)
```

**2. Generic interfaces**

```java
public interface Generator<T> {
    public T method();
}
```

An implementation can retain the type parameter without choosing a concrete type:

```java
class GeneratorImpl<T> implements Generator<T>{
    @Override
    public T method() {
        return null;
    }
}
```

Or an implementation can specify a concrete type argument:

```java
class GeneratorImpl implements Generator<String> {
    @Override
    public String method() {
        return "hello";
    }
}
```

**3. Generic methods**

```java
   public static < E > void printArray( E[] inputArray )
   {
         for ( E element : inputArray ){
            System.out.printf( "%s ", element );
         }
         System.out.println();
    }
```

Usage:

```java
// Create arrays of Integer and String values
Integer[] intArray = { 1, 2, 3 };
String[] stringArray = { "Hello", "World" };
printArray( intArray  );
printArray( stringArray  );
```

### Where are generics used in real projects?

- A reusable API response wrapper such as `CommonResult<T>` uses `T` to describe different response payload types.
- An Excel helper such as `ExcelUtil<T>` supports exporting various record types without duplicating its logic.
- Collection utilities such as `Collections.sort()` and `Collections.binarySearch()` use generic types to express relationships between inputs and outputs.

### What is type erasure, and why does Java use it?

**Java generics are implemented mainly through type erasure.** Concrete type arguments are not ordinarily reified at runtime, although generic declarations can be retained in class-file metadata such as `Signature` and inspected with reflection.

During compilation, an unbounded type variable `T` is erased to `Object`, while `T extends SomeType` is erased to its leftmost bound.

Erasure preserves compatibility with binaries and APIs written before generics were introduced. The compiler inserts casts and synthetic bridge methods when required to maintain type safety and polymorphic behavior.

Consider the following illustrative code:

```java
List<Integer> list = new ArrayList<>();

list.add(12);
// 1. Adding this directly causes a compile-time error
list.add("a");
Class<? extends List> clazz = list.getClass();
Method add = clazz.getDeclaredMethod("add", Object.class);
// 2. Reflection can bypass ordinary compile-time checks
add.invoke(list, "kl");

System.out.println(list)
```

As another example, type erasure prevents the following two methods from being overloaded solely by their generic type arguments:

```java
public void print(List<String> list)  { }
public void print(List<Integer> list) { }
```

![Type erasure and overloaded methods](https://oss.javaguide.cn/github/javaguide/java/basis/generics-runtime-erasure.png)

Both `List<String>` and `List<Integer>` erase to `List`, so the two methods have the same erased parameter signature.

**If generic types are erased, why not just use Object?**

This question gets at the practical value of generics:

- Generics let the compiler **check types before execution**.
- Using `Object` everywhere requires explicit casts and increases the risk of runtime type errors.
- Generic bounds such as `T extends Comparable<T>` let APIs express useful constraints.

### What are bridge methods?

A **bridge method** is a compiler-generated method that preserves polymorphism when generic method signatures are erased.

```java
class Node<T> {
    public T data;
    public Node(T data) { this.data = data; }
    public void setData(T data) {
        System.out.println("Node.setData");
        this.data = data;
    }
}

class MyNode extends Node<Integer> {
    public MyNode(Integer data) { super(data); }

  	// Conceptual bridge generated by the compiler: setData(Object) delegates to setData(Integer)
   	public void setData(Object data) {
        setData((Integer) data);
    }

    public void setData(Integer data) {
        System.out.println("MyNode.setData");
        super.setData(data);
    }
}
```

⚠️ **Important:** Bridge methods are generated by the compiler, not written by developers. The preceding example includes a conceptual `setData(Object)` bridge inside the source snippet to illustrate its behavior. **Do not manually write that bridge alongside `setData(Integer)`: it creates a name-clash compilation error.**

### What restrictions do generics have, and why?

Many constraints arise because generic type arguments are not available as concrete runtime types.

- You can declare variables of type `T`, but cannot directly instantiate `new T()`.
- Type arguments cannot be primitive types such as `int`; use wrapper classes such as `Integer`.
- You cannot create `new T[10]` because the runtime needs an actual array component type.
- You cannot create arrays of non-reifiable parameterized types such as `new List<String>[10]`.
- `instanceof T` is not permitted, and `getClass()` cannot distinguish type arguments such as `List<String>` and `List<Integer>` after erasure.
- A class cannot implement the same generic interface under two incompatible type arguments.
- Static members cannot use a type variable declared by their enclosing generic class, although a static generic method can declare its own type variables.

### Will these examples compile? Why?

```java
public final class Algorithm {
    public static <T> T max(T x, T y) {
        return x > y ? x : y;
    }
}
```

**No.** `T` is erased to `Object` here, and the `>` operator cannot be applied to arbitrary object references. Use an appropriate bounded type and a comparison method such as `Comparable.compareTo()`.

```java
public class Singleton<T> {

    public static T getInstance() {
        if (instance == null)
            instance = new Singleton<T>();

        return instance;
    }

    private static T instance = null;
}
```

**No.** The class's static fields and methods cannot refer to its own type parameter `T`. A static method could declare a separate method type parameter—such as `public static <T> T getInstance()`—but that alone does not make this singleton design valid.

## Wildcards

### What are wildcards, and what are they used for?

Generic types are generally invariant: even if `Circle` extends `Shape`, `List<Circle>` is not a subtype of `List<Shape>`. Wildcards introduce controlled flexibility in the type arguments that a method or variable may accept.

For example:

```java
// Unknown subtype of Person
<? extends Person>
// Unknown supertype of Manager
<? super Manager>
```

### How does wildcard ? differ from a type variable T?

- A named type variable such as `T` can express relationships between declarations, parameters, and results; a wildcard `?` represents an unknown type argument.
- Type variables are declared in generic classes and methods. Wildcards commonly appear at use sites, such as `List<?>` or `List<? extends Number>`.
- Type variables erase to their bounds or `Object`. The compiler can *capture* wildcards as fresh unknown types for checking, which explains why you cannot insert non-null values into a `List<?>` without additional information. Generic helper methods can sometimes work with a captured wildcard.

### What is an unbounded wildcard?

An unbounded wildcard, as in `List<?>`, allows any parameterized element type. It helps implement operations that do not depend on the particular element type.

```java
void testMethod(Person<?> p) {
  // A generic helper handles the captured type
}
```

**Are `List<?>` and raw `List` the same?** No.

- `List<?> list` describes a list with **some unknown, specific element type**. The compiler prevents you from adding arbitrary values other than `null`, because the actual type might not permit them.
- Raw `List list` discards generic checks. It is not the same as `List<Object>`; adding elements may produce unchecked warnings and cause failures later.

```java
List<?> list = new ArrayList<>();
list.add("sss");// Compile-time error
List list2 = new ArrayList<>();
list2.add("sss");// Unchecked warning
```

### What are upper- and lower-bounded wildcards?

Bounds restrict the type arguments that a wildcard can represent, making API behavior safer and more expressive.

An **upper-bounded wildcard**, `? extends Type`, accepts `Type` or an unknown subtype.

For example:

```java
// Unknown subtype of Person
<? extends Person>
```

A named type parameter can also have one or more upper bounds, such as:

```java
<T extends T1 & T2>
<T extends XXX>
```

A **lower-bounded wildcard**, `? super Type`, accepts `Type` or an unknown supertype.

For example:

```java
// Unknown supertype of Employee
List<? super Employee>
```

**What is the difference between `? extends X` and `? super X`?**

They allow different sets of type arguments and different safe operations. With `List<? extends X>`, you can read elements as `X`, but generally cannot insert non-null values. With `List<? super X>`, you can insert `X` or any subtype, but values read through that reference are guaranteed only to be `Object`.

**The PECS rule — Producer Extends, Consumer Super:** use `extends` when reading values from a producer and `super` when writing values to a consumer.

For instance, `List<? extends Number>` can produce `Number` values but cannot accept arbitrary `Number` instances. Conversely, `List<? super Integer>` can accept `Integer` values, but reads are typed as `Object`. The signature `Collections.copy(List<? super T> dest, List<? extends T> src)` demonstrates PECS: copy from `src` into `dest`.

**How does `T extends X` differ from `? extends X`?**

`T extends X` introduces a named type parameter bounded above by `X`. `? extends X` is a wildcard type argument in a parameterized type such as `List<? extends X>`.

**How does `Class<?>` differ from raw `Class`?**

`Class` is generic. Raw `Class` discards generic type information and may produce warnings. `Class<?>` indicates that the represented type is unknown without opting out of generic type checking.

### Will the following code compile? Why?

```java
class Shape { /* ... */ }
class Circle extends Shape { /* ... */ }
class Rectangle extends Shape { /* ... */ }

class Node<T> { /* ... */ }

Node<Circle> nc = new Node<>();
Node<Shape>  ns = nc;
```

**No.** `Node<Circle>` is not a subtype of `Node<Shape>`, despite `Circle` being a subtype of `Shape`. Generic type arguments are invariant by default.

```java
class Shape { /* ... */ }
class Circle extends Shape { /* ... */ }
class Rectangle extends Shape { /* ... */ }

class Node<T> { /* ... */ }
class ChildNode<T> extends Node<T>{

}
ChildNode<Circle> nc = new ChildNode<>();
Node<Circle>  ns = nc;
```

**Yes.** `ChildNode<Circle>` extends `Node<Circle>`, so the assignment follows ordinary class inheritance.

```java
public static void print(List<? extends Number> list) {
    for (Number n : list)
        System.out.print(n + " ");
    System.out.println();
}
```

**Yes**, if this method is declared in an appropriate class. You can read `Number` values through a `List<? extends Number>`, but cannot safely call `add()` with an arbitrary `Number`.

## References

- [Oracle Java Tutorials: Generics](https://docs.oracle.com/javase/tutorial/java/generics/index.html)
- [An introduction to Java generics (Chinese)](https://www.cnblogs.com/XiiX/p/14719568.html)
