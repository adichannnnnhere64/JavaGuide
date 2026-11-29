---
title: "Java Collections: Common Pitfalls and Best Practices"
description: "Practical Java collections guidance: isEmpty versus size, Collectors.toMap null handling, fail-fast iteration, deduplication, arrays, and Arrays.asList."
category: Java
tag:
  - Java Collections
head:
  - - meta
    - name: keywords
      content: "Java collection best practices,isEmpty,Arrays.asList,toMap,fail-fast,HashSet,ArrayList,List.of,collection to array"
---

This guide summarizes practical advice on Java collections, inspired in part by the *Alibaba Java Development Manual*. Understanding the reasons behind the recommendations helps avoid subtle bugs and performance problems.

## Checking whether a collection is empty

The Alibaba Java Development Manual recommends using `isEmpty()` instead of `size() == 0` to determine whether a collection has elements.

> **Prefer `isEmpty()` for readability when testing whether a collection is empty.**

For common collections such as `ArrayList` and `HashMap`, both operations take O(1) time. However, this is **not universally true**: some concurrent collections cannot determine their size without traversing nodes.

For example, JDK 8's `ConcurrentLinkedQueue.isEmpty()` checks whether its `first()` method finds an item-bearing node. Removed nodes may remain temporarily linked with a `null` item as part of the queue's lock-free algorithm. This makes `isEmpty()` often efficient, but it is not a strict O(1) guarantee in all states.

```java
public boolean isEmpty() { return first() == null; }

Node<E> first() {
    restartFromHead:
    for (;;) {
        for (Node<E> h = head, p = h, q;;) {
            boolean hasItem = (p.item != null);
            if (hasItem || (q = p.next) == null) {  // A live item exists, or the tail was reached
                updateHead(h, p);  // Update head to p
                return hasItem ? p : null;
            }
            else if (p == q) continue restartFromHead;
            else p = q;  // p = p.next
        }
    }
}
```

The `ConcurrentLinkedQueue.size()` implementation, on the other hand, traverses the linked nodes, taking O(n) time. Under concurrent modifications its reported count may also be transient, so use it cautiously.

```java
public int size() {
    int count = 0;
    for (Node<E> p = first(); p != null; p = succ(p))
        if (p.item != null)
            if (++count == Integer.MAX_VALUE)
                break;
    return count;
}
```

The relationship between `size()` and `isEmpty()` has also changed across `ConcurrentHashMap` versions. JDK 7 used segmented data structures and counters, while JDK 8 removed the segmented locking design and introduced a combination of `baseCount` and `CounterCell[]` counters.

In JDK 8, both methods can consult a summed count. The following simplified source method illustrates the aggregation:

```java
final long sumCount() {
    CounterCell[] as = counterCells; CounterCell a;
    long sum = baseCount;
    if (as != null)
        for (int i = 0; i < as.length; ++i)
            if ((a = as[i]) != null)
                sum += a.value;
    return sum;
}
```

The counter cells spread updates across multiple locations to reduce contention. Under concurrent mutation, such size and emptiness observations are snapshots rather than a guarantee that the map will remain unchanged after the call.

## Converting a collection to a Map

The Alibaba Java Development Manual highlights a common `Collectors.toMap()` pitfall:

> **A null value produced by a value mapper can cause a `NullPointerException`.**

Consider a `Person` whose phone number is `null`:

```java
class Person {
    private String name;
    private String phoneNumber;
     // getters and setters
}

List<Person> bookList = new ArrayList<>();
bookList.add(new Person("jack","18163138123"));
bookList.add(new Person("martin",null));
// Throws NullPointerException
bookList.stream().collect(Collectors.toMap(Person::getName, Person::getPhoneNumber));
```

Why can the collection fail?

In the illustrated JDK implementation, the `Collectors.toMap()` accumulator calls `Map.merge()` to combine mappings. Other JDK versions may use an explicit non-null check, but the practical requirement remains: **do not expect `Collectors.toMap()` to accept null values**.

