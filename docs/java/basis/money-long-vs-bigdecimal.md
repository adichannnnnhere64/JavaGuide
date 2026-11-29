---
title: "Should Java Monetary Amounts Use long or BigDecimal?"
description: "Learn when to store money as integer minor units using long and when to calculate with BigDecimal, including rounding, overflow, conversions, and database column design."
category: Java
tag:
  - Java Fundamentals
  - Monetary Calculations
head:
  - - meta
    - name: keywords
      content: "Java money types,long for money,integer cents,BigDecimal monetary calculations,precision,rounding,DECIMAL,BIGINT"
---

In a discussion about the best type for monetary fields, I encountered several seemingly contradictory recommendations: some developers insist on storing cents as `Long`; others recommend `BigDecimal` for interest and exchange rates; still others suggest sending amounts as strings through an API.

These recommendations address **different concerns**:

- Storing cents in `long` is about **representation and persistence**.
- Using `BigDecimal` for interest or exchange rates is about **calculation**.
- Sending strings through an API is typically about **serialization and transport**.

You can store amounts as integer minor currency units when their precision is fixed. When calculations require fractional intermediate values or explicit rounding rules, use `BigDecimal`. Both approaches can coexist within one application.

In this article, the "Long approach" means storing amounts as an integer number of minor currency units. Java arithmetic generally uses the primitive `long`; use the wrapper `Long` when a nullable value is required.

| Consideration | `long` | `BigDecimal` |
| --- | --- | --- |
| Representation | Integer in a fixed minor unit | Decimal value with a `scale` |
| Typical use | Final order totals, balances, and settled payments | Discounts, taxes, interest, and exchange-rate calculations |
| Main risks | Unit confusion, silent overflow, limited flexibility in scale | Constructor choice, rounding policy, and differences in `scale` |
| Database type | `BIGINT` | `DECIMAL(p, s)` |

## Why shouldn't monetary amounts use double?

`double` and `float` use binary floating-point representation. Many decimal fractions cannot be represented exactly using a finite number of binary digits, so the closest representable value is used instead.

```java
double a = 1.0;
double b = 0.9;

System.out.println(a - b);
// 0.09999999999999998

System.out.println(0.1 + 0.1 + 0.1);
// 0.30000000000000004
```

This behavior is not peculiar to Java; it affects languages using IEEE 754 binary floating-point arithmetic. Financial calculations generally require defined decimal precision and rounding, which approximate binary values cannot always provide.

Constructing a `BigDecimal` directly from a `double` exposes the exact decimal value of that binary approximation:

```java
System.out.println(new BigDecimal(0.1));
// 0.1000000000000000055511151231257827021181583404541015625
```

Converting a value that already contains an approximation to `BigDecimal` does not recover the originally intended decimal number. Prefer decimal strings or appropriately represented source values.

## When is long appropriate for money?

Suppose your application always represents Chinese yuan to the nearest *fen* (one-hundredth of a yuan). An amount of `19.99` yuan can be stored as `1999` fen. Integer additions and subtractions avoid fractional representation errors.

```java
long priceCents = 1_999L;
long shippingCents = 500L;
long totalCents = Math.addExact(priceCents, shippingCents);
```

A `long` is suitable for already-rounded order amounts, account balances, and payment amounts. A corresponding database column can use `BIGINT`.

Include the unit in the column name:

```sql
CREATE TABLE orders (
    id           BIGINT PRIMARY KEY,
    amount_cents BIGINT NOT NULL
);
```

An ambiguous value such as `amount = 100` does not tell readers whether it means 100 yuan or 100 fen. `amount_cents = 100` makes the chosen unit much clearer.

**What should you watch out for when using long?**

Storing every amount in cents fixes the scale at two decimal places. Exchange rates, interest, taxes, and usage-based billing may require four, six, or more decimal places in intermediate results. Don't force those computations into a two-decimal-unit representation.

Prevent integer overflow as well. Ordinary `+` and `*` can silently wrap on overflow; monetary code can use `Math.addExact()`, `Math.subtractExact()`, and `Math.multiplyExact()` instead:

```java
long subtotalCents = Math.multiplyExact(unitPriceCents, quantity);
long balanceCents = Math.subtractExact(currentBalanceCents, paymentCents);
```

Check intermediate multiplications too. Even if the final amount would fit into `Long.MAX_VALUE`, an intermediate calculation such as *unit price × quantity × multiplier* may overflow.

Never assume every currency has two decimal places. In multi-currency systems, an amount must be associated with a currency, and the number of minor-unit digits must come from the currency or explicit business rules—not from an isolated `long`.

## When is BigDecimal appropriate for money?

Discounts, taxes, interest, and currency conversion frequently produce intermediate values smaller than the currency's minimum settlement unit.

`BigDecimal` uses an arbitrary-precision integer and a `scale` to represent decimal values. This allows intermediate results to retain the necessary precision until a business-defined rounding point.

```java
BigDecimal price = new BigDecimal("19.99");
BigDecimal discountRate = new BigDecimal("0.95");

BigDecimal discountedPrice = price.multiply(discountRate);
// 18.9905
```

