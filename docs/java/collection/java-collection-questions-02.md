---
title: "Java Collections Interview Questions Part 2: HashMap and ConcurrentHashMap"
description: "In-depth Java interview questions on HashMap collisions and resizing, red-black tree buckets, Hashtable, ConcurrentHashMap locking, and atomic operations."
category: Java
tag:
  - Java Collections
head:
  - - meta
    - name: keywords
      content: "HashMap,ConcurrentHashMap,Hashtable,red-black trees,hash collisions,thread safety,Java collections interview"
---

<!-- @include: @article-header.snippet.md -->

## Map (important)

### ⭐️ How do HashMap and Hashtable differ?

- **Thread safety:** `HashMap` is not synchronized. `Hashtable` synchronizes many methods on the map instance. For new concurrent code, usually consider `ConcurrentHashMap` instead.
- **Performance:** `HashMap` avoids `Hashtable`'s method-level monitor locking. The actual performance difference depends on the workload.
- **Null keys and values:** `HashMap` permits one `null` key and multiple `null` values. `Hashtable` permits neither and throws `NullPointerException` for null keys or values.
- **Initial capacity and growth:** `Hashtable` traditionally defaults to capacity 11 and expands to `2n+1`. `HashMap` typically uses a default table capacity of 16 once initialized and doubles capacity as needed. When a capacity is specified, `HashMap` rounds the actual table size to a power of two.
- **Underlying structure:** since JDK 8, `HashMap` can transform a long collision chain into a red-black tree when appropriate, reducing worst-case lookups. `Hashtable` does not have the same treeification design.
- **Hash spreading:** `HashMap` mixes high and low hash-code bits to improve bucket distribution; `Hashtable` uses a different, older index calculation.

**HashMap constructor with initial capacity:**

```java
    public HashMap(int initialCapacity, float loadFactor) {
        if (initialCapacity < 0)
            throw new IllegalArgumentException("Illegal initial capacity: " +
                                               initialCapacity);
        if (initialCapacity > MAXIMUM_CAPACITY)
            initialCapacity = MAXIMUM_CAPACITY;
        if (loadFactor <= 0 || Float.isNaN(loadFactor))
            throw new IllegalArgumentException("Illegal load factor: " +
                                               loadFactor);
        this.loadFactor = loadFactor;
        this.threshold = tableSizeFor(initialCapacity);
    }
     public HashMap(int initialCapacity) {
        this(initialCapacity, DEFAULT_LOAD_FACTOR);
    }
```

The following helper rounds a requested capacity up to a power of two:

```java
/**
 * Returns a power of two size for the given target capacity.
 */
static final int tableSizeFor(int cap) {
    int n = cap - 1;
    n |= n >>> 1;
    n |= n >>> 2;
    n |= n >>> 4;
    n |= n >>> 8;
    n |= n >>> 16;
    return (n < 0) ? 1 : (n >= MAXIMUM_CAPACITY) ? MAXIMUM_CAPACITY : n + 1;
}
```

### HashMap versus HashSet

`HashSet` is backed by a `HashMap`: set members are stored as map keys with a dummy shared value. Methods such as `add()` and `contains()` delegate to map operations.

| HashMap | HashSet |
| --- | --- |
| Implements `Map` | Implements `Set` |
| Holds key-value associations | Holds unique values |
| Uses `put(key, value)` | Uses `add(value)` |
| Hashes keys, then uses `equals()` to distinguish collisions | Uses each member's `hashCode()` and `equals()` through the backing map |

### ⭐️ HashMap versus TreeMap

Both classes extend `AbstractMap`, but `TreeMap` implements the `SortedMap` and `NavigableMap` interfaces.