```java
public static <T, K, U, M extends Map<K, U>>
Collector<T, ?, M> toMap(Function<? super T, ? extends K> keyMapper,
                            Function<? super T, ? extends U> valueMapper,
                            BinaryOperator<U> mergeFunction,
                            Supplier<M> mapSupplier) {
    BiConsumer<M, T> accumulator
            = (map, element) -> map.merge(keyMapper.apply(element),
                                          valueMapper.apply(element), mergeFunction);
    return new CollectorImpl<>(mapSupplier, accumulator, mapMerger(mergeFunction), CH_ID);
}
```

The `Map.merge()` default method is shown below. See also this [Java 8 features introduction](https://mp.weixin.qq.com/s/ojyl7B6PiHaTWADqmUq2rw).

```java
default V merge(K key, V value,
        BiFunction<? super V, ? super V, ? extends V> remappingFunction) {
    Objects.requireNonNull(remappingFunction);
    Objects.requireNonNull(value);
    V oldValue = get(key);
    V newValue = (oldValue == null) ? value :
               remappingFunction.apply(oldValue, value);
    if(newValue == null) {
        remove(key);
    } else {
        put(key, newValue);
    }
    return newValue;
}
```

The method checks that the incoming value is non-null with `Objects.requireNonNull()`:

```java
public static <T> T requireNonNull(T obj) {
    if (obj == null)
        throw new NullPointerException();
    return obj;
}
```

**Duplicate keys are a separate issue.** The two-argument `Collectors.toMap(keyMapper, valueMapper)` overload throws `IllegalStateException` if duplicate keys are produced. Supply a merge function **when duplicates are expected** and decide explicitly how to resolve them; it is not necessary to supply a merge function in every use case.

## Iterating over collections

The Alibaba Java Development Manual warns against directly modifying many collections inside an enhanced `for` loop:

> **Avoid calling the collection's structural `add()` or `remove()` methods while traversing it with a fail-fast iterator. Use the iterator's supported `remove()` or an appropriate collection API instead.**

An enhanced `for` loop generally uses an `Iterator`. When an ordinary fail-fast iterator detects unexpected structural changes, it may throw `ConcurrentModificationException`—even if the mutation happened on the **same thread**.

Fail-fast detection is a best-effort debugging aid, not a thread-safety guarantee. See [this fail-fast explanation](https://www.cnblogs.com/54chensongxia/p/12470446.html).

**Concurrent traversal requires its own rules.** Locking only an `Iterator` object does not prevent a different thread from modifying the underlying collection. For a collection returned by `Collections.synchronizedList()` or similar wrappers, synchronize on the **wrapper collection** for the entire iteration and make sure all other accesses consistently use that wrapper.

Java 8 added `Collection.removeIf()`, which can remove matching elements through the collection's supported iteration mechanism:

```java
List<Integer> list = new ArrayList<>();
for (int i = 1; i <= 10; ++i) {
    list.add(i);
}
list.removeIf(filter -> filter % 2 == 0); /* Remove all even numbers */
System.out.println(list); /* [1, 3, 5, 7, 9] */
```

Other options include:

- An indexed `for` loop when index semantics are appropriate; adjust indexes carefully if removing elements.
- Collections designed for concurrent access, such as `CopyOnWriteArrayList` (snapshot iterators) or `ConcurrentHashMap` (weakly consistent iterators). Their iterator semantics differ.

## Removing duplicates from a collection

The Alibaba Java Development Manual recommends taking advantage of a `Set` when deduplicating values:

> **A `Set` can remove duplicates without repeatedly searching through a `List` using `contains()`.**

Compare these approaches using `HashSet` and `ArrayList`:

```java
// Deduplication using Set
public static <T> Set<T> removeDuplicateBySet(List<T> data) {

    if (CollectionUtils.isEmpty(data)) {
        return new HashSet<>();
    }
    return new HashSet<>(data);
}

// Deduplication using List
public static <T> List<T> removeDuplicateByList(List<T> data) {

    if (CollectionUtils.isEmpty(data)) {
        return new ArrayList<>();

    }
    List<T> result = new ArrayList<>(data.size());
    for (T current : data) {
        if (!result.contains(current)) {
            result.add(current);
        }
    }
    return result;
}

```

The important difference is the implementation of `contains()`.

`HashSet.contains()` delegates to `HashMap.containsKey()`, providing expected O(1) lookup with suitable hash distributions and properly implemented `equals()` and `hashCode()`.

```java
private transient HashMap<E,Object> map;
public boolean contains(Object o) {
    return map.containsKey(o);
}
```

Adding `n` values to a `HashSet` is therefore expected O(n) overall, although worst-case behavior and rehashing costs depend on collisions and implementation details.

`ArrayList.contains()` searches sequentially and takes O(n) time per lookup:

```java
public boolean contains(Object o) {
    return indexOf(o) >= 0;
}
public int indexOf(Object o) {
    if (o == null) {
        for (int i = 0; i < size; i++)
            if (elementData[i]==null)
                return i;
    } else {
        for (int i = 0; i < size; i++)
            if (o.equals(elementData[i]))
                return i;
    }
    return -1;
}

```

## Converting a collection to an array

The Alibaba Java Development Manual recommends the typed `toArray(T[] array)` overload:

> **Pass an array of the intended element type, often a zero-length array, to obtain a correctly typed result.**

The no-argument `toArray()` returns `Object[]`, whereas `toArray(T[] array)` returns an array with the appropriate runtime component type. For example:

```java
String [] s= new String[]{
    "dog", "lazy", "a", "over", "jumps", "fox", "brown", "quick", "A"
};
List<String> list = Arrays.asList(s);
Collections.reverse(list);
// The array type is specified to avoid a type mismatch
s=list.toArray(new String[0]);
```

A zero-length array such as `new String[0]` acts as a type template. Performance trade-offs between an empty array and an appropriately sized destination can depend on the JVM and workload; prefer clarity unless measurement shows a material difference. See [Arrays of the Ancients](https://shipilev.net/blog/2016/arrays-wisdom-ancients/).

## Converting an array to a collection

The Alibaba Java Development Manual warns:

> **`Arrays.asList()` returns a fixed-size, array-backed list. Its `add()`, `remove()`, and `clear()` operations cannot change the size and generally throw `UnsupportedOperationException`.**

The method is convenient for exposing an array as a `List`, but its behavior is different from an ordinary mutable `java.util.ArrayList`.

```java
String[] myArray = {"Apple", "Banana", "Orange"};
List<String> myList = Arrays.asList(myArray);
// Alternative expression with the same elements
List<String> myList = Arrays.asList("Apple","Banana", "Orange");
```

The JDK documentation describes the returned list as fixed-size, backed by the supplied array, serializable, and implementing `RandomAccess`:

```java
/**
  * Returns a fixed-size list backed by the specified array, bridging array and collection APIs.
  * Can be used with Collection.toArray(); the List is serializable and implements RandomAccess.
  */
public static <T> List<T> asList(T... a) {
    return new ArrayList<>(a);
}
```

There are several important pitfalls.

**1. A primitive array becomes a single element rather than being automatically boxed element by element.**

```java
int[] myArray = {1, 2, 3};
List myList = Arrays.asList(myArray);
System.out.println(myList.size());//1
System.out.println(myList.get(0));// The primitive array reference
System.out.println(myList.get(1));// Throws ArrayIndexOutOfBoundsException
int[] array = (int[]) myList.get(0);
System.out.println(array[0]);//1
```

When passing an `int[]` to `Arrays.asList()`, the varargs argument can be inferred as the primitive array itself. The resulting list has one element: the original array.

To obtain a list of boxed integers, use an `Integer[]` or a primitive stream with `boxed()`.

```java
Integer[] myArray = {1, 2, 3};
```

**2. Structural modifications such as `add()`, `remove()`, and `clear()` are unsupported.**

```java
List myList = Arrays.asList(1, 2, 3);
myList.add(4);// Throws UnsupportedOperationException at runtime
myList.remove(1);// Throws UnsupportedOperationException at runtime
myList.clear();// Throws UnsupportedOperationException at runtime
```

The returned implementation is `java.util.Arrays$ArrayList`, **not** `java.util.ArrayList`. It has a fixed size: calling `set(index, value)` is supported and also updates the backing array, while operations that change the list's size are unsupported.

```java
List myList = Arrays.asList(1, 2, 3);
System.out.println(myList.getClass());//class java.util.Arrays$ArrayList
```

The following source excerpt illustrates which operations `Arrays$ArrayList` overrides:

```java
  private static class ArrayList<E> extends AbstractList<E>
        implements RandomAccess, java.io.Serializable
    {
        ...

        @Override
        public E get(int index) {
          ...
        }

        @Override
        public E set(int index, E element) {
          ...
        }

        @Override
        public int indexOf(Object o) {
          ...
        }

        @Override
        public boolean contains(Object o) {
           ...
        }

        @Override
        public void forEach(Consumer<? super E> action) {
          ...
        }

        @Override
        public void replaceAll(UnaryOperator<E> operator) {
          ...
        }

        @Override
        public void sort(Comparator<? super E> c) {
          ...
        }
    }
```

The inherited `AbstractList` methods help explain why unsupported structural changes throw an exception:

```java
public E remove(int index) {
    throw new UnsupportedOperationException();
}
public boolean add(E e) {
    add(size(), e);
    return true;
}
public void add(int index, E element) {
    throw new UnsupportedOperationException();
}

public void clear() {
    removeRange(0, size());
}
protected void removeRange(int fromIndex, int toIndex) {
    ListIterator<E> it = listIterator(fromIndex);
    for (int i=0, n=toIndex-fromIndex; i<n; i++) {
        it.next();
        it.remove();
    }
}
```

**How can we convert an array to a regular mutable List?**

Different conversion approaches have different mutability guarantees. If you need a resizable list, the simplest choice is often `new ArrayList<>(Arrays.asList(array))`.

**1. Write a small helper:**

```java
//JDK1.5+
static <T> List<T> arrayToList(final T[] array) {
  final List<T> l = new ArrayList<T>(array.length);

  for (final T s : array) {
    l.add(s);
  }
  return l;
}


Integer [] myArray = { 1, 2, 3 };
System.out.println(arrayToList(myArray).getClass());//class java.util.ArrayList
```

**2. Use the ArrayList copy constructor:**

```java
List list = new ArrayList<>(Arrays.asList("a", "b", "c"))
```

**3. Use Java 8 streams:**

```java
Integer [] myArray = { 1, 2, 3 };
List myList = Arrays.stream(myArray).collect(Collectors.toList());
// Primitive streams can be boxed before collecting
int [] myArray2 = { 1, 2, 3 };
List myList = Arrays.stream(myArray2).boxed().collect(Collectors.toList());
```

**4. Use Guava:**

For immutable collections, Guava's [`ImmutableList`](https://github.com/google/guava/blob/master/guava/src/com/google/common/collect/ImmutableList.java) provides [`of()`](https://github.com/google/guava/blob/master/guava/src/com/google/common/collect/ImmutableList.java#L101) and [`copyOf()`](https://github.com/google/guava/blob/master/guava/src/com/google/common/collect/ImmutableList.java#L225). Its immutable lists reject `null` elements.

```java
List<String> il = ImmutableList.of("string", "elements");  // from varargs
List<String> il = ImmutableList.copyOf(aStringArray);      // from array
```

For mutable lists, Guava's [`Lists`](https://github.com/google/guava/blob/master/guava/src/com/google/common/collect/Lists.java) provides the [`newArrayList()`](https://github.com/google/guava/blob/master/guava/src/com/google/common/collect/Lists.java#L87) factory:

```java
List<String> l1 = Lists.newArrayList(anotherListOrCollection);    // from collection
List<String> l2 = Lists.newArrayList(aStringArray);               // from array
List<String> l3 = Lists.newArrayList("or", "string", "elements"); // from varargs
```

**5. Use Apache Commons Collections:**

```java
List<String> list = new ArrayList<String>();
CollectionUtils.addAll(list, str);
```

**6. Use Java 9's `List.of()` for an unmodifiable list:**

`List.of()` returns an unmodifiable collection: `add()`, `remove()`, and `set()` are unsupported, and `null` elements are rejected. Unlike `Arrays.asList()`, it does not expose a mutable fixed-size view backed by the source array.

```java
Integer[] array = {1, 2, 3};
List<Integer> list = List.of(array);
// list.add(4);    // Throws UnsupportedOperationException
// list.set(0, 4); // Throws UnsupportedOperationException
```

To obtain a mutable copy, construct an `ArrayList`:

```java
List<Integer> mutableList = new ArrayList<>(list);
mutableList.add(4);    // [1, 2, 3, 4]
mutableList.set(0, 5); // [5, 2, 3, 4]
```

<!-- @include: @article-footer.snippet.md -->