Construct decimal constants from strings. If an API supplies a decimal string, parse it directly into `BigDecimal`. If a database column is `DECIMAL`, map it to `BigDecimal` without an intermediate conversion to `double`.

**What if divide() produces a non-terminating decimal expansion?**

Specify both a scale and rounding mode.

This example keeps two decimal places and uses `HALF_UP` rounding. Calling `a.divide(b)` without a rounding policy would throw an `ArithmeticException` for `10 / 3`.

```java
BigDecimal a = new BigDecimal("10");
BigDecimal b = new BigDecimal("3");

System.out.println(a.divide(b, 2, RoundingMode.HALF_UP)); // 3.33
```

`BigDecimal` is also **immutable**. Every calculation returns a new object. Without using the result of `add()`, the original `amount` remains `10.00`.

```java
BigDecimal amount = new BigDecimal("10.00");

amount.add(new BigDecimal("2.00"));
System.out.println(amount); // Still 10.00

amount = amount.add(new BigDecimal("2.00"));
System.out.println(amount); // 12.00
```

For numerical comparisons, prefer `compareTo()`. The `equals()` method also considers `scale`, so `1.0` and `1.00` are not considered equal by `equals()`:

```java
BigDecimal a = new BigDecimal("1.0");
BigDecimal b = new BigDecimal("1.00");

System.out.println(a.equals(b));         // false
System.out.println(a.compareTo(b) == 0); // true
```

This distinction affects `HashMap` and `HashSet` keys. If `BigDecimal` values are used as keys, define a consistent `scale` or normalization strategy; otherwise, `1.0` and `1.00` can become distinct keys.

## Can long and BigDecimal be used together?

Absolutely. Consider an item costing `19.99` yuan, a quantity of three, and a discount rate of `0.95`. Calculate using `BigDecimal`, then convert the final amount to a `long` holding cents.

```java
BigDecimal unitPrice = new BigDecimal("19.99");
BigDecimal discountRate = new BigDecimal("0.95");
long quantity = 3L;

BigDecimal payable = unitPrice
        .multiply(BigDecimal.valueOf(quantity))
        .multiply(discountRate)
        .setScale(2, RoundingMode.HALF_UP);

long payableCents = payable
        .movePointRight(2)
        .longValueExact();
```

The resulting `payable` is `56.97`. Calling `movePointRight(2)` gives `5697`, and `longValueExact()` converts it into a `long`. The exact conversion throws an `ArithmeticException` if the value still has a nonzero fractional part or is outside the `long` range.

Don't use `longValue()` indiscriminately, because it truncates the fractional portion:

```java
long amount = new BigDecimal("19.99").longValue();
System.out.println(amount); // 19
```

If an amount must contain no more than two decimal places, `RoundingMode.UNNECESSARY` can enforce that rule:

```java
public static long toCentsExact(BigDecimal amount) {
    return amount
            .setScale(2, RoundingMode.UNNECESSARY)
            .movePointRight(2)
            .longValueExact();
}

public static BigDecimal fromCents(long cents) {
    return BigDecimal.valueOf(cents, 2);
}
```

The value `19.9` can be expressed as `19.90`, but `19.999` causes an exception instead of being silently truncated or rounded.

If a payment API accepts cents, send `5697`. If it expects a string in yuan, send `payable.toPlainString()`. Keep conversions at the API boundary, rather than repeatedly changing types and units throughout business logic.

## Should the database use BIGINT or DECIMAL?

A Java `long` storing minor units commonly maps to `BIGINT`; a `BigDecimal` amount commonly maps to `DECIMAL(p, s)`.

```sql
CREATE TABLE settlement_detail (
    id               BIGINT PRIMARY KEY,
    payable_cents    BIGINT        NOT NULL,
    exchange_rate    DECIMAL(18, 8) NOT NULL,
    settlement_amount DECIMAL(18, 2) NOT NULL
);
```

MySQL classifies integer and `DECIMAL` columns as exact-value types. In `DECIMAL(18, 2)`, `18` specifies the total precision and `2` the number of fractional digits. Choose precision and scale from the maximum values and calculation requirements of your business, rather than applying the same definition to every monetary column.

Don't rely on MySQL to round values implicitly when inserting into a `DECIMAL` column. Round or validate them explicitly in Java with `setScale()` first, so the persisted amount matches the result calculated by the application.

Whether a monetary column should have `DEFAULT 0` also depends on domain semantics. A missing value is not always the same as zero. A default chosen without considering the business meaning can conceal missing input. `NOT NULL` is often desirable, while a default value should be justified by the domain rules.

## Summary

Use `long` for amounts that have already been rounded to a fixed minor currency unit. Use `BigDecimal` for calculations involving fractional discounts, taxes, interest, or exchange rates, with an explicit scale and `RoundingMode`.

Both can coexist: retain intermediate precision in `BigDecimal`, round the final amount according to business rules, shift to the correct number of minor units, and use `longValueExact()` for conversion. Name fields with their units, guard integer arithmetic against overflow, and centralize type and unit conversions in API or database adapters.