![TreeMap inheritance hierarchy](https://oss.javaguide.cn/github/javaguide/java/collection/treemap_hierarchy.png)

`NavigableMap` adds useful operations for ordered searches:

1. **Nearest-key lookup:** `ceilingEntry()`, `floorEntry()`, `higherEntry()`, and `lowerEntry()` find nearby entries relative to a key.
2. **Range views:** `subMap()`, `headMap()`, and `tailMap()` expose subsets without copying all entries.
3. **Reverse-order views:** `descendingMap()` permits descending iteration.
4. **Boundary operations:** `firstEntry()`, `lastEntry()`, `pollFirstEntry()`, and `pollLastEntry()` inspect or remove boundary entries.

A red-black tree supports these navigation operations in O(log n) time.

`SortedMap` supplies key ordering. A `TreeMap` normally sorts by natural ordering, but a `Comparator` can define another order.

Example:

```java
/**
 * @author shuang.kou
 * @createTime 2020-06-15 17:02:00
 */
public class Person {
    private Integer age;

    public Person(Integer age) {
        this.age = age;
    }

    public Integer getAge() {
        return age;
    }


    public static void main(String[] args) {
        TreeMap<Person, String> treeMap = new TreeMap<>(new Comparator<Person>() {
            @Override
            public int compare(Person person1, Person person2) {
                int num = person1.getAge() - person2.getAge();
                return Integer.compare(num, 0);
            }
        });
        treeMap.put(new Person(3), "person1");
        treeMap.put(new Person(18), "person2");
        treeMap.put(new Person(35), "person3");
        treeMap.put(new Person(16), "person4");
        treeMap.entrySet().stream().forEach(personStringEntry -> {
            System.out.println(personStringEntry.getValue());
        });
    }
}
```

Output:

```plain
person1
person4
person2
person3
```

The entries appear in ascending order of the `Person` age field.

The anonymous comparator in the example can also be expressed as a lambda:

```java
TreeMap<Person, String> treeMap = new TreeMap<>((person1, person2) -> {
  int num = person1.getAge() - person2.getAge();
  return Integer.compare(num, 0);
});
```

**In summary:** `TreeMap` adds sorted iteration, range views, and navigational key lookups. `HashMap` normally provides lower expected per-key lookup overhead without preserving any order.

### How does HashSet detect duplicates?

When an object is inserted into `HashSet`, the backing `HashMap` uses its hash code to locate a bucket. Existing candidates with matching hash codes are checked using `equals()` (or reference identity) to determine whether an equal key already exists.

This concept is also explained in *Head First Java*: a matching hash code narrows the search; it does not prove two objects are equal.

In JDK 8, `HashSet.add()` delegates to `HashMap.put()` and checks the returned value:

```java
// Returns: true if this set did not already contain the specified element
// Return true only when the element was not already present
public boolean add(E e) {
        return map.put(e, PRESENT)==null;
}
```

The backing `HashMap.putVal()` method processes duplicates using the existing key and returns the previous value when a mapping was already present:

```java
// Returns : previous value, or null if none
// Return null for a new key, otherwise the previous value
final V putVal(int hash, K key, V value, boolean onlyIfAbsent,
                   boolean evict) {
...
}
```

Thus, if `HashSet` already contains an equal value, `HashMap` keeps the existing key and `HashSet.add()` returns `false`. Otherwise the element is added and `add()` returns `true`.

### ⭐️ How is HashMap implemented internally?

#### Before JDK 8

Older `HashMap` implementations combined an array of buckets with linked lists to resolve collisions. After obtaining a key's hash code and applying a spreading function, a bucket index is calculated. If entries collide, the implementation checks hash codes and key equality, replacing an existing value when the key matches or adding a new node otherwise.

The hash-spreading function mixes bits so poor low-bit distributions do not concentrate entries in a small number of buckets.

**JDK 8 hash-spreading method:**

```java
    static final int hash(Object key) {
      int h;
      // Return key's hash code
      // ^ is bitwise XOR
      // >>> is unsigned right shift with zero fill
      return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
  }
```

For comparison, the JDK 7 hash-spreading method:

```java
static int hash(int h) {
    // This function ensures that hashCodes that differ only by
    // constant multiples at each bit position have a bounded
    // number of collisions (approximately 8 at default load factor).

    h ^= (h >>> 20) ^ (h >>> 12);
    return h ^ (h >>> 7) ^ (h >>> 4);
}
```

The earlier implementation applied several rounds of bit mixing, whereas JDK 8 simplified the operation.

**Separate chaining** means each bucket stores a linked chain of entries. Multiple keys with the same bucket index can coexist in that chain.

![HashMap bucket structure before JDK 8](https://oss.javaguide.cn/github/javaguide/java/collection/jdk1.7_hashmap.png)

#### Since JDK 8

JDK 8 added **red-black tree buckets** as a defense against long collision chains. Once the number of entries in a bucket reaches the treeification threshold (commonly 8), a sufficiently large table can treeify it; when the table is still smaller than 64 buckets, resizing is preferred.

A linked chain has O(n) lookup in its worst case; a balanced tree typically offers O(log n) operations in a crowded bucket.

![HashMap bucket structure since JDK 8](https://oss.javaguide.cn/github/javaguide/java/collection/jdk1.8_hashmap.png)

**Why prefer resizing for smaller tables?** Increasing the number of buckets often redistributes entries and removes collisions without requiring per-bucket tree nodes. Trees add memory and maintenance overhead.

**Why thresholds 8 and 64?** These are engineering trade-offs. Assuming reasonably distributed hashes, a bucket with eight or more entries is rare. Treeification protects against pathological collisions, while the minimum table capacity avoids introducing tree overhead too early.

> `TreeMap`, `TreeSet`, and treeified `HashMap` buckets all use red-black trees to support balanced lookups rather than potentially degenerating into long linear chains.

**1. The `putVal()` method detects when a bucket should be treeified.**

The code examines the number of nodes traversed and invokes `treeifyBin()` when the threshold is met.

```java
// Traverse the bucket chain
for (int binCount = 0; ; ++binCount) {
    // Advance to the final node in the chain
    if ((e = p.next) == null) {
        p.next = newNode(hash, key, value, null);
        // When the chain reaches the treeification threshold
        if (binCount >= TREEIFY_THRESHOLD - 1) // -1 for 1st
            // Request treeification; resizing may happen instead
            treeifyBin(tab, hash);
        break;
    }
    if (e.hash == hash &&
        ((k = e.key) == key || (key != null && key.equals(k))))
        break;
    p = e;
}
```

**2. The `treeifyBin()` method determines whether to treeify or resize.**

```java
final void treeifyBin(Node<K,V>[] tab, int hash) {
    int n, index; Node<K,V> e;
    // Check whether table length is below 64
    if (tab == null || (n = tab.length) < MIN_TREEIFY_CAPACITY)
        // If smaller than 64, resize the table first
        resize();
    else if ((e = tab[index = (n - 1) & hash]) != null) {
        // Otherwise convert the chain to a red-black tree

        TreeNode<K,V> hd = null, tl = null;
        do {
            TreeNode<K,V> p = replacementTreeNode(e, null);
            if (tl == null)
                hd = p;
            else {
                p.prev = tl;
                tl.next = p;
            }
            tl = p;
        } while ((e = e.next) != null);
        if ((tab[index] = hd) != null)
            hd.treeify(tab);
    }
}
```

If the table has fewer than 64 buckets, the implementation resizes first instead of converting the chain to a red-black tree.

### ⭐️ Why is HashMap table length a power of two?

To distribute keys efficiently, `HashMap` maps an integer hash code to a bucket index. Rather than allocating a table for the entire `int` hash space, it uses a smaller array.

When the table length `n` is a power of two, the bucket index can be calculated as `hash & (n - 1)`. For a nonnegative hash, this is equivalent to `hash % n`, but masking also yields a valid index for negative signed hash values.

**Why use this design?**

- It makes indexing a simple bit mask.
- Doubling the table's capacity introduces exactly one new index bit, allowing existing bucket chains to be split efficiently.
- Under a good hash distribution, roughly half of the entries in an old bucket stay at the same index and half move to that index plus the old capacity.

For example, with a table of length 8 the mask is binary `0111`. When it doubles to 16, the mask becomes `1111`. Entries are redistributed based on the newly significant fourth bit.

Example:

```plain
Assume an entry has binary hash 10101100

Old array index calculation: 
hash        = 10101100
length - 1  = 00000111
& -----------------
index       = 00000100  (4)

New array index calculation: 
hash        = 10101100
length - 1  = 00001111
& -----------------
index       = 00001100  (12)

Examine the fourth bit from the right: 
1. If the added bit is 0, the index stays the same.
2. If it is 1, the new index is old index + old capacity.
```

The same idea works for larger tables. At capacity 32, the new bit introduced by doubling from 16 is the fifth bit from the right.

A resize therefore needs to examine only the added capacity bit: if it is zero, an entry stays at its old index; if it is one, it moves to `oldIndex + oldCapacity`. This is efficient without recalculating bucket placement from scratch.

In summary, power-of-two capacity helps with fast indexing and efficient redistribution. Evenly distributed hashes still depend on the key's `hashCode()` and the spreading function.

### ⭐️ Why could concurrent HashMap resizing cause an infinite loop?

In JDK 7 and earlier, concurrent resizing of the same `HashMap` could corrupt linked collision chains. When two writers rearranged nodes without synchronization, a cycle could form, causing a later traversal to loop indefinitely.

JDK 8 changed how entries are transferred during resizing, removing the specific chain-reversal mechanism behind the classic cycle bug. This **does not make HashMap thread-safe**: concurrent writes can still lose updates, observe inconsistent state, or otherwise violate the map's contract.

For a deeper historical explanation, see [Java HashMap's infinite loop](https://coolshell.cn/articles/9606.html).

### ⭐️ Why is HashMap not thread-safe?

Multiple threads writing to an ordinary `HashMap` without synchronization may cause lost updates and inconsistent state. The historical JDK 7 concurrent-resize cycle is one notorious example, but data races also exist in JDK 8 and later.

Consider two threads inserting keys that map to the same bucket:

1. Thread A checks the bucket but pauses before publishing its new entry.
2. Thread B inserts an entry into that bucket.
3. Thread A resumes using the stale state and may overwrite or lose Thread B's update.

The exact interleaving depends on the implementation. The important point is that individual `HashMap` operations provide no general concurrency guarantee.

```java
public V put(K key, V value) {
    return putVal(hash(key), key, value, false, true);
}

final V putVal(int hash, K key, V value, boolean onlyIfAbsent,
                   boolean evict) {
    // ...
    // 判断是否出现 hash 碰撞
    // (n - 1) & hash 确定元素存放在哪个桶中，桶为空，新生成结点放入桶中(此时，这个结点是放在数组中)
    if ((p = tab[i = (n - 1) & hash]) == null)
        tab[i] = newNode(hash, key, value, null);
    // 桶中已经存在元素（处理hash冲突）
    else {
    // ...
}
```

还有一种情况是这两个线程同时 `put` 操作导致 `size` 的值不正确：

1. 线程 1 执行 `if(++size > threshold)` 判断时，假设获得 `size` 的值为 10，由于时间片耗尽挂起。
2. 线程 2 也执行 `if(++size > threshold)` 判断，获得 `size` 的值也为 10，并将元素插入到该桶位中，并将 `size` 的值更新为 11。
3. 随后，线程 1 获得时间片，它也将元素放入桶位中，并将 size 的值更新为 11。
4. 线程 1、2 都执行了一次 `put` 操作，但是 `size` 的值只增加了 1。此时计数发生了丢失更新，但不能仅根据 `size` 的结果判断实际插入了几个元素。

```java
public V put(K key, V value) {
    return putVal(hash(key), key, value, false, true);
}

final V putVal(int hash, K key, V value, boolean onlyIfAbsent,
                   boolean evict) {
    // ...
    // 实际大小大于阈值则扩容
    if (++size > threshold)
        resize();
    // 插入后回调
    afterNodeInsertion(evict);
    return null;
}
```

### HashMap 常见的遍历方式？

[HashMap 的 7 种遍历方式与性能分析！](https://mp.weixin.qq.com/s/zQBN3UvJDhRTKP6SzcZFKw)

**🐛 修正（参见：[issue#1411](https://github.com/Snailclimb/JavaGuide/issues/1411)）**：

这篇文章对于 parallelStream 遍历方式的性能分析有误，先说结论：**存在阻塞时 parallelStream 性能最高, 非阻塞时 parallelStream 性能最低**。

当遍历不存在阻塞时, parallelStream 的性能是最低的：

```plain
Benchmark               Mode  Cnt     Score      Error  Units
Test.entrySet           avgt    5   288.651 ±   10.536  ns/op
Test.keySet             avgt    5   584.594 ±   21.431  ns/op
Test.lambda             avgt    5   221.791 ±   10.198  ns/op
Test.parallelStream     avgt    5  6919.163 ± 1116.139  ns/op
```

加入阻塞代码 `Thread.sleep(10)` 后, parallelStream 的性能才是最高的:

```plain
Benchmark               Mode  Cnt           Score          Error  Units
Test.entrySet           avgt    5  1554828440.000 ± 23657748.653  ns/op
Test.keySet             avgt    5  1550612500.000 ±  6474562.858  ns/op
Test.lambda             avgt    5  1551065180.000 ± 19164407.426  ns/op
Test.parallelStream     avgt    5   186345456.667 ±  3210435.590  ns/op
```

### ⭐️ ConcurrentHashMap 和 Hashtable 的区别

`ConcurrentHashMap` 和 `Hashtable` 的区别主要体现在实现线程安全的方式上不同。

- **底层数据结构：** JDK1.7 的 `ConcurrentHashMap` 底层采用 **分段的数组+链表** 实现，在 JDK1.8 中采用的数据结构跟 `HashMap` 的结构一样，数组+链表/红黑二叉树。`Hashtable` 和 JDK1.8 之前的 `HashMap` 的底层数据结构类似都是采用 **数组+链表** 的形式，数组是 HashMap 的主体，链表则是主要为了解决哈希冲突而存在的；
- **实现线程安全的方式（重要）：**
  - 在 JDK1.7 的时候，`ConcurrentHashMap` 对整个桶数组进行了分割分段(`Segment`，分段锁)，每一把锁只锁容器其中一部分数据（下面有示意图），多线程访问容器里不同数据段的数据，就不会存在锁竞争，提高并发访问率。
  - 到了 JDK1.8 的时候，`ConcurrentHashMap` 已经摒弃了 `Segment` 的概念，而是直接用 `Node` 数组+链表+红黑树的数据结构来实现，并发控制使用 `synchronized` 和 CAS 来操作。（JDK1.6 以后 `synchronized` 锁做了很多优化） 整个看起来就像是优化过且线程安全的 `HashMap`，虽然在 JDK1.8 中还能看到 `Segment` 的数据结构，但是已经简化了属性，只是为了兼容旧版本；
  - **`Hashtable`（同一把锁）** :使用 `synchronized` 来保证线程安全，效率非常低下。当一个线程访问同步方法时，其他线程也访问同步方法，可能会进入阻塞或轮询状态，如使用 put 添加元素，另一个线程不能使用 put 添加元素，也不能使用 get，竞争会越来越激烈效率越低。

下面，我们再来看看两者底层数据结构的对比图。

**Hashtable** :

![Hashtable 的内部结构](https://oss.javaguide.cn/github/javaguide/java/collection/jdk1.7_hashmap.png)

<p style="text-align:right;font-size:13px;color:gray">https://www.cnblogs.com/chengxiao/p/6842045.html></p>

**JDK1.7 的 ConcurrentHashMap**：

![Java7 ConcurrentHashMap 存储结构](https://oss.javaguide.cn/github/javaguide/java/collection/java7_concurrenthashmap.png)

`ConcurrentHashMap` 是由 `Segment` 数组结构和 `HashEntry` 数组结构组成。

`Segment` 数组中的每个元素包含一个 `HashEntry` 数组，每个 `HashEntry` 数组属于链表结构。

**JDK1.8 的 ConcurrentHashMap**：

![Java8 ConcurrentHashMap 存储结构](https://oss.javaguide.cn/github/javaguide/java/collection/java8_concurrenthashmap.png)

JDK1.8 的 `ConcurrentHashMap` 不再是 **Segment 数组 + HashEntry 数组 + 链表**，而是 **Node 数组 + 链表 / 红黑树**。不过，Node 只能用于链表的情况，红黑树的情况需要使用 **`TreeNode`**。当冲突链表达到一定长度时，链表会转换成红黑树。

`TreeNode` 是存储红黑树节点，被 `TreeBin` 包装。`TreeBin` 通过 `root` 属性维护红黑树的根结点，因为红黑树在旋转的时候，根结点可能会被它原来的子节点替换掉，在这个时间点，如果有其他线程要写这棵红黑树就会发生线程不安全问题，所以在 `ConcurrentHashMap` 中 `TreeBin` 通过 `waiter` 属性维护当前使用这棵红黑树的线程，来防止其他线程的进入。

```java
static final class TreeBin<K,V> extends Node<K,V> {
        TreeNode<K,V> root;
        volatile TreeNode<K,V> first;
        volatile Thread waiter;
        volatile int lockState;
        // values for lockState
        static final int WRITER = 1; // set while holding write lock
        static final int WAITER = 2; // set when waiting for write lock
        static final int READER = 4; // increment value for setting read lock
...
}
```

### ⭐️ ConcurrentHashMap 线程安全的具体实现方式/底层具体实现

#### JDK1.8 之前

![Java7 ConcurrentHashMap 存储结构](https://oss.javaguide.cn/github/javaguide/java/collection/java7_concurrenthashmap.png)

首先将数据分为一段一段（这个“段”就是 `Segment`）的存储，然后给每一段数据配一把锁，当一个线程占用锁访问其中一个段数据时，其他段的数据也能被其他线程访问。

**`ConcurrentHashMap` 是由 `Segment` 数组结构和 `HashEntry` 数组结构组成**。

`Segment` 继承了 `ReentrantLock`,所以 `Segment` 是一种可重入锁，扮演锁的角色。`HashEntry` 用于存储键值对数据。

```java
static class Segment<K,V> extends ReentrantLock implements Serializable {
}
```

一个 `ConcurrentHashMap` 里包含一个 `Segment` 数组，`Segment` 的个数一旦**初始化就不能改变**。 `Segment` 数组的大小默认是 16，也就是说默认可以同时支持 16 个线程并发写。

`Segment` 的结构和 `HashMap` 类似，是一种数组和链表结构，一个 `Segment` 包含一个 `HashEntry` 数组，每个 `HashEntry` 是一个链表结构的元素，每个 `Segment` 守护着一个 `HashEntry` 数组里的元素，当对 `HashEntry` 数组的数据进行修改时，必须首先获得对应的 `Segment` 的锁。也就是说，对同一 `Segment` 的并发写入会被阻塞，不同 `Segment` 的写入是可以并发执行的。

#### JDK1.8 之后

![Java8 ConcurrentHashMap 存储结构](https://oss.javaguide.cn/github/javaguide/java/collection/java8_concurrenthashmap.png)

Java 8 几乎完全重写了 `ConcurrentHashMap`，代码量从原来 Java 7 中的 1000 多行，变成了现在的 6000 多行。

`ConcurrentHashMap` 取消了 `Segment` 分段锁，采用 `Node + CAS + synchronized` 来保证并发安全。数据结构跟 `HashMap` 1.8 的结构类似，数组+链表/红黑二叉树。Java 8 在链表长度超过一定阈值（8）时将链表（寻址时间复杂度为 O(N)）转换为红黑树（寻址时间复杂度为 O(log(N))）。

Java 8 中，锁粒度更细，更新非空桶时通常使用 `synchronized` 锁定桶的首节点，不同桶上的更新通常可以并行执行，读取操作也不会使用这些桶锁。

### ⭐️ JDK 1.7 和 JDK 1.8 的 ConcurrentHashMap 实现有什么不同？

- **线程安全实现方式**：JDK 1.7 采用 `Segment` 分段锁来保证安全， `Segment` 是继承自 `ReentrantLock`。JDK1.8 放弃了 `Segment` 分段锁的设计，采用 `Node + CAS + synchronized` 保证线程安全，锁粒度更细，`synchronized` 只锁定当前链表或红黑二叉树的首节点。
- **Hash 碰撞解决方法** : JDK 1.7 采用拉链法，JDK1.8 采用拉链法结合红黑树（链表长度超过一定阈值时，将链表转换为红黑树）。
- **并发度**：JDK 1.7 并发更新主要受 `Segment` 数量限制，默认是 16。JDK 1.8 不再使用固定数量的 `Segment`，不同桶上的更新通常可以并行执行。

### ConcurrentHashMap 为什么 key 和 value 不能为 null？

`ConcurrentHashMap` 的 key 和 value 不能为 null 主要是为了避免二义性。null 是一个特殊的值，表示没有对象或没有引用。如果你用 null 作为键，那么你就无法区分这个键是否存在于 `ConcurrentHashMap` 中，还是根本没有这个键。同样，如果你用 null 作为值，那么你就无法区分这个值是否是真正存储在 `ConcurrentHashMap` 中的，还是因为找不到对应的键而返回的。

拿 get 方法取值来说，返回的结果为 null 存在两种情况：

- 值没有在集合中；
- 值本身就是 null。

这也就是二义性的由来。

具体可以参考 [ConcurrentHashMap 源码分析](https://javaguide.cn/java/collection/concurrent-hash-map-source-code.html)。

多线程环境下，存在一个线程操作该 `ConcurrentHashMap` 时，其他的线程将该 `ConcurrentHashMap` 修改的情况，所以无法通过 `containsKey(key)` 来判断否存在这个键值对，也就没办法解决二义性问题了。

与此形成对比的是，`HashMap` 可以存储 null 的 key 和 value，但 null 作为键只能有一个，null 作为值可以有多个。如果传入 null 作为参数，就会返回 hash 值为 0 的位置的值。单线程环境下，不存在一个线程操作该 HashMap 时，其他的线程将该 `HashMap` 修改的情况，所以可以通过 `containsKey(key)` 来判断是否存在这个键值对，从而做相应的处理，也就不存在二义性问题。

也就是说，多线程下无法正确判定键值对是否存在（存在其他线程修改的情况），单线程是可以的（不存在其他线程修改的情况）。

如果你确实需要在 ConcurrentHashMap 中使用 null 的话，可以使用一个特殊的静态空对象来代替 null。

```java
public static final Object NULL = new Object();
```

最后，再分享一下 `ConcurrentHashMap` 作者本人 (Doug Lea)对于这个问题的回答：

> The main reason that nulls aren't allowed in ConcurrentMaps (ConcurrentHashMaps, ConcurrentSkipListMaps) is that ambiguities that may be just barely tolerable in non-concurrent maps can't be accommodated. The main one is that if `map.get(key)` returns `null`, you can't detect whether the key explicitly maps to `null` vs the key isn't mapped. In a non-concurrent map, you can check this via `map.contains(key)`, but in a concurrent one, the map might have changed between calls.

翻译过来之后的，大致意思还是单线程下可以容忍歧义，而多线程下无法容忍。

### ⭐️ ConcurrentHashMap 能保证复合操作的原子性吗？

`ConcurrentHashMap` 是线程安全的，意味着它可以保证多个线程同时对它进行读写操作时，不会出现数据不一致的情况，也不会导致 JDK1.7 及之前版本的 `HashMap` 多线程操作导致死循环问题。但是，这并不意味着它可以保证所有的复合操作都是原子性的，一定不要搞混了！

复合操作是指由多个基本操作(如 `put`、`get`、`remove`、`containsKey` 等)组成的操作，例如先判断某个键是否存在 `containsKey(key)`，然后根据结果进行插入或更新 `put(key, value)`。这种操作在执行过程中可能会被其他线程打断，导致结果不符合预期。

例如，有两个线程 A 和 B 同时对 `ConcurrentHashMap` 进行复合操作，如下：

```java
// 线程 A
if (!map.containsKey(key)) {
map.put(key, value);
}
// 线程 B
if (!map.containsKey(key)) {
map.put(key, anotherValue);
}
```

如果线程 A 和 B 的执行顺序是这样：

1. 线程 A 判断 map 中不存在 key
2. 线程 B 判断 map 中不存在 key
3. 线程 B 将 (key, anotherValue) 插入 map
4. 线程 A 将 (key, value) 插入 map

那么最终的结果是 (key, value)，而不是预期的 (key, anotherValue)。这就是复合操作的非原子性导致的问题。

**那如何保证 `ConcurrentHashMap` 复合操作的原子性呢？**

`ConcurrentHashMap` 提供了一些原子性的复合操作，如 `putIfAbsent`、`compute`、`computeIfAbsent`、`computeIfPresent`、`merge` 等。这些方法都可以接受一个函数作为参数，根据给定的 key 和 value 来计算一个新的 value，并且将其更新到 map 中。

上面的代码可以改写为：

```java
// 线程 A
map.putIfAbsent(key, value);
// 线程 B
map.putIfAbsent(key, anotherValue);
```

或者：

```java
// 线程 A
map.computeIfAbsent(key, k -> value);
// 线程 B
map.computeIfAbsent(key, k -> anotherValue);
```

很多同学可能会说了，这种情况也能加锁同步呀！确实可以，但不建议使用加锁的同步机制，违背了使用 `ConcurrentHashMap` 的初衷。在使用 `ConcurrentHashMap` 的时候，尽量使用这些原子性的复合操作方法来保证原子性。

## Collections 工具类（不重要）

**`Collections` 工具类常用方法**:

- 排序
- 查找，替换操作
- 同步控制（不推荐，需要线程安全的集合类型时请考虑使用 JUC 包下的并发集合）

### 排序操作

```java
void reverse(List list)//反转
void shuffle(List list)//随机排序
void sort(List list)//按自然排序的升序排序
void sort(List list, Comparator c)//定制排序，由Comparator控制排序逻辑
void swap(List list, int i , int j)//交换两个索引位置的元素
void rotate(List list, int distance)//旋转。当distance为正数时，将list后distance个元素整体移到前面。当distance为负数时，将 list的前distance个元素整体移到后面
```

### 查找，替换操作

```java
int binarySearch(List list, Object key)//对List进行二分查找，返回索引，注意List必须是有序的
int max(Collection coll)//根据元素的自然顺序，返回最大的元素。 类比int min(Collection coll)
int max(Collection coll, Comparator c)//根据定制排序，返回最大元素，排序规则由Comparatator类控制。类比int min(Collection coll, Comparator c)
void fill(List list, Object obj)//用指定的元素代替指定list中的所有元素
int frequency(Collection c, Object o)//统计元素出现次数
int indexOfSubList(List list, List target)//统计target在list中第一次出现的索引，找不到则返回-1，类比int lastIndexOfSubList(List source, list target)
boolean replaceAll(List list, Object oldVal, Object newVal)//用新元素替换旧元素
```

### 同步控制

`Collections` 提供了多个 `synchronizedXxx()` 方法·，该方法可以将指定集合包装成线程同步的集合，从而解决多线程并发访问集合时的线程安全问题。

所有访问都应当通过返回的包装器进行；使用 `Iterator`、`Spliterator` 或 `Stream` 遍历时，还需要手动同步该包装器。

我们知道 `HashSet`，`TreeSet`，`ArrayList`,`LinkedList`,`HashMap`,`TreeMap` 都是线程不安全的。`Collections` 提供了多个静态方法可以把他们包装成线程同步的集合。

**最好不要用下面这些方法，效率非常低，需要线程安全的集合类型时请考虑使用 JUC 包下的并发集合。**

方法如下：

```java
synchronizedCollection(Collection<T>  c) //返回指定 collection 支持的同步（线程安全的）collection。
synchronizedList(List<T> list)//返回指定列表支持的同步（线程安全的）List。
synchronizedMap(Map<K,V> m) //返回由指定映射支持的同步（线程安全的）Map。
synchronizedSet(Set<T> s) //返回指定 set 支持的同步（线程安全的）set。
```

<!-- @include: @article-footer.snippet.md -->
