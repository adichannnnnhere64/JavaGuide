---
title: "CopyOnWriteArrayList Source Code Analysis"
description: "Understand copy-on-write arrays, lock-free reads, synchronized writes, snapshot iteration, and performance trade-offs in Java CopyOnWriteArrayList."
category: Java
tag:
  - Java Collections
head:
  - - meta
    - name: keywords
      content: "CopyOnWriteArrayList,copy on write,COW,concurrent collections,snapshot iterator,thread safe List"
---

## Introduction to CopyOnWriteArrayList

Before JDK 5, developers who needed a thread-safe `List` commonly used `Vector` or `Collections.synchronizedList()`. These classes are still usable, but their locking approach can limit concurrency when many threads perform simple reads.

JDK 5 introduced `java.util.concurrent`, which includes `CopyOnWriteArrayList` as a specialized thread-safe list implementation. Other synchronized list choices still exist. For an overview of concurrent containers, see [Java concurrent collections](https://javaguide.cn/java/concurrent/java-concurrent-collections.html).

### Why is CopyOnWriteArrayList useful?

In many workloads, reading shared data is far more common than modifying it. Synchronizing every read would create unnecessary contention when readers do not modify the underlying data.

A `ReentrantReadWriteLock` allows concurrent readers while coordinating reads with writes. `CopyOnWriteArrayList` takes a different approach: reads do not acquire a lock, and writers never mutate an existing array used by readers. Only writers need to coordinate with other writers.

Its defining mechanism is **copy-on-write (COW)**.

### What does copy-on-write mean?

Copy-on-write is a strategy where multiple consumers can share a resource until a modification is necessary. When modification occurs, the writer creates a separate copy, leaving existing readers unaffected.

For `CopyOnWriteArrayList`, operations such as `add()`, `set()`, and `remove()` typically copy the backing array, modify the copy, and publish the replacement array reference. Existing readers can continue reading the old array while the writer modifies the new one.

This is particularly effective for **read-heavy, write-light** workloads. However, it comes with trade-offs:

1. **Memory overhead:** every mutation can temporarily require another backing array. Iterators referencing older arrays can delay their reclamation.
2. **Write overhead:** copying `n` references takes O(n) time, so frequent writes become costly.
3. **Snapshot iteration:** an iterator traverses the array as it existed when the iterator was created; later list updates are not reflected in that iterator.
4. **Shallow copies:** copying the array does not clone mutable objects stored in its elements. A snapshot of references is not a deep snapshot of object state.

## CopyOnWriteArrayList source code analysis

The source snippets below illustrate **JDK 8**. Internal synchronization changed in some later JDKs, but the basic copy-on-write concept remains.

The class declaration is:

```java
public class CopyOnWriteArrayList<E>
extends Object
implements List<E>, RandomAccess, Cloneable, Serializable
{
  //...
}
```

The implemented interfaces are:

- **`List`:** an ordered collection with indexed insertion, removal, retrieval, and search.
- **`RandomAccess`:** a marker indicating efficient indexed access.
- **`Cloneable`:** supports cloning; the result is a shallow copy, not a recursive copy of all elements.
- **`Serializable`:** enables built-in Java object serialization where permitted by the element types and serialization rules.

![CopyOnWriteArrayList class diagram](https://oss.javaguide.cn/github/javaguide/java/collection/copyonwritearraylist-class-diagram.png)

### Initialization

`CopyOnWriteArrayList` provides a no-argument constructor and constructors accepting either a collection or an array.

```java
// Create an empty CopyOnWriteArrayList
public CopyOnWriteArrayList() {
    setArray(new Object[0]);
}

// Construct a list in the source collection's iteration order
public CopyOnWriteArrayList(Collection<? extends E> c) {
    Object[] elements;
    if (c.getClass() == CopyOnWriteArrayList.class)
        elements = ((CopyOnWriteArrayList<?>)c).getArray();
    else {
        elements = c.toArray();
        // c.toArray might (incorrectly) not return Object[] (see 6260652)
        if (elements.getClass() != Object[].class)
            elements = Arrays.copyOf(elements, elements.length, Object[].class);
    }
    setArray(elements);
}

// Create a list from a copy of the source array
public CopyOnWriteArrayList(E[] toCopyIn) {
    setArray(Arrays.copyOf(toCopyIn, toCopyIn.length, Object[].class));
}
```

### Adding elements

The list supports several insertion methods:

- `add(E e)`: append an element.
- `add(int index, E element)`: insert an element at an index.
- `addIfAbsent(E e)`: add a value only if it is not already present, returning whether it was added.

The JDK 8 implementation of `add(E e)` shows the copy-on-write process:

```java
// Append an element
public boolean add(E e) {
    final ReentrantLock lock = this.lock;
    // Acquire writer lock
    lock.lock();
    try {
        // Get the current array
        Object[] elements = getArray();
        // Current array length
        int len = elements.length;
        // Copy elements into a new array with one additional slot
        Object[] newElements = Arrays.copyOf(elements, len + 1);
        // Store the new element at the end
        newElements[len] = e;
        // Publish the new array
        setArray(newElements);
        return true;
    } finally {
        // Release writer lock
        lock.unlock();
    }
}
```

The key observations are:

- The method acquires a `ReentrantLock`, preventing two writers from publishing conflicting arrays. The lock reference is `final`, and the `finally` clause releases the lock even when an exception occurs.
- The backing array is copied, an element is appended to the new array, and the replacement is published through `setArray()`. Existing readers are unaffected.
- Each `Arrays.copyOf()` operation takes O(n) time and additional memory. This makes the class more appropriate for workloads with many reads and few writes.
- Unlike `ArrayList`, it does not reserve extra unused capacity and does not rely on an ordinary `grow()` mechanism for increasing capacity.

> `Arrays.copyOf()` allocates a new array and copies its elements, so its complexity is O(n), where `n` is the number of elements copied. JVMs may optimize low-level array copying, but large arrays still require proportionally more work and memory.

### Reading elements

Readers use the current backing array without acquiring the writer lock. The `volatile` array reference safely publishes an entirely constructed replacement array to readers. Multiple threads can read the same array concurrently.

```java
// Backing array accessed via getArray and setArray
private transient volatile Object[] array;

public E get(int index) {
    return get(getArray(), index);
}

final Object[] getArray() {
    return array;
}

private E get(Object[] a, int index) {
    return (E) a[index];
}
```

A `get()` call might still return an element from an old array if another thread concurrently replaces the backing array.

The method works in two steps:

1. `getArray()` captures the current array reference.
2. The requested indexed element is retrieved from that array.

For instance:

1. Thread A captures the old array.
2. Thread B calls `add()`, `set()`, or `remove()`, then publishes a replacement.
3. Thread A still returns the element from the array it captured earlier.

This provides safe reads without requiring a read lock, though individual calls are not guaranteed to observe updates that occur concurrently.

### Getting the list size

```java
public int size() {
    return getArray().length;
}
```

The published array always has exactly as many entries as the list has elements. Unlike `ArrayList`, no spare capacity is maintained. Therefore, `CopyOnWriteArrayList` does not need a separate `size` field: `size()` can return the backing array's length.

### Removing elements

Common removal methods include:

1. `remove(int index)`: remove the element at an index and shift later elements left.
2. `remove(Object o)`: remove the first matching element and return false if none is found.
3. `removeAll(Collection<?> c)`: remove all elements present in another collection.
4. `clear()`: remove all elements.

The JDK 8 `remove(int index)` implementation illustrates how references are copied into a new array:

```java
public E remove(int index) {
    // Obtain the reentrant writer lock
    final ReentrantLock lock = this.lock;
    // Acquire writer lock
    lock.lock();
    try {
         // Capture the current array
        Object[] elements = getArray();
        // Get array length
        int len = elements.length;
        // Save the element being removed
        E oldValue = get(elements, index);
        int numMoved = len - index - 1;
        // Determine whether it is the final element
        if (numMoved == 0)
             // If removing the last element, copy the preceding elements
            setArray(Arrays.copyOf(elements, len - 1));
        else {
            // Copy elements before and after the removed index
            // The new array is one element shorter
            Object[] newElements = new Object[len - 1];
            System.arraycopy(elements, 0, newElements, 0, index);
            System.arraycopy(elements, index + 1, newElements, index,
                             numMoved);
            // Publish the replacement array
            setArray(newElements);
        }
        return oldValue;
    } finally {
         // Release writer lock
        lock.unlock();
    }
}
```

### Checking whether an element is present

Two useful methods are:

- `contains(Object o)`: check for a matching element.
- `containsAll(Collection<?> c)`: check whether the list contains every element in the supplied collection.

```java
// Check whether an element is present
public boolean contains(Object o) {
    // Capture the current array
    Object[] elements = getArray();
    // A nonnegative index means the element exists
    return indexOf(o, elements, 0, elements.length) >= 0;
}

// Check if all specified elements are present
public boolean containsAll(Collection<?> c) {
    // Capture the current array
    Object[] elements = getArray();
    // Get array length
    int len = elements.length;
    // Iterate over the collection
    for (Object e : c) {
        // Return false if any element is missing
        if (indexOf(e, elements, 0, len) < 0)
            return false;
    }
    // All elements were found, or the collection was empty
    return true;
}
```

## Testing common CopyOnWriteArrayList methods

Here is an example covering common operations:

```java
// Create a CopyOnWriteArrayList
CopyOnWriteArrayList<String> list = new CopyOnWriteArrayList<>();

// Add list elements
list.add("Java");
list.add("Python");
list.add("C++");
System.out.println("Initial list: " + list);

// Retrieve by index
System.out.println("Second element: " + list.get(1));

// Remove a specified element
boolean result = list.remove("C++");
System.out.println("Removal result: " + result);
System.out.println("List after removal: " + list);

// Update an indexed element
list.set(1, "Golang");
System.out.println("List after update: " + list);

// Insert at a position
list.add(0, "PHP");
System.out.println("List after insertion: " + list);

// Get list size
System.out.println("List size: " + list.size());

// Remove matching elements
result = list.removeAll(List.of("Java", "Golang"));
System.out.println("Bulk removal result: " + result);
System.out.println("List after bulk removal: " + list);

// Clear the list
list.clear();
System.out.println("List after clearing: " + list);
```

Output:

```plain
Initial list: [Java, Python, C++]
Second element: Python
Removal result: true
List after removal: [Java, Python]
List after update: [Java, Golang]
List after insertion: [PHP, Java, Golang]
List size: 3
Bulk removal result: true
List after bulk removal: [PHP]
List after clearing: []
```

<!-- @include: @article-footer.snippet.md -->
