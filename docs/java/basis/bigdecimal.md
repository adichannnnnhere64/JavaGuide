---
title: "BigDecimal in Java: Decimal Precision, Rounding and Comparison"
description: "Understand exact decimal arithmetic using BigDecimal, including constructors, mathematical operations, rounding modes, comparisons and useful helper methods."
category: Java
tag:
  - Java Fundamentals
head:
  - - meta
    - name: keywords
      content: "BigDecimal,decimal precision,binary floating point,RoundingMode,comparison,financial arithmetic,rounding errors"
---

The *Alibaba Java Development Manual* recommends using `BigDecimal` when precision matters in decimal calculations.

Can `float` and `double` arithmetic really lose decimal precision? Yes. Consider this example:

```java
float a = 2.0f - 1.9f;
float b = 1.8f - 1.7f;
System.out.println(a);// 0.100000024
System.out.println(b);// 0.099999905
System.out.println(a == b);// false
```

**Why can float and double calculations lose precision?**

Computers typically represent floating-point numbers using binary fractions with a finite number of bits. Many decimal fractions have infinite repeating binary representations, so a value must be rounded to a representable binary number. This can introduce an approximation. Values such as `0.5` and `0.25` do have exact finite binary representations.

For example, `0.2` repeats when expanded in binary:

```java
// Convert 0.2 to binary by multiplying the fractional part by two repeatedly.
// The integer parts of the results form the binary digits, top to bottom.
0.2 * 2 = 0.4 -> 0
0.4 * 2 = 0.8 -> 0
0.8 * 2 = 1.6 -> 1
0.6 * 2 = 1.2 -> 1
0.2 * 2 = 0.4 -> 0(repeats)
...
```

