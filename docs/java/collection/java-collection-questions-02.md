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
    // Check whether a hash collision exists
    // Select bucket with (n - 1) & hash; insert if empty
    if ((p = tab[i = (n - 1) & hash]) == null)
        tab[i] = newNode(hash, key, value, null);
    // Handle an occupied bucket and any collision
    else {
    // ...
}
```

Another form of race is a lost count update when two operations mutate state concurrently. Illustratively:

1. Two threads independently read the same current element count.
2. Each thread proceeds to insert an element without coordinating with the other.
3. Both may publish an update based on a stale count.
4. The final reported `size` can therefore disagree with the number of successful insertions.

**Implementation caveat:** older illustrative snippets sometimes show `++size`; JDK 8's actual `HashMap` code uses `++size` in its `putVal()` path, but even that increment is not atomic across threads. The mechanism is a classic lost update. Do not infer the number of correctly inserted entries solely from a corrupted size counter.

```java
public V put(K key, V value) {
    return putVal(hash(key), key, value, false, true);
}

final V putVal(int hash, K key, V value, boolean onlyIfAbsent,
                   boolean evict) {
    // ...
    // Resize when the count exceeds the threshold
    if (++size > threshold)
        resize();
    // Callback after insertion
    afterNodeInsertion(evict);
    return null;
}
```

### How can you iterate over HashMap?

For examples and benchmarks, see [Seven HashMap iteration approaches](https://mp.weixin.qq.com/s/zQBN3UvJDhRTKP6SzcZFKw).

**Correction ([issue #1411](https://github.com/Snailclimb/JavaGuide/issues/1411)):** A previous benchmark compared `parallelStream()` with sequential iteration without accounting for whether the workload was blocking.

For a simple in-memory, non-blocking operation, parallel stream overhead can make it slower than straightforward iteration. In a deliberately blocking test, parallelism may overlap waits and improve total elapsed time.

The original non-blocking benchmark:

```plain
Benchmark               Mode  Cnt     Score      Error  Units
Test.entrySet           avgt    5   288.651 ±   10.536  ns/op
Test.keySet             avgt    5   584.594 ±   21.431  ns/op
Test.lambda             avgt    5   221.791 ±   10.198  ns/op
Test.parallelStream     avgt    5  6919.163 ± 1116.139  ns/op
```

After adding a blocking call such as `Thread.sleep(10)`, the parallel version may perform better:

```plain
Benchmark               Mode  Cnt           Score          Error  Units
Test.entrySet           avgt    5  1554828440.000 ± 23657748.653  ns/op
Test.keySet             avgt    5  1550612500.000 ±  6474562.858  ns/op
Test.lambda             avgt    5  1551065180.000 ± 19164407.426  ns/op
Test.parallelStream     avgt    5   186345456.667 ±  3210435.590  ns/op
```

### ⭐️ ConcurrentHashMap versus Hashtable

The primary difference is their approach to synchronization.

- **Data structure:** JDK 7's `ConcurrentHashMap` used segments, each containing hash-entry buckets. JDK 8 redesigned the class around a table of nodes with linked collision chains or red-black trees. `Hashtable` uses an older bucket-and-chain design.
- **Thread safety:**
  - **JDK 7:** segmented locking (`Segment`, extending `ReentrantLock`) allowed updates in different segments to proceed in parallel.
  - **JDK 8:** uses volatile operations, CAS, and fine-grained `synchronized` locking on individual bins when necessary. A legacy `Segment` type remained for serialization compatibility rather than controlling updates.
  - **`Hashtable`:** many methods synchronize on a single map monitor, limiting parallelism and causing more contention under heavy mixed workloads.

The following diagrams compare the implementations.

**Hashtable:**

![Hashtable bucket structure](https://oss.javaguide.cn/github/javaguide/java/collection/jdk1.7_hashmap.png)

<p style="text-align:right;font-size:13px;color:gray">https://www.cnblogs.com/chengxiao/p/6842045.html></p>

**JDK 7 ConcurrentHashMap:**

![ConcurrentHashMap in Java 7](https://oss.javaguide.cn/github/javaguide/java/collection/java7_concurrenthashmap.png)

Each segment manages an array of `HashEntry` buckets whose collisions are stored using linked nodes.

**JDK 8 ConcurrentHashMap:**

![ConcurrentHashMap in Java 8](https://oss.javaguide.cn/github/javaguide/java/collection/java8_concurrenthashmap.png)

The redesign uses a `Node[]` table plus linked chains or red-black tree bins. Tree nodes are represented by `TreeNode` and managed by `TreeBin`, which coordinates access to its tree root and writers when rotations or other updates occur.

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

### ⭐️ How does ConcurrentHashMap implement thread safety?

#### Before JDK 8

![ConcurrentHashMap in Java 7](https://oss.javaguide.cn/github/javaguide/java/collection/java7_concurrenthashmap.png)

JDK 7 divided the table into **segments**, with each segment protected by a separate lock. Writers accessing different segments could generally proceed concurrently.

A `ConcurrentHashMap` consisted of an array of `Segment` objects; each segment owned an array of `HashEntry` buckets.

`Segment` extended `ReentrantLock` and provided synchronization for writes to its entries, while reads used visibility mechanisms designed for concurrent access.

```java
static class Segment<K,V> extends ReentrantLock implements Serializable {
}
```

A JDK 7 map had a fixed segment count after construction. The default concurrency level was 16, commonly yielding 16 segments. It was a design capacity for parallel writes to different segments, not a guarantee that exactly 16 threads could always update simultaneously.

When modifying entries, a writer first acquired the lock for the relevant segment. Updates to different segments were allowed to proceed concurrently, while two updates to the same segment contended for its lock.

#### Since JDK 8

![ConcurrentHashMap in Java 8](https://oss.javaguide.cn/github/javaguide/java/collection/java8_concurrenthashmap.png)

JDK 8 substantially redesigned `ConcurrentHashMap`, removing the fixed-segment locking strategy.

The implementation uses a table of `Node` entries, CAS for several insertion and initialization paths, and `synchronized` blocks on individual bin heads for more complex updates. Long collision chains can become tree bins.

Lock granularity is therefore generally finer than in JDK 7, and reads usually avoid acquiring those bin locks.

### ⭐️ What changed between JDK 7 and JDK 8 ConcurrentHashMap?

- **Synchronization:** JDK 7 protected groups of buckets with `Segment` locks. JDK 8 uses CAS and bin-level synchronization as appropriate.
- **Collisions:** JDK 7 used linked chains; JDK 8 also supports red-black tree bins for collision-heavy tables.
- **Parallel updates:** JDK 7's concurrency depended partly on fixed segments; JDK 8 allows operations on different bins to progress with finer-grained coordination.

### Why are null keys and values forbidden in ConcurrentHashMap?

A concurrent map must distinguish **absent mappings** reliably. If `get(key)` returns `null`, a caller needs to know whether the key is absent or mapped to an explicit null value.

In an ordinary single-threaded `HashMap`, code can check `containsKey(key)` after a null result. In a concurrently modified map, another thread could change the mapping between these calls, so that check would not provide an atomic answer.

By forbidding null keys and values, `ConcurrentHashMap` lets `get(key) == null` unambiguously indicate no mapping at the moment of that retrieval. It also simplifies several concurrent APIs and their semantics.

See [ConcurrentHashMap source analysis](https://javaguide.cn/java/collection/concurrent-hash-map-source-code.html).

If an application needs a special "no value" state, use an explicit sentinel object or another carefully designed representation rather than inserting null.

```java
public static final Object NULL = new Object();
```

Doug Lea, the author of `ConcurrentHashMap`, has explained that the ambiguity between an absent key and a key mapped to null is manageable in a non-concurrent map but unsuitable for a concurrent one because its state can change between separate checks.

> The main reason that nulls aren't allowed in ConcurrentMaps (ConcurrentHashMaps, ConcurrentSkipListMaps) is that ambiguities that may be just barely tolerable in non-concurrent maps can't be accommodated. The main one is that if `map.get(key)` returns `null`, you can't detect whether the key explicitly maps to `null` vs the key isn't mapped. In a non-concurrent map, you can check this via `map.contains(key)`, but in a concurrent one, the map might have changed between calls.

### ⭐️ Are compound operations on ConcurrentHashMap automatically atomic?

**No.** Thread safety of individual operations does not mean that any arbitrary sequence of operations is atomic.

A compound operation might check `containsKey(key)`, then call `put(key, value)`. Another thread can change the map in between those steps.

Consider two threads A and B executing this pattern:

```java
// Thread A
if (!map.containsKey(key)) {
map.put(key, value);
}
// Thread B
if (!map.containsKey(key)) {
map.put(key, anotherValue);
}
```

An interleaving might be:

1. Thread A checks and finds no mapping for `key`.
2. Thread B also finds no mapping for `key`.
3. Thread B inserts `(key, anotherValue)`.
4. Thread A inserts `(key, value)`, overwriting B's mapping.

The final result is `(key, value)` even though B inserted first. The compound check-and-insert operation was not atomic.

**How can we make it atomic?**

Use `ConcurrentHashMap` operations that combine the steps under appropriate concurrency guarantees, such as:

- `putIfAbsent()`
- `compute()`, `computeIfAbsent()`, and `computeIfPresent()`
- `merge()`
- The conditional `replace()` and `remove(key, value)` overloads

These methods are not identical in behavior; choose the one matching the desired business rule. For example, `computeIfAbsent()` runs a mapping function when needed and inserts the computed result if non-null.

The previous example can be rewritten as:

```java
// Thread A
map.putIfAbsent(key, value);
// Thread B
map.putIfAbsent(key, anotherValue);
```

Or:

```java
// Thread A
map.computeIfAbsent(key, k -> value);
// Thread B
map.computeIfAbsent(key, k -> anotherValue);
```

External locking can also coordinate compound operations, but a private lock unrelated to other map users does not automatically make their operations atomic. Prefer the map's built-in atomic update methods when they match the requirement.

## Collections utility class (lower interview priority)

The `java.util.Collections` utility class provides static methods for:

- Sorting and rearranging collections.
- Searching, replacing, and counting.
- Returning synchronized collection wrappers.

### Sorting operations

```java
void reverse(List list)// Reverse the list
void shuffle(List list)// Shuffle the list
void sort(List list)// Sort by natural ascending order
void sort(List list, Comparator c)// Custom sort using a Comparator
void swap(List list, int i , int j)// Swap elements at two indexes
void rotate(List list, int distance)// Rotate; positive distance moves trailing elements to the front
```

### Searching and replacing operations

```java
int binarySearch(List list, Object key)// Binary search a sorted list; returns an index
int max(Collection coll)// Find maximum by natural order; min is analogous
int max(Collection coll, Comparator c)// Find maximum with a Comparator; min is analogous
void fill(List list, Object obj)// Fill a list with the specified element
int frequency(Collection c, Object o)// Count occurrences of an element
int indexOfSubList(List list, List target)// Find first matching sublist index, or -1 if absent
boolean replaceAll(List list, Object oldVal, Object newVal)// Replace old values with new values
```

### Synchronized collection wrappers

`Collections` exposes methods such as `synchronizedList()`, `synchronizedSet()`, and `synchronizedMap()`. These wrap an ordinary collection so individual operations synchronize through the returned wrapper.

**Important:** all access should go through the wrapper. Traversal through an iterator, spliterator, or stream generally requires manual synchronization on the wrapper for the duration of the traversal.

These wrappers can be useful, but may become a contention bottleneck. For concurrency-heavy workloads, consider an appropriate collection from `java.util.concurrent` rather than automatically choosing synchronized wrappers.

The commonly used wrapper methods include:

```java
synchronizedCollection(Collection<T>  c) // Return a synchronized Collection wrapper
synchronizedList(List<T> list)// Return a synchronized List wrapper
synchronizedMap(Map<K,V> m) // Return a synchronized Map wrapper
synchronizedSet(Set<T> s) // Return a synchronized Set wrapper
```

<!-- @include: @article-footer.snippet.md -->
