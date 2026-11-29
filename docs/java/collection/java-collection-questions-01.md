---
title: "Java Collections Interview Questions Part 1: List, Set, Queue, and Core APIs"
description: "Java collections interview preparation covering List, Set, Queue, Map, ArrayList, LinkedList, HashMap, iteration, and common implementation trade-offs."
category: Java
tag:
  - Java Collections
head:
  - - meta
    - name: keywords
      content: "Java Collections,Collection,List,Set,Queue,ArrayList,LinkedList,HashMap,collection framework,Java interviews"
---

<!-- markdownlint-disable MD024 -->

## Collections overview

### Java Collections Framework overview

Two core interfaces underpin most Java collection classes:

- **`Collection`:** holds a group of individual elements and has major subinterfaces `List`, `Set`, and `Queue`.
- **`Map`:** maintains key-value associations and does not extend `Collection`.

The diagram summarizes common types:

![Java Collections Framework overview](https://oss.javaguide.cn/github/javaguide/java/collection/java-collection-hierarchy.png)

*Note:* This is not an exhaustive class diagram. Helper interfaces and abstract classes such as `AbstractList` and `NavigableSet` are omitted.

### ⭐️ How are List, Set, Queue, and Map different?

- **`List`:** an ordered sequence that permits duplicate values and indexed access.
- **`Set`:** a collection of unique elements; its iteration order depends on the implementation.
- **`Queue`:** orders elements by a defined retrieval policy, often FIFO or priority-based, and may contain duplicates.
- **`Map`:** each distinct key maps to at most one value. Equal values can appear under different keys. `HashMap` has no guaranteed iteration order, while `LinkedHashMap` can preserve insertion/access order and `TreeMap` orders keys.

### Underlying data structures used by collections

First, implementations of `Collection`:

#### List

- **`ArrayList`:** dynamically sized `Object[]` array. See [ArrayList internals](./arraylist-source-code.md).
- **`Vector`:** dynamically sized array with synchronized operations.
- **`LinkedList`:** doubly linked nodes. Earlier JDK implementations used a circular form; JDK 7 changed this. See [LinkedList internals](./linkedlist-source-code.md).

#### Set

- **`HashSet`:** backed by `HashMap`; no guaranteed iteration order.
- **`LinkedHashSet`:** built on linked hash-map bookkeeping to preserve insertion order.
- **`TreeSet`:** a sorted set implemented using a red-black tree.

#### Queue

- **`PriorityQueue`:** resizable array-based binary heap. See [PriorityQueue internals](./priorityqueue-source-code.md).
- **`DelayQueue`:** blocking delayed-element queue backed by `PriorityQueue`. See [DelayQueue internals](./delayqueue-source-code.md).
- **`ArrayDeque`:** resizable, array-backed double-ended queue.

Now common `Map` implementations:

#### Map

- **`HashMap`:** in JDK 7 and earlier, buckets use linked chains for collisions. From JDK 8, collision-heavy buckets can use red-black trees when the bucket reaches a threshold (typically 8) and the table has at least 64 buckets; smaller tables generally resize first. See [HashMap internals](./hashmap-source-code.md) and [hash-table interview questions](../../cs-basics/data-structure/hash-table.md).
- **`LinkedHashMap`:** extends `HashMap` and adds a doubly linked list to preserve insertion or access order. See [LinkedHashMap internals](./linkedhashmap-source-code.md) and [LRU cache interview questions](../../cs-basics/data-structure/lru-cache.md).
- **`Hashtable`:** older synchronized hash table based on arrays and collision chains.
- **`TreeMap`:** sorted map based on a red-black tree.

### How do you choose a collection?

Choose based on semantics and usage:

- For key-value access, use a `Map`: `HashMap` for ordinary lookup, `TreeMap` for ordered keys, or `ConcurrentHashMap` for concurrent access.
- For unique values, use a `Set`: `HashSet`, `LinkedHashSet`, or `TreeSet` depending on ordering needs.
- For ordered duplicate values, start with `ArrayList` and consider other `List` implementations when their specific trade-offs are warranted.
- For FIFO, deque, priority, or blocking semantics, use an appropriate `Queue` implementation.

### Why use collections?

Java arrays have a fixed length and store primitives or references. Collections add dynamic sizing, type-safe generic APIs, iterators, built-in algorithms, and specialized contracts such as uniqueness and ordering. They make many forms of data management simpler, while arrays remain useful for fixed-size and low-level tasks.

## List

### ⭐️ How does ArrayList differ from an array?

`ArrayList` uses a dynamic array internally and provides conveniences beyond a fixed-length Java array:

- It can grow dynamically and can shrink excess capacity through `trimToSize()`; an array's length is fixed.
- It uses generics for reference-type safety, while arrays have a different runtime component-type model.
- `ArrayList` stores references; primitives need wrapper classes. Arrays can store primitives directly.
- `ArrayList` provides `add()`, `remove()`, and other operations; an array requires manually shifting elements when simulating insertion or removal.
- You can construct an empty `ArrayList` without specifying its capacity, whereas an array creation requires a length or initializer elements.

For comparison, an **array**:

```java
 // Initialize a String array
 String[] stringArr = new String[]{"hello", "world", "!"};
 // Replace an array element
 stringArr[0] = "goodbye";
 System.out.println(Arrays.toString(stringArr));// [goodbye, world, !]
 // Array removal requires shifting later elements
 for (int i = 0; i < stringArr.length - 1; i++) {
     stringArr[i] = stringArr[i + 1];
 }
 stringArr[stringArr.length - 1] = null;
 System.out.println(Arrays.toString(stringArr));// [world, !, null]
```

**`ArrayList`:**

```java
// Create an ArrayList of String
 ArrayList<String> stringList = new ArrayList<>(Arrays.asList("hello", "world", "!"));
// Add elements to ArrayList
 stringList.add("goodbye");
 System.out.println(stringList);// [hello, world, !, goodbye]
 // Replace an ArrayList element
 stringList.set(0, "hi");
 System.out.println(stringList);// [hi, world, !, goodbye]
 // Remove an ArrayList element
 stringList.remove(0);
 System.out.println(stringList); // [world, !, goodbye]
```

### ArrayList versus Vector (historical context)

- **`ArrayList`:** the usual resizable-array implementation; operations are not synchronized by default.
- **`Vector`:** an older array-backed `List` that synchronizes many method calls.

### Vector versus Stack (historical context)

- Both classes have many synchronized methods.
- `Stack` extends `Vector`, adding a last-in, first-out (LIFO) API.

For modern Java, prefer an `ArrayDeque` for ordinary stack operations or a suitable concurrent collection if needed. Synchronizing single methods does not automatically make sequences of operations atomic.

### Can ArrayList contain null?

Yes. An `ArrayList` can contain `null`, but its use should be intentional; forgetting to handle it can lead to `NullPointerException`.

Example:

```java
ArrayList<String> listOfStrings = new ArrayList<>();
listOfStrings.add(null);
listOfStrings.add("java");
System.out.println(listOfStrings);
```

Output:

```plain
[null, java]
```

### ⭐️ What are ArrayList insertion and removal complexities?

**Insertion:**

- **Front:** O(n) to shift existing values right.
- **End:** amortized O(1). A particular append that triggers backing-array expansion may take O(n).
- **Arbitrary index:** O(n) to shift elements after the insertion point.

**Removal:**

- **Front:** O(n) to shift later elements left.
- **End:** O(1).
- **Arbitrary index:** O(n) to shift remaining elements into the gap.

For example:

```java
// Backing array capacity is 10 with 7 elements
+---+---+---+---+---+---+---+---+---+---+
| 1 | 2 | 3 | 4 | 5 | 6 | 7 |   |   |   |
+---+---+---+---+---+---+---+---+---+---+
  0   1   2   3   4   5   6   7   8   9
// Insert 8 at index 1, shifting later elements right
+---+---+---+---+---+---+---+---+---+---+
| 1 | 8 | 2 | 3 | 4 | 5 | 6 | 7 |   |   |
+---+---+---+---+---+---+---+---+---+---+
  0   1   2   3   4   5   6   7   8   9
// Remove index 1, shifting later elements left
+---+---+---+---+---+---+---+---+---+---+
| 1 | 2 | 3 | 4 | 5 | 6 | 7 |   |   |   |
+---+---+---+---+---+---+---+---+---+---+
  0   1   2   3   4   5   6   7   8   9
```

### ⭐️ What are LinkedList insertion and removal complexities?

- **Head:** O(1) by updating node links.
- **Tail:** O(1) using the stored tail reference.
- **Arbitrary index:** O(n) to locate the node, then O(1) to change links. Starting from the nearer end reduces the average number of nodes traversed.

Removing an indexed node requires finding it first. See [LinkedList source analysis](https://javaguide.cn/java/collection/linkedlist-source-code.html).

![LinkedList unlink operation](https://oss.javaguide.cn/github/javaguide/java/collection/linkedlist-unlink.jpg)

### Why doesn't LinkedList implement RandomAccess?

`RandomAccess` is a marker indicating that indexed access is normally efficient. A `LinkedList` must traverse its nodes to reach an index, making indexed access O(n).

### ⭐️ ArrayList versus LinkedList

- **Thread safety:** neither is synchronized by default.
- **Structure:** `ArrayList` uses an `Object[]` array; `LinkedList` uses doubly linked nodes.
- **Insertion/removal:** `ArrayList` appends in amortized O(1) but needs shifts for middle operations. `LinkedList` inserts/removes at both ends in O(1) but generally must traverse to indexed positions.
- **Random access:** `ArrayList.get(i)` is O(1); `LinkedList.get(i)` is O(n).
- **Memory:** `ArrayList` may reserve unused capacity; `LinkedList` allocates separate nodes with predecessor/successor references.

In most application code, `ArrayList` is a good default and often performs better due to cache locality. Josh Bloch, associated with the collections framework design, has also expressed little use for `LinkedList` in ordinary development.

![](https://oss.javaguide.cn/github/javaguide/redisimage-20220412110853807.png)

Do not assume a linked list is always ideal when elements are frequently inserted or removed. If an operation must search for an arbitrary index first, it still takes O(n) time.

#### Additional context: doubly linked lists and circular doubly linked lists

**Doubly linked list:** each node has `prev` and `next` references to adjacent nodes.

![Doubly linked list](https://oss.javaguide.cn/github/javaguide/cs-basics/data-structure/bidirectional-linkedlist.png)

**Circular doubly linked list:** the tail's `next` points to the head and the head's `prev` points to the tail.

![Circular doubly linked list](https://oss.javaguide.cn/github/javaguide/cs-basics/data-structure/bidirectional-circular-linkedlist.png)

#### Additional context: the RandomAccess marker

```java
public interface RandomAccess {
}
```

The source shows that `RandomAccess` does not declare methods. It is a **marker interface** that signals a list is efficient for indexed reads.

One example is `Collections.binarySearch()`: depending on the list implementation and its size, the algorithm may choose an indexed search or an iterator-based search.

```java
    public static <T>
    int binarySearch(List<? extends Comparable<? super T>> list, T key) {
        if (list instanceof RandomAccess || list.size()<BINARYSEARCH_THRESHOLD)
            return Collections.indexedBinarySearch(list, key);
        else
            return Collections.iteratorBinarySearch(list, key);
    }
```

`ArrayList` implements `RandomAccess` because a backing array provides O(1) indexed access. `LinkedList` cannot efficiently retrieve arbitrary indexes because it must traverse nodes. The interface itself does not **make** an implementation fast; it describes a performance characteristic.

### ⭐️ How does ArrayList grow its capacity?

See the [ArrayList capacity-growth analysis](https://javaguide.cn/java/collection/arraylist-source-code.html#arraylist-%E6%89%A9%E5%AE%B9%E6%9C%BA%E5%88%B6%E5%88%86%E6%9E%90).

When its array fills, `ArrayList` allocates a larger one and copies references. Appending is amortized O(1) even though some individual appends require O(n) work.

### ⭐️ What are fail-fast and fail-safe collection iterators?

**Fail-fast** behavior means a collection's iterator tries to detect unexpected structural modifications and throw `ConcurrentModificationException` before continuing with potentially invalid traversal state.

For collections such as `ArrayList` and `HashMap`, iterators typically maintain an expected modification count (`expectedModCount`) and compare it to the collection's actual `modCount`.

This can detect changes made on the **same thread** as well as by another thread. However, fail-fast checks are **best-effort diagnostics**, not a concurrency or thread-safety guarantee.

A broader systems-engineering definition of fail-fast is that software reports unexpected conditions promptly so errors can be diagnosed.

**ArrayList fail-fast example:**

```java
     // Use an unsynchronized ArrayList with fail-fast iteration
      List<Integer> list = new ArrayList<>();
      CountDownLatch latch = new CountDownLatch(2);

      for (int i = 0; i < 5; i++) {
          list.add(i);
      }
      System.out.println("Initial list: " + list);

      Thread t1 = new Thread(() -> {
          try {
              for (Integer i : list) {
                  System.out.println("Iterator Thread (t1) sees: " + i);
                  Thread.sleep(100);
              }
          } catch (ConcurrentModificationException e) {
              System.err.println("!!! Iterator Thread (t1) caught ConcurrentModificationException as expected.");
          } catch (InterruptedException e) {
              e.printStackTrace();
          } finally {
              latch.countDown();
          }
      });

      Thread t2 = new Thread(() -> {
          try {
              Thread.sleep(50);
              System.out.println("-> Modifier Thread (t2) is removing element 1...");
              list.remove(Integer.valueOf(1));
              System.out.println("-> Modifier Thread (t2) finished removal.");
          } catch (InterruptedException e) {
              e.printStackTrace();
          } finally {
              latch.countDown();
          }
      });

      t1.start();
      t2.start();
      latch.await();

      System.out.println("Final list state: " + list);
```

Output:

```
Initial list: [0, 1, 2, 3, 4]
Iterator Thread (t1) sees: 0
-> Modifier Thread (t2) is removing element 1...
-> Modifier Thread (t2) finished removal.
!!! Iterator Thread (t1) caught ConcurrentModificationException as expected.
Final list state: [0, 2, 3, 4]
```

In this example, thread t2 structurally modifies the list while thread t1 traverses it. A subsequent iterator operation in t1 can throw `ConcurrentModificationException` because `expectedModCount` no longer matches `modCount`.

Do not rely on that exception appearing in all races. Unsynchronized concurrent access is already unsafe regardless of fail-fast checking.

The following JDK source excerpt illustrates the modification-count check inside the iterator:

```java
 public E next() {
 			// Check for concurrent structural modification
            checkForComodification();
            //......
            // Return the next element
            return (E) elementData[lastRet = i];
        }

final void checkForComodification() {
		// A modification-count mismatch triggers ConcurrentModificationException
            if (modCount != expectedModCount)
                throw new ConcurrentModificationException();
        }

```

The expression **fail-safe iterator** is common in interviews, but it is not an official consistency category in the Java Collections Framework.

`CopyOnWriteArrayList`, for example, uses **snapshot iterators**. Writers create and publish a replacement backing array; an iterator continues traversing the array captured at construction time without noticing later list changes.

![](https://oss.javaguide.cn/github/javaguide/java/collection/fail-fast-and-fail-safe-copyonwritearraylist.png)

Other concurrent structures such as `ConcurrentHashMap` have **weakly consistent iterators** that may reflect some concurrent changes. These are not the same as snapshot iterators.

A `CopyOnWriteArrayList` snapshot is also **shallow**: it preserves element references, not necessarily the internal state of mutable objects stored in the list.

The following source illustrates copying an array and publishing a replacement:

```java
public boolean add(E e) {
        final ReentrantLock lock = this.lock;
        lock.lock();
        try {
        	// Capture original backing array
            Object[] elements = getArray();
            int len = elements.length;
            // Copy the backing array into a new snapshot
            Object[] newElements = Arrays.copyOf(elements, len + 1);
            // Add the new element
            newElements[len] = e;
            // Publish the replacement array
            setArray(newElements);
            return true;
        } finally {
            lock.unlock();
        }
    }
```

## Set

### How do Comparable and Comparator differ?

Both interfaces define ordering behavior, but they are used in different ways:

- **`Comparable<T>`**, from `java.lang`, defines an object's **natural ordering** via `compareTo(T other)`.
- **`Comparator<T>`**, from `java.util`, defines an **external ordering strategy** via `compare(T left, T right)`.

Use `Comparable` when a type has a meaningful default order. Use `Comparator` to express different sort criteria, such as ordering songs by title or by artist, without modifying the song class.

A class can implement `Comparable` and still be sorted with an explicit `Comparator`. For lists, use `list.sort(comparator)` or `Collections.sort(list, comparator)`; for maps or sets, construct a `TreeMap` or `TreeSet` with the desired comparator.

#### Custom ordering with Comparator

```java
ArrayList<Integer> arrayList = new ArrayList<Integer>();
arrayList.add(-1);
arrayList.add(3);
arrayList.add(3);
arrayList.add(-5);
arrayList.add(7);
arrayList.add(4);
arrayList.add(-9);
arrayList.add(-7);
System.out.println("Original array:");
System.out.println(arrayList);
// reverse(List): reverse the list
Collections.reverse(arrayList);
System.out.println("Collections.reverse(arrayList):");
System.out.println(arrayList);

// sort(List): sort according to natural ordering
Collections.sort(arrayList);
System.out.println("Collections.sort(arrayList):");
System.out.println(arrayList);
// Use a custom comparator
Collections.sort(arrayList, new Comparator<Integer>() {
    @Override
    public int compare(Integer o1, Integer o2) {
        return o2.compareTo(o1);
    }
});
System.out.println("After custom sorting: ");
System.out.println(arrayList);
```

Output:

```plain
Original array:
[-1, 3, 3, -5, 7, 4, -9, -7]
Collections.reverse(arrayList):
[-7, -9, 4, 7, -5, 3, 3, -1]
Collections.sort(arrayList):
[-9, -7, -5, -1, 3, 3, 4, 7]
After custom sorting: 
[7, 4, 3, 3, -1, -5, -7, -9]
```

#### Implementing compareTo to sort by age

The next example uses `Comparable` for a `Person` key in a `TreeMap`.

```java
// TreeMap keys must be comparable or supplied with a Comparator
// String already implements Comparable; see its API documentation
// Integer and other standard types also implement Comparable
public  class Person implements Comparable<Person> {
    private String name;
    private int age;

    public Person(String name, int age) {
        super();
        this.name = name;
        this.age = age;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        this.age = age;
    }

    /**
     * Override compareTo to order Person objects by age
     */
    @Override
    public int compareTo(Person o) {
        if (this.age > o.getAge()) {
            return 1;
        }
        if (this.age < o.getAge()) {
            return -1;
        }
        return 0;
    }
}

```

```java
    public static void main(String[] args) {
        TreeMap<Person, String> pdata = new TreeMap<Person, String>();
        pdata.put(new Person("Zhang San", 30), "zhangsan");
        pdata.put(new Person("Li Si", 20), "lisi");
        pdata.put(new Person("Wang Wu", 10), "wangwu");
        pdata.put(new Person("Xiao Hong", 5), "xiaohong");
        // Access the key and its associated value
        Set<Person> keys = pdata.keySet();
        for (Person key : keys) {
            System.out.println(key.getAge() + "-" + key.getName());

        }
    }
```

Output:

```plain
5-Xiao Hong
10-Wang Wu
20-Li Si
30-Zhang San
```

### What do unordered and duplicate-free mean?

- **Unordered** does not mean random. For a `HashSet`, iteration order is not guaranteed and may depend on hashes, capacity, insertion history, and implementation details.
- **Duplicate-free** means that a `Set` cannot contain two elements considered the same under its equality rule. `HashSet` uses `equals()` and `hashCode()`; `TreeSet` generally uses `compareTo()` or its comparator, so an ordering inconsistent with `equals()` can produce surprising results.

When creating custom hash-set elements, implement `equals()` and `hashCode()` consistently.

### Compare HashSet, LinkedHashSet, and TreeSet

All three implement `Set` and prevent duplicate elements according to their respective equality semantics. None is synchronized by default.

- **`HashSet`:** uses a hash table; it makes no iteration-order guarantee. Good for ordinary membership and uniqueness checks.
- **`LinkedHashSet`:** combines hashing with linked bookkeeping to preserve insertion order. Useful when predictable iteration order matters.
- **`TreeSet`:** uses a sorted tree (typically red-black) and orders values naturally or with a supplied `Comparator`. Useful for sorted traversal, ranges, and navigation operations.

## Queue

### What is the difference between Queue and Deque?

`Queue` models an ordered collection for inserting and removing elements. FIFO is common, but an implementation such as `PriorityQueue` uses a priority order instead.

Many `Queue` operations offer one version that **throws an exception** on failure and another that returns a **special value**:

| `Queue` operation | Throws an exception | Returns a special value |
| --- | --- | --- |
| Insert | `add(E e)` | `offer(E e)` |
| Remove head | `remove()` | `poll()` |
| Inspect head | `element()` | `peek()` |

`Deque` extends `Queue` to support insertion, removal, and inspection at **both ends**.

| `Deque` operation | Throws an exception | Returns a special value |
| --- | --- | --- |
| Insert at head | `addFirst(E e)` | `offerFirst(E e)` |
| Insert at tail | `addLast(E e)` | `offerLast(E e)` |
| Remove head | `removeFirst()` | `pollFirst()` |
| Remove tail | `removeLast()` | `pollLast()` |
| Inspect head | `getFirst()` | `peekFirst()` |
| Inspect tail | `getLast()` | `peekLast()` |

`Deque` also offers `push()` and `pop()`, supporting stack-like behavior.

### How do ArrayDeque and LinkedList compare?

Both implement `Deque`, but have important differences:

- **`ArrayDeque`** uses a resizable circular array; `LinkedList` stores doubly linked nodes.
- `ArrayDeque` does **not** allow `null`, while `LinkedList` does.
- `ArrayDeque` was introduced in JDK 6; `LinkedList` has existed since JDK 1.2.
- Appending to `ArrayDeque` is amortized O(1), with occasional resizing. `LinkedList` need not resize an array but allocates separate nodes, increasing allocation and pointer-traversal costs.

For a normal stack or deque, `ArrayDeque` is usually a better default.

### What is PriorityQueue?

`PriorityQueue` was introduced in Java 5. Unlike an ordinary FIFO queue, it removes the **highest-priority** element according to its comparator or natural ordering.

Important properties:

- Backed by a resizable array implementing a **binary heap**.
- Insertion and removal of the head are O(log n) in the usual implementation.
- Not thread-safe and does not permit `null` elements.
- Without a supplied `Comparator`, elements must be mutually comparable through `Comparable`. With one, the comparator defines the order.
- By default, Java treats the **smallest** element under the chosen ordering as the head. A custom comparator can reverse this behavior.

Common interview applications include heap sort, finding the K largest values, and shortest-path or weighted-graph algorithms.

For algorithms, see [heap basics](../../cs-basics/data-structure/heap.md) and [Top K problems](../../cs-basics/algorithms/top-k.md).

### What is BlockingQueue?

`BlockingQueue` extends `Queue` and provides operations that can **wait** for capacity or available elements.

Its API distinguishes four behaviors: throwing on failure, returning special values, blocking indefinitely, or waiting up to a timeout. `take()` blocks on an empty queue, while `put()` blocks when a **bounded** queue is full.

```java
public interface BlockingQueue<E> extends Queue<E> {
  // ...
}
```

`BlockingQueue` commonly supports a **producer–consumer** design. Producers insert work items, and consumers retrieve and process them.

![BlockingQueue](https://oss.javaguide.cn/github/javaguide/java/collection/blocking-queue.png)

### Which implementations of BlockingQueue are common?

![BlockingQueue implementations](https://oss.javaguide.cn/github/javaguide/java/collection/blocking-queue-hierarchy.png)

Common options include:

1. **`ArrayBlockingQueue`:** bounded blocking queue backed by a fixed-size array; capacity is specified during construction, and its lock can be configured for fairness.
2. **`LinkedBlockingQueue`:** optionally bounded linked-node blocking queue. Without an explicit capacity, the bound defaults to `Integer.MAX_VALUE`, which is effectively very large rather than literally unlimited.
3. **`PriorityBlockingQueue`:** logically unbounded blocking priority queue; elements require natural ordering or a comparator, and `null` is not supported.
4. **`SynchronousQueue`:** has no storage capacity. Each insertion must rendezvous with a corresponding consumer operation.
5. **`DelayQueue`:** allows elements implementing `Delayed` to be retrieved only when their delays have expired.

### ⭐️ ArrayBlockingQueue versus LinkedBlockingQueue

Both are thread-safe blocking queues, but their implementations differ:

- **Structure:** `ArrayBlockingQueue` uses a fixed-capacity array; `LinkedBlockingQueue` uses linked nodes.
- **Capacity:** `ArrayBlockingQueue` must be configured with a positive capacity. `LinkedBlockingQueue` may be bounded explicitly, but defaults to a very high bound.
- **Locks:** `ArrayBlockingQueue` typically uses one shared lock for insertion and removal. `LinkedBlockingQueue` uses separate `putLock` and `takeLock`, which can allow more concurrency between producers and consumers.
- **Memory:** `ArrayBlockingQueue` allocates storage for its capacity up front. `LinkedBlockingQueue` allocates nodes as elements arrive, which adds per-node overhead and garbage-collection pressure.

## Further data-structure reading

Understanding collection implementations is easier when the underlying structures are familiar:

- [Linear data structures](../../cs-basics/data-structure/linear-data-structure.md) — arrays, linked lists, stacks, queues, and their Java counterparts.
- [Hash-table interview questions](../../cs-basics/data-structure/hash-table.md) — collisions, resizing, and `HashMap`.
- [Red-black trees](../../cs-basics/data-structure/red-black-tree.md) — the basis for `TreeMap`, `TreeSet`, and treeified `HashMap` buckets.
- [Heap fundamentals](../../cs-basics/data-structure/heap.md) — the data structure behind `PriorityQueue` and Top K algorithms.

<!-- @include: @article-footer.snippet.md -->