For further background, see [Computer Systems Fundamentals: Floating-Point Numbers](http://kaito-kidd.com/2018/08/08/computer-system-float-point/).

## Introducing BigDecimal

`BigDecimal` represents decimal numbers exactly and supports operations with explicit precision and rounding rules. Rounding is still possible when using a limited-precision `MathContext`, dividing by a value that produces a non-terminating decimal, or converting results to `double` or `float`.

Many business applications requiring predictable decimal results, particularly financial applications, therefore use `BigDecimal`.

The *Alibaba Java Development Manual* also cautions that directly using `==` to compare calculated binary floating-point values can be misleading.

![](https://oss.javaguide.cn/javaguide/image-20211213101646884.png)

Instead of calculating with approximate binary values, construct `BigDecimal` instances from decimal strings or other suitable representations and use their decimal arithmetic operations.

```java
BigDecimal a = new BigDecimal("1.0");
BigDecimal b = new BigDecimal("0.9");
BigDecimal c = new BigDecimal("0.8");

BigDecimal x = a.subtract(b);
BigDecimal y = b.subtract(c);

System.out.println(x.compareTo(y));// 0
```

## Common BigDecimal methods

### Creating values

To avoid introducing a binary approximation, prefer `new BigDecimal(String)`. When a `double` is already available, `BigDecimal.valueOf(double)` constructs the value from the `double`'s canonical decimal string, unlike `new BigDecimal(double)`, which exposes its exact binary approximation.

The *Alibaba Java Development Manual* makes a similar recommendation:

![](https://oss.javaguide.cn/javaguide/image-20211213102222601.png)

### Addition, subtraction, multiplication and division

Use `add()`, `subtract()`, `multiply()` and `divide()` for arithmetic on `BigDecimal` values.

```java
BigDecimal a = new BigDecimal("1.0");
BigDecimal b = new BigDecimal("0.9");
System.out.println(a.add(b));// 1.9
System.out.println(a.subtract(b));// 0.1
System.out.println(a.multiply(b));// 0.90
System.out.println(a.divide(b));// Non-terminating result: throws ArithmeticException
System.out.println(a.divide(b, 2, RoundingMode.HALF_UP));// 1.11
```

Select a `divide()` overload based on whether rounding is allowed by your business requirements. The exact division overload throws `ArithmeticException` when the result cannot be represented by a finite decimal expansion. When rounding is acceptable, provide both a `scale` and a `RoundingMode`. Use `RoundingMode.UNNECESSARY` to assert that rounding must not be required; it throws if rounding would otherwise be needed.

An implementation of one `divide()` overload is illustrated below:

```java
public BigDecimal divide(BigDecimal divisor, int scale, RoundingMode roundingMode) {
    return divide(divisor, scale, roundingMode.oldMode);
}
```

Java provides several rounding modes. The simplified example below illustrates the behavior of common modes. In particular, `CEILING` rounds toward positive infinity, and `FLOOR` rounds toward negative infinity.

```java
public enum RoundingMode {
   // 2.4 -> 3 , 1.6 -> 2
   // -1.6 -> -2 , -2.4 -> -3
   UP(BigDecimal.ROUND_UP),
   // 2.4 -> 2 , 1.6 -> 1
   // -1.6 -> -1 , -2.4 -> -2
   DOWN(BigDecimal.ROUND_DOWN),
   // 2.4 -> 3 , 1.6 -> 2
   // -1.6 -> -1 , -2.4 -> -2
   CEILING(BigDecimal.ROUND_CEILING),
   // 2.5 -> 2 , 1.6 -> 1
   // -1.6 -> -2 , -2.5 -> -3
   FLOOR(BigDecimal.ROUND_FLOOR),
   // 2.4 -> 2 , 1.6 -> 2
   // -1.6 -> -2 , -2.4 -> -2
   HALF_UP(BigDecimal.ROUND_HALF_UP),
   //......
}
```

### Comparing numerical values

`a.compareTo(b)` returns `-1` when `a` is numerically less than `b`, `0` when the values are equal, and `1` when `a` is greater than `b`.

```java
BigDecimal a = new BigDecimal("1.0");
BigDecimal b = new BigDecimal("0.9");
System.out.println(a.compareTo(b));// 1
```

### Setting the number of decimal places

Use `setScale()` to select the number of fractional digits to retain and the rounding rule. Modern IDEs can show the available `RoundingMode` enum constants.

```java
BigDecimal m = new BigDecimal("1.255433");
BigDecimal n = m.setScale(3,RoundingMode.HALF_DOWN);
System.out.println(n);// 1.255
```

## BigDecimal equality and scale

The *Alibaba Java Development Manual* discusses an important distinction between the `equals()` and `compareTo()` methods:

![](https://oss.javaguide.cn/github/javaguide/java/basis/image-20220714161315993.png)

This example shows two numerically equal values for which `equals()` returns `false`:

```java
BigDecimal a = new BigDecimal("1");
BigDecimal b = new BigDecimal("1.0");
System.out.println(a.equals(b));//false
```

The `equals()` method considers both the number's unscaled value and its `scale`, while `compareTo()` compares numerical magnitude without requiring equal scales.

The value `1.0` has a scale of one, while `1` has a scale of zero. Therefore, `a.equals(b)` is `false`.

![](https://oss.javaguide.cn/github/javaguide/java/basis/image-20220714164706390.png)

By contrast, `compareTo()` returns zero for numerically equal values even when their scales differ. For other values it returns `1` or `-1` according to their order.

```java
BigDecimal a = new BigDecimal("1");
BigDecimal b = new BigDecimal("1.0");
System.out.println(a.compareTo(b));//0
```

## A BigDecimal utility class

A widely shared utility class wraps common `BigDecimal` operations in convenient static methods. Below is an adapted version of that class, with methods for arithmetic, rounding, comparisons and conversions.

Note a significant limitation: although the calculations use `BigDecimal`, **returning `double` or `float` may reintroduce approximation**. For finance or other precision-sensitive calculations, consider keeping results as `BigDecimal` or exact integer minor units rather than converting back to binary floating-point.

```java
import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * A utility class for BigDecimal calculations
 */
public class BigDecimalUtil {

    /**
     * Default scale for division
     */
    private static final int DEF_DIV_SCALE = 10;

    private BigDecimalUtil() {
    }

    /**
     * Adds using BigDecimal; conversion to double may still round.
     *
     * @param v1 first addend
     * @param v2 second addend
     * @return sum of the arguments
     */
    public static double add(double v1, double v2) {
        BigDecimal b1 = BigDecimal.valueOf(v1);
        BigDecimal b2 = BigDecimal.valueOf(v2);
        return b1.add(b2).doubleValue();
    }

    /**
     * Subtracts using BigDecimal; conversion to double may still round.
     *
     * @param v1 minuend
     * @param v2 subtrahend
     * @return difference of the arguments
     */
    public static double subtract(double v1, double v2) {
        BigDecimal b1 = BigDecimal.valueOf(v1);
        BigDecimal b2 = BigDecimal.valueOf(v2);
        return b1.subtract(b2).doubleValue();
    }

    /**
     * Multiplies using BigDecimal; conversion to double may still round.
     *
     * @param v1 first factor
     * @param v2 second factor
     * @return product of the arguments
     */
    public static double multiply(double v1, double v2) {
        BigDecimal b1 = BigDecimal.valueOf(v1);
        BigDecimal b2 = BigDecimal.valueOf(v2);
        return b1.multiply(b2).doubleValue();
    }

    /**
     * Divides, rounding non-terminating results to the
     * default scale of 10 decimal places using HALF_EVEN.
     *
     * @param v1 dividend
     * @param v2 divisor
     * @return quotient
     */
    public static double divide(double v1, double v2) {
        return divide(v1, v2, DEF_DIV_SCALE);
    }

    /**
     * Divides and rounds non-terminating results using
     * the provided scale and HALF_EVEN rounding.
     *
     * @param v1    dividend
     * @param v2    divisor
     * @param scale number of digits after the decimal point
     * @return quotient
     */
    public static double divide(double v1, double v2, int scale) {
        if (scale < 0) {
            throw new IllegalArgumentException(
                    "The scale must be a positive integer or zero");
        }
        BigDecimal b1 = BigDecimal.valueOf(v1);
        BigDecimal b2 = BigDecimal.valueOf(v2);
        return b1.divide(b2, scale, RoundingMode.HALF_EVEN).doubleValue();
    }

    /**
     * Rounds to the specified number of decimal places using HALF_EVEN.
     *
     * @param v value to round
     * @param scale number of decimal places
     * @return rounded value
     */
    public static double round(double v, int scale) {
        if (scale < 0) {
            throw new IllegalArgumentException(
                    "The scale must be a positive integer or zero");
        }
        BigDecimal b = BigDecimal.valueOf(v);
        BigDecimal one = new BigDecimal("1");
        return b.divide(one, scale, RoundingMode.HALF_EVEN).doubleValue();
    }

    /**
     * Converts to float, potentially rounding or overflowing.
     *
     * @param v value to convert
     * @return converted result
     */
    public static float convertToFloat(double v) {
        BigDecimal b = BigDecimal.valueOf(v);
        return b.floatValue();
    }

    /**
     * Converts to int without rounding; truncates fractions and may lose high bits.
     *
     * @param v value to convert
     * @return converted result
     */
    public static int convertsToInt(double v) {
        BigDecimal b = BigDecimal.valueOf(v);
        return b.intValue();
    }

    /**
     * Converts to long without rounding; truncates fractions and may lose high bits.
     *
     * @param v value to convert
     * @return converted result
     */
    public static long convertsToLong(double v) {
        BigDecimal b = BigDecimal.valueOf(v);
        return b.longValue();
    }

    /**
     * Returns the larger of two values.
     *
     * @param v1 first value to compare
     * @param v2 second value to compare
     * @return greater of the two values
     */
    public static double returnMax(double v1, double v2) {
        BigDecimal b1 = BigDecimal.valueOf(v1);
        BigDecimal b2 = BigDecimal.valueOf(v2);
        return b1.max(b2).doubleValue();
    }

    /**
     * Returns the smaller of two values.
     *
     * @param v1 first value to compare
     * @param v2 second value to compare
     * @return lesser of the two values
     */
    public static double returnMin(double v1, double v2) {
        BigDecimal b1 = BigDecimal.valueOf(v1);
        BigDecimal b2 = BigDecimal.valueOf(v2);
        return b1.min(b2).doubleValue();
    }

    /**
     * Compares two decimal values numerically.
     *
     * @param v1 first value to compare
     * @param v2 second value to compare
     * @return zero if equal, positive if first is greater, negative otherwise
     */
    public static int compareTo(double v1, double v2) {
        BigDecimal b1 = BigDecimal.valueOf(v1);
        BigDecimal b2 = BigDecimal.valueOf(v2);
        return b1.compareTo(b2);
    }

}
```

Related discussion: [Recommendation to use HALF_EVEN rounding (#2129)](https://github.com/Snailclimb/JavaGuide/issues/2129).

![RoundingMode.HALF_EVEN](https://oss.javaguide.cn/github/javaguide/java/basis/RoundingMode.HALF_EVEN.png)

## Summary

Many decimal fractions cannot be represented exactly in finite binary floating-point format. As a result, calculations involving `float` or `double` may contain rounding error.

`BigDecimal` provides decimal arithmetic built around an integer component and a decimal `scale`, making fractional decimal representations possible. It resembles `BigInteger` in using integer arithmetic internally, but introduces scale for decimals.

To maintain the required precision, choose suitable constructors, define rounding rules explicitly, and avoid converting exact decimal results back into approximate floating-point types without a good reason.

<!-- @include: @article-footer.snippet.md -->
