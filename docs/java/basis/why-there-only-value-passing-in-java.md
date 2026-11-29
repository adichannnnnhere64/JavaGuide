---
title: "Why Java Is Always Pass-by-Value"
description: "Understand why Java uses pass-by-value for both primitives and object references, with examples distinguishing arguments, parameters, reassignment and object mutation."
category: Java
tag:
  - Java Fundamentals
head:
  - - meta
    - name: keywords
      content: "Java pass-by-value,pass-by-reference,method arguments,formal parameters,object references,method calls,Java parameter passing"
---

Before diving into Java's parameter-passing rules, let's clarify two pairs of concepts:

- **Arguments and parameters**
- **Pass-by-value and pass-by-reference**

## Arguments and parameters

A method can declare **parameters**, which receive the values supplied by its caller. In programming terminology:

- **Argument (actual parameter):** the value or expression supplied when calling a function or method.
- **Parameter (formal parameter):** a variable declared by a function or method to receive an argument.

```java
String hello = "Hello!";
// hello is an argument
sayHello(hello);
// str is a parameter
void sayHello(String str) {
    System.out.println(str);
}
```

## Pass-by-value and pass-by-reference

Programming languages support different ways to pass arguments to functions:

- **Pass-by-value:** the called function receives a copy of the argument's value. Changing that local parameter does not reassign the caller's variable.
- **Pass-by-reference:** a function parameter is an alias for a caller's variable. Reassigning the parameter can directly change that variable.

Some languages, such as C++, support both models. **Java always uses pass-by-value**, including when the value being passed is an object reference.

An object reference lets code access an object; that does not make Java's parameter passing pass-by-reference.

## Why is Java always pass-by-value?

Three examples illustrate the distinction.

### Example 1: Passing primitive values

Consider the following code:

```java
public static void main(String[] args) {
    int num1 = 10;
    int num2 = 20;
    swap(num1, num2);
    System.out.println("num1 = " + num1);
    System.out.println("num2 = " + num2);
}

public static void swap(int a, int b) {
    int temp = a;
    a = b;
    b = temp;
    System.out.println("a = " + a);
    System.out.println("b = " + b);
}
```

Output:

```plain
a = 20
b = 10
num1 = 10
num2 = 20
```

The values of `a` and `b` are exchanged inside `swap()`, but `num1` and `num2` do not change. The parameters contain copies of the primitive values supplied by the caller. Modifying those copies does not affect the original variables.

![](https://oss.javaguide.cn/github/javaguide/java/basis/java-value-passing-01.png)

What happens when a method receives an object reference instead?

### Example 2: Passing an array reference and modifying the array

```java
public static void main(String[] args) {
    int[] arr = { 1, 2, 3, 4, 5 };
    System.out.println(arr[0]);
    change(arr);
    System.out.println(arr[0]);
}

public static void change(int[] array) {
    // Change the first array element to zero
    array[0] = 0;
}
```

Output:

```plain
1
0
```

![](https://oss.javaguide.cn/github/javaguide/java/basis/java-value-passing-02.png)

At first glance, this might look like pass-by-reference, because the method changes data visible to the caller. But Java still passes **a copy of the reference value**.

Both `arr` and `array` initially refer to the same array object. The method modifies that shared object's first element, so the caller observes the change. The method does **not** receive a reference to the caller's variable `arr`.

To make this difference even clearer, consider what happens when a method reassigns its reference parameters.

### Example 3: Swapping object references

```java
public class Person {
    private String name;
    // Constructor, getter and setter omitted for brevity
}

public static void main(String[] args) {
    Person xiaoZhang = new Person("Zhang");
    Person xiaoLi = new Person("Li");
    swap(xiaoZhang, xiaoLi);
    System.out.println("xiaoZhang:" + xiaoZhang.getName());
    System.out.println("xiaoLi:" + xiaoLi.getName());
}

public static void swap(Person person1, Person person2) {
    Person temp = person1;
    person1 = person2;
    person2 = temp;
    System.out.println("person1:" + person1.getName());
    System.out.println("person2:" + person2.getName());
}
```

Output:

```plain
person1:Li
person2:Zhang
xiaoZhang:Zhang
xiaoLi:Li
```

The method successfully swaps its **local** reference variables, but the two variables in `main()` still refer to their original objects.

Why? `person1` and `person2` are copies of the reference values stored in `xiaoZhang` and `xiaoLi`. Reassigning those local copies cannot reassign the caller's variables.

![](https://oss.javaguide.cn/github/javaguide/java/basis/java-value-passing-03.png)

The key distinction is between **mutating an object through a copied reference** and **reassigning the caller's reference variable**. Java permits the former but not the latter through ordinary method parameters.

## What does pass-by-reference look like?

Unlike Java, C++ can bind a function parameter directly to a caller's variable using a reference type. For example:

```cpp
#include <iostream>

void incr(int& num)
{
    std::cout << "incr before: " << num << "\n";
    num++;
    std::cout << "incr after: " << num << "\n";
}

int main()
{
    int age = 10;
    std::cout << "invoke before: " << age << "\n";
    incr(age);
    std::cout << "invoke after: " << age << "\n";
}
```

Output:

```plain
invoke before: 10
incr before: 10
incr after: 11
invoke after: 11
```

Here, `incr()` directly modifies the caller's `age` variable. The parameter declaration `int& num` establishes a C++ reference. If the parameter were declared `int num`, the function would instead receive a copy of the integer.

## Why didn't Java adopt pass-by-reference parameters?

Pass-by-reference can be convenient when a function needs to modify a caller's variable. Why did Java choose a different model?

**The following are the original author's interpretations, not an official explanation from Java's designers:**

1. **Predictability and safety:** allowing a method to reassign the caller's variables can create surprising side effects. A method's implementation may not be visible to its caller, making such changes harder to anticipate.
2. **Language simplicity:** Java was designed with lessons from C and C++ in mind. Its designers favored a smaller set of language mechanisms and avoided some features that can complicate everyday development.

These are design considerations, not proof of the designers' exact motivations. Java methods can still mutate accessible objects, so pass-by-value does not eliminate side effects.

## Summary

Java passes arguments to methods and constructors **by value**:

- For a **primitive type**, the method receives a copy of the primitive value.
- For a **reference type**, the method receives a copy of the reference value. The parameter and argument can refer to the same object, but reassigning the parameter does not reassign the caller's variable.

When answering an interview question, remember: **copying an object reference is not the same as passing a variable by reference**.

## References

- *Core Java, Volume I: Fundamentals*, 10th edition, Chapter 4, Section 4.5.
- [Is Java pass-by-value or pass-by-reference? — Hollis on Zhihu](https://www.zhihu.com/question/31203609/answer/576030121)
- [Oracle Java Tutorials: Passing Information to a Method or a Constructor](https://docs.oracle.com/javase/tutorial/java/javaOO/arguments.html)
- [Interview with James Gosling, Father of Java](https://mappingthejourney.com/single-post/2017/06/29/episode-3-interview-with-james-gosling-father-of-java/)

<!-- @include: @article-footer.snippet.md -->
