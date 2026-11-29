---
title: "ConcurrentHashMap Source Code Analysis: Java 7 Segments and Java 8 CAS"
description: "ConcurrentHashMap internals in Java 7 and 8: segmented locks, CAS, synchronized buckets, resizing, lookups, and striped counters."
category: Java
tag:
  - Java Collections
head:
  - - meta
    - name: keywords
      content: "ConcurrentHashMap source code,Segment,ReentrantLock,CAS,Java 7,Java 8,CounterCell,concurrent Map"
---

> Original contribution by Mo Du Dai Ma: <https://mp.weixin.qq.com/s/AHWzboztt53ZfFZmsSnMSw>. JavaGuide substantially improved and expanded the original.

This guide follows the HashMap source-code analysis and explains the thread-safe `ConcurrentHashMap` implementation, comparing its underlying structures and synchronization mechanisms across JDK versions.

## 1. ConcurrentHashMap in JDK 7

### 1. Storage structure

![JDK 7 ConcurrentHashMap storage structure](https://oss.javaguide.cn/github/javaguide/java/collection/java7_concurrenthashmap.png)

JDK 7 uses several **segments**. Each `Segment` contains buckets and linked chains much like a small hash table and can resize independently.

The number of segments remains fixed after initialization. The default is 16 segments, allowing updates to different segments to proceed concurrently while writes within any one segment use its lock.

### 2. Initialization

The no-argument constructor delegates to another constructor with default configuration parameters:

```java
    /**
     * Creates a new, empty map with a default initial capacity (16),
     * load factor (0.75) and concurrencyLevel (16).
     */
    public ConcurrentHashMap() {
        this(DEFAULT_INITIAL_CAPACITY, DEFAULT_LOAD_FACTOR, DEFAULT_CONCURRENCY_LEVEL);
    }
```

The constructor uses these three defaults:

```java
    /**
     * Default initial capacity
     */
    static final int DEFAULT_INITIAL_CAPACITY = 16;

    /**
     * Default load factor
     */
    static final float DEFAULT_LOAD_FACTOR = 0.75f;

    /**
     * Default concurrency level
     */
    static final int DEFAULT_CONCURRENCY_LEVEL = 16;
```

The parameterized constructor determines segment count, masks, and initial capacities:

```java
@SuppressWarnings("unchecked")
public ConcurrentHashMap(int initialCapacity,float loadFactor, int concurrencyLevel) {
    // Validate arguments
    if (!(loadFactor > 0) || initialCapacity < 0 || concurrencyLevel <= 0)
        throw new IllegalArgumentException();
    // Cap concurrencyLevel at 65536
    if (concurrencyLevel > MAX_SEGMENTS)
        concurrencyLevel = MAX_SEGMENTS;
    // Find power-of-two sizes best matching arguments
    // Determine the exponent for the power-of-two segment count
    int sshift = 0;
    int ssize = 1;
    // Find the next power of two no less than concurrencyLevel
    while (ssize < concurrencyLevel) {
        ++sshift;
        ssize <<= 1;
    }
    // Save segment bit shift
    this.segmentShift = 32 - sshift;
    // Save segment bit mask
    this.segmentMask = ssize - 1;
    // Determine per-segment capacity
    if (initialCapacity > MAXIMUM_CAPACITY)
        initialCapacity = MAXIMUM_CAPACITY;
    // Initial capacity divided among segments; normally 16 / 16 = 1
    int c = initialCapacity / ssize;
    if (c * ssize < initialCapacity)
        ++c;
    int cap = MIN_SEGMENT_TABLE_CAPACITY;
    // Each Segment needs at least two bucket slots, rounded to a power of two
    while (cap < c)
        cap <<= 1;
    // create segments and segments[0]
    // Allocate the Segment array and initialize its first element
    Segment<K,V> s0 = new Segment<K,V>(loadFactor, (int)(cap * loadFactor),
                         (HashEntry<K,V>[])new HashEntry[cap]);
    Segment<K,V>[] ss = (Segment<K,V>[])new Segment[ssize];
    UNSAFE.putOrderedObject(ss, SBASE, s0); // ordered write of segments[0]
    this.segments = ss;
}
```

The initialization process is:

1. Validate constructor arguments.
2. Clamp the requested `concurrencyLevel` to the supported maximum; the default is 16.
3. Find the smallest power of two at least as large as `concurrencyLevel` for the `segments` array. The default is 16.
4. Compute `segmentShift = 32 - sshift` for extracting the segment index from the hash; its usual default is 28.
5. Compute `segmentMask = ssize - 1`, normally 15.
6. Initialize `segments[0]` with the default configuration: a bucket-array capacity of 2 and load factor 0.75. Other segments can be allocated when first used.

### 3. put()

The insertion method locates the segment for the key, creates the segment if necessary, and delegates to the segment's insertion logic:

```java
/**
 * Maps the specified key to the specified value in this table.
 * Neither the key nor the value can be null.
 *
 * <p> The value can be retrieved by calling the <tt>get</tt> method
 * with a key that is equal to the original key.
 *
 * @param key key with which the specified value is to be associated
 * @param value value to be associated with the specified key
 * @return the previous value associated with <tt>key</tt>, or
 *         <tt>null</tt> if there was no mapping for <tt>key</tt>
 * @throws NullPointerException if the specified key or value is null
 */
public V put(K key, V value) {
    Segment<K,V> s;
    if (value == null)
        throw new NullPointerException();
    int hash = hash(key);
    // Shift the spread hash 28 bits right and mask with segmentMask
    // This selects the high four bits against the mask 1111
    int j = (hash >>> segmentShift) & segmentMask;
    if ((s = (Segment<K,V>)UNSAFE.getObject          // nonvolatile; recheck
         (segments, (j << SSHIFT) + SBASE)) == null) //  in ensureSegment
        // Initialize a segment if the selected slot is null
        s = ensureSegment(j);
    return s.put(key, hash, value, false);
}

/**
 * Returns the segment for the given index, creating it and
 * recording in segment table (via CAS) if not already present.
 *
 * @param k the index
 * @return the segment
 */
@SuppressWarnings("unchecked")
private Segment<K,V> ensureSegment(int k) {
    final Segment<K,V>[] ss = this.segments;
    long u = (k << SSHIFT) + SBASE; // raw offset
    Segment<K,V> seg;
    // Check the target segment slot for null
    if ((seg = (Segment<K,V>)UNSAFE.getObjectVolatile(ss, u)) == null) {
        Segment<K,V> proto = ss[0]; // use segment 0 as prototype
        // Read entry-array capacity from segment zero
        int cap = proto.table.length;
        // Read the shared load factor from segment zero
        float lf = proto.loadFactor;
        // Calculate the resize threshold
        int threshold = (int)(cap * lf);
        // Allocate a HashEntry array with the selected capacity
        HashEntry<K,V>[] tab = (HashEntry<K,V>[])new HashEntry[cap];
        if ((seg = (Segment<K,V>)UNSAFE.getObjectVolatile(ss, u)) == null) { // recheck
            // Check the slot again because another thread may have initialized it
            Segment<K,V> s = new Segment<K,V>(lf, threshold, tab);
            // Spin while the selected segment slot remains null
            while ((seg = (Segment<K,V>)UNSAFE.getObjectVolatile(ss, u))
                   == null) {
                // Publish the segment with CAS; only one thread succeeds
                if (UNSAFE.compareAndSwapObject(ss, u, null, seg = s))
                    break;
            }
        }
    }
    return seg;
}
```

The main steps are:

1. Compute the key's hash and select its segment.
2. If that `Segment` has not been initialized:
   1. Check that the selected slot is still null.
   2. Allocate a `HashEntry` array using the capacity and load factor taken from `segments[0]`.
   3. Recheck the slot, because another thread might have initialized it.
   4. Construct a segment from the new array and settings.
   5. Use CAS to publish it only if the target slot remains empty.
3. Call `Segment.put()` to store or replace the mapping.

Now consider the segment's own `put()` implementation.

```java
final V put(K key, int hash, V value, boolean onlyIfAbsent) {
    // Acquire ReentrantLock or use scanAndLockForPut on contention
    HashEntry<K,V> node = tryLock() ? null : scanAndLockForPut(key, hash, value);
    V oldValue;
    try {
        HashEntry<K,V>[] tab = table;
        // Compute the insertion bucket index
        int index = (tab.length - 1) & hash;
        // Read the entry at the bucket index
        HashEntry<K,V> first = entryAt(tab, index);
        for (HashEntry<K,V> e = first;;) {
            if (e != null) {
                // Find an existing matching key, updating its value when present
                K k;
                if ((k = e.key) == key ||
                    (e.hash == hash && key.equals(k))) {
                    oldValue = e.value;
                    if (!onlyIfAbsent) {
                        e.value = value;
                        ++modCount;
                    }
                    break;
                }
                e = e.next;
            }
            else {
                // Otherwise handle a collision by inserting at the head of the chain
                if (node != null)
                    node.setNext(first);
                else
                    node = new HashEntry<K,V>(hash, key, value, first);
                int c = count + 1;
                // Resize when the new count exceeds the threshold and capacity permits
                if (c > threshold && tab.length < MAXIMUM_CAPACITY)
                    rehash(node);
                else
                    // Publish the new head node, which may point to a chain
                    setEntryAt(tab, index, node);
                ++modCount;
                count = c;
                oldValue = null;
                break;
            }
        }
    } finally {
        unlock();
    }
    return oldValue;
}
```

Because `Segment` extends `ReentrantLock`, it can use an exclusive lock to coordinate writes.

1. Attempt `tryLock()`; on contention, `scanAndLockForPut()` attempts to acquire the lock.
2. Calculate the destination bucket and read its first `HashEntry`.
3. Search the collision chain for the key. If found, replace its value. Otherwise insert a new entry at the head and expand the bucket table if necessary.
4. Return the previous value for an update, or `null` for a new entry.

`scanAndLockForPut()` spins for a bounded number of attempts and then uses blocking lock acquisition. The retry loop can also prepare a candidate entry.

```java
private HashEntry<K,V> scanAndLockForPut(K key, int hash, V value) {
    HashEntry<K,V> first = entryForHash(this, hash);
    HashEntry<K,V> e = first;
    HashEntry<K,V> node = null;
    int retries = -1; // negative while locating node
    // Spin while trying to acquire the lock
    while (!tryLock()) {
        HashEntry<K,V> f; // to recheck first below
        if (retries < 0) {
            if (e == null) {
                if (node == null) // speculatively create node
                    node = new HashEntry<K,V>(hash, key, value, null);
                retries = 0;
            }
            else if (key.equals(e.key))
                retries = 0;
            else
                e = e.next;
        }
        else if (++retries > MAX_SCAN_RETRIES) {
            // After enough attempts, block until the lock is acquired
            lock();
            break;
        }
        else if ((retries & 1) == 0 &&
                 (f = entryForHash(this, hash)) != first) {
            e = first = f; // re-traverse if entry changed
            retries = -1;
        }
    }
    return node;
}

```

### 4. Resizing with rehash()

A segment normally doubles its table capacity when resizing. Based on the relevant hash bit, an old entry either stays in its old bucket or moves to `oldIndex + oldCapacity`.

The implementation reuses some existing entry chains and creates copied nodes for others, using head insertion for the newly built chains.

```java
private void rehash(HashEntry<K,V> node) {
    HashEntry<K,V>[] oldTable = table;
    // Old table capacity
    int oldCapacity = oldTable.length;
    // New capacity is twice the old capacity
    int newCapacity = oldCapacity << 1;
    // New resize threshold
    threshold = (int)(newCapacity * loadFactor);
    // Allocate the new table
    HashEntry<K,V>[] newTable = (HashEntry<K,V>[]) new HashEntry[newCapacity];
    // New index mask after doubling the capacity
    int sizeMask = newCapacity - 1;
    for (int i = 0; i < oldCapacity ; i++) {
        // Traverse the old table
        HashEntry<K,V> e = oldTable[i];
        if (e != null) {
            HashEntry<K,V> next = e.next;
            // Recompute destination: same index or old index plus old capacity
            int idx = e.hash & sizeMask;
            if (next == null)   //  Single node on list
                // Move a single-node bucket directly
                newTable[idx] = e;
            else { // Reuse consecutive sequence at same slot
                // A linked collision chain requires repartitioning
                HashEntry<K,V> lastRun = e;
                int lastIdx = idx;
                // Each node's destination is either the old or shifted bucket
                // The suffix after lastRun shares one destination
                for (HashEntry<K,V> last = next; last != null; last = last.next) {
                    int k = last.hash & sizeMask;
                    if (k != lastIdx) {
                        lastIdx = k;
                        lastRun = last;
                    }
                }
                // Reuse that suffix as a chain in its destination bucket
                newTable[lastIdx] = lastRun;
                // Clone remaining nodes
                for (HashEntry<K,V> p = e; p != lastRun; p = p.next) {
                    // Copy remaining nodes with head insertion
                    V v = p.value;
                    int h = p.hash;
                    int k = h & sizeMask;
                    HashEntry<K,V> n = newTable[k];
                    newTable[k] = new HashEntry<K,V>(h, p.key, v, n);
                }
            }
        }
    }
    // Insert a newly allocated node at the head
    int nodeIndex = node.hash & sizeMask; // add the new node
    node.setNext(newTable[nodeIndex]);
    newTable[nodeIndex] = node;
    table = newTable;
}
```

Two loops optimize the transfer:

1. Find `lastRun`, the first node in a tail sequence that maps to one destination bucket. This suffix can be reused without copying every node.
2. Copy earlier entries into their new buckets, inserting the new nodes at the head of the destination chains.

Why are new nodes sometimes required? A concurrent reader may still be traversing the old buckets. Modifying the old links could corrupt that traversal. The old structure remains intact while readers finish, and unused objects can be reclaimed afterward.

This technique often avoids cloning the majority of nodes for a resize with a typical load factor.

### 5. get()

A lookup generally:

1. Computes the key hash and identifies the segment and bucket.
2. Traverses the entries until the requested key is found or the chain ends.

Reads rely on the collection's memory-visibility mechanisms rather than taking the same exclusive lock used by writers.

```java
public V get(Object key) {
    Segment<K,V> s; // manually integrate access methods to reduce overhead
    HashEntry<K,V>[] tab;
    int h = hash(key);
    long u = (((h >>> segmentShift) & segmentMask) << SSHIFT) + SBASE;
    // Compute the key's bucket position
    if ((s = (Segment<K,V>)UNSAFE.getObjectVolatile(segments, u)) != null &&
        (tab = s.table) != null) {
        for (HashEntry<K,V> e = (HashEntry<K,V>) UNSAFE.getObjectVolatile
                 (tab, ((long)(((tab.length - 1) & h)) << TSHIFT) + TBASE);
             e != null; e = e.next) {
            // Search the linked chain for the matching key and value
            K k;
            if ((k = e.key) == key || (e.hash == h && key.equals(k)))
                return e.value;
        }
    }
    return null;
}
```

## 2. ConcurrentHashMap in JDK 8

Java 8 substantially redesigned `ConcurrentHashMap`.

### 1. Storage structure

![Java 8 ConcurrentHashMap storage structure](https://oss.javaguide.cn/github/javaguide/java/collection/java8_concurrenthashmap.png)

The storage changed from **segment arrays containing hash-entry arrays and linked chains** to a table of `Node` instances. Collisions can be represented by linked lists or red-black tree bins.

Instead of fixed segment locks, writers coordinate using **CAS** and targeted `synchronized` sections on individual bins.

### 2. Initializing the table with initTable()

```java
/**
 * Initializes table, using the size recorded in sizeCtl.
 */
private final Node<K,V>[] initTable() {
    Node<K,V>[] tab; int sc;
    while ((tab = table) == null || tab.length == 0) {
        // If sizeCtl is negative, another thread is initializing the table
        if ((sc = sizeCtl) < 0)
            // Yield the CPU while waiting
            Thread.yield(); // lost initialization race; just spin
        else if (U.compareAndSwapInt(this, SIZECTL, sc, -1)) {
            try {
                if ((tab = table) == null || tab.length == 0) {
                    int n = (sc > 0) ? sc : DEFAULT_CAPACITY;
                    @SuppressWarnings("unchecked")
                    Node<K,V>[] nt = (Node<K,V>[])new Node<?,?>[n];
                    table = tab = nt;
                    sc = n - (n >>> 2);
                }
            } finally {
                sizeCtl = sc;
            }
            break;
        }
    }
    return tab;
}
```

Table initialization uses CAS and a retry loop. A key control variable is `sizeCtl`, whose value describes the current phase:

1. `-1`: initialization is in progress.
2. Other negative values: resizing is in progress, with bits encoding a resize stamp and participating worker count.
3. `0`: the table has not been initialized and default capacity may be used.
4. Positive values: represent an initial capacity before allocation or, once initialized, a resizing threshold.

Threads that observe another initializer may yield or retry instead of attempting to allocate an independent table.

### 3. put()

The JDK 8 insertion path generally follows these steps:

1. Compute the key's hash. `null` keys and values are not allowed.
2. Initialize the table when absent.
3. If the destination bin is empty, attempt a CAS insertion; on failure, retry using its latest contents.
4. If the head is a forwarding node with `MOVED` marker, assist the current resize.
5. If the bin is occupied, synchronize on its head and update the linked chain or tree.
6. For a sufficiently long chain, request treeification. If the table is smaller than the minimum size for treeification, resize first.

### 4. get()

Reads usually avoid bin locks; the source implementation is shown below.

```java
public V put(K key, V value) {
    return putVal(key, value, false);
}

/** Implementation for put and putIfAbsent */
final V putVal(K key, V value, boolean onlyIfAbsent) {
    // Null keys and values are forbidden
    if (key == null || value == null) throw new NullPointerException();
    int hash = spread(key.hashCode());
    int binCount = 0;
    for (Node<K,V>[] tab = table;;) {
        // f is the node at the selected bucket index
        Node<K,V> f; int n, i, fh; // fh stores the target node's hash
        if (tab == null || (n = tab.length) == 0)
            // Initialize an absent table using CAS and retry
            tab = initTable();
        else if ((f = tabAt(tab, i = (n - 1) & hash)) == null) {
            // CAS insert into an empty bucket without acquiring a bin lock
            if (casTabAt(tab, i, null,new Node<K,V>(hash, key, value, null)))
                break;  // no lock when adding to empty bin
        }
        else if ((fh = f.hash) == MOVED)
            tab = helpTransfer(tab, f);
        else {
            V oldVal = null;
            // Use synchronized to protect a nonempty bin update
            synchronized (f) {
                if (tabAt(tab, i) == f) {
                    // Ordinary linked-chain bucket
                    if (fh >= 0) {
                        binCount = 1;
                        // Walk the chain, inserting or updating the key
                        for (Node<K,V> e = f;; ++binCount) {
                            K ek;
                            if (e.hash == hash &&
                                ((ek = e.key) == key ||
                                 (ek != null && key.equals(ek)))) {
                                oldVal = e.val;
                                if (!onlyIfAbsent)
                                    e.val = value;
                                break;
                            }
                            Node<K,V> pred = e;
                            if ((e = e.next) == null) {
                                pred.next = new Node<K,V>(hash, key,
                                                          value, null);
                                break;
                            }
                        }
                    }
                    else if (f instanceof TreeBin) {
                        // Red-black tree bucket
                        Node<K,V> p;
                        binCount = 2;
                        if ((p = ((TreeBin<K,V>)f).putTreeVal(hash, key,
                                                       value)) != null) {
                            oldVal = p.val;
                            if (!onlyIfAbsent)
                                p.val = value;
                        }
                    }
                }
            }
            if (binCount != 0) {
                if (binCount >= TREEIFY_THRESHOLD)
                    treeifyBin(tab, i);
                if (oldVal != null)
                    return oldVal;
                break;
            }
        }
    }
    addCount(1L, binCount);
    return null;
}
```

The lookup behavior depends on the node found at the bucket index. If it matches the requested key, its value is returned immediately. A forwarding or tree node delegates to its specialized search logic, while an ordinary linked chain is traversed to find an equal key.

```java
public V get(Object key) {
    Node<K,V>[] tab; Node<K,V> e, p; int n, eh; K ek;
    // Calculate the bucket index for this key
    int h = spread(key.hashCode());
    if ((tab = table) != null && (n = tab.length) > 0 &&
        (e = tabAt(tab, (n - 1) & h)) != null) {
        // Check whether the first node is the desired key
        if ((eh = e.hash) == h) {
            if ((ek = e.key) == key || (ek != null && key.equals(ek)))
                // If hashes and keys match, return this node's value
                return e.val;
        }
        else if (eh < 0)
            // A negative head hash indicates a forwarding or tree bin node
            return (p = e.find(h, key)) != null ? p.val : null;
        while ((e = e.next) != null) {
            // Otherwise traverse the linked chain
            if (e.hash == h &&
                ((ek = e.key) == key || (ek != null && key.equals(ek))))
                return e.val;
        }
    }
    return null;
}
```

Summary of the `get()` operation:

1. Calculate the key hash and bucket index.
2. If the first node matches the key, return its value.
3. If the head's hash is negative, the bucket may be a forwarding node or tree bin; call its specialized `find()` method.
4. Otherwise traverse the linked nodes.

### 5. Counting elements with size()

Under concurrent updates, it is difficult to maintain an exact instantaneous count without forcing every writer through a single shared counter. JDK 8 uses a distributed-counting design to reduce contention.

#### 5.1 Why use striped counters?

If all writers modify the same shared counter, they contend for a single memory location. Distributing updates across several counters allows threads to update different slots, reducing the bottleneck.

#### 5.2 baseCount and counterCells

Two fields work together:

- **`baseCount`:** primary count, updated using CAS when contention is low.
- **`counterCells`:** optional array of `CounterCell` objects that share the work when threads contend on the base counter.

Each thread's probe value helps select a cell. Cells are not strictly thread-private: multiple writers can select the same slot and contend on its value.

For example, if ten writers insert mappings simultaneously, some may update `baseCount` while others increment separate counter cells. The distribution depends on contention and CAS outcomes.

#### 5.3 How put() updates the count

After inserting a new mapping, `putVal()` can call `addCount(1L, binCount)`.

The algorithm broadly follows these steps:

1. **Try `baseCount`.** When `counterCells` is absent, attempt a CAS increment of the base count.
2. **Use counter cells under contention.** When base CAS fails, or when cells already exist, select a slot using a thread probe and update its value with CAS.
3. **Handle repeated collisions.** The `fullAddCount()` path can initialize new cells, choose another slot, and expand the array. The `cellsBusy` field coordinates certain initialization and resizing operations.

With little contention, the fast path avoids allocating counter cells. With many writers, it spreads updates and reduces interference.

#### 5.4 How sumCount() computes the total

The `sumCount()` method:

1. Reads the value of `baseCount`.
2. Adds each non-null counter cell's value.
3. Returns the accumulated count.

**Caveats:**

- **Weakly consistent observations:** the map is not globally locked during this sum, so concurrent updates can make it an estimate rather than an exact snapshot at one instant.
- **Large maps:** `size()` returns an `int`, saturating at `Integer.MAX_VALUE` when the computed count is larger. `mappingCount()` returns a `long`, but it is also an estimate during concurrent mutation.

## 3. Summary

In **JDK 7**, `ConcurrentHashMap` used fixed `Segment` instances with segment-level locks and bucket arrays. Each segment could resize independently, but the segment count was fixed after initialization.

In **JDK 8**, the implementation uses a `Node` table, CAS, fine-grained `synchronized` sections, and tree bins for large collision chains. Treeification and untreeification thresholds influence when bins change between chains and balanced trees.

Individual map operations can be thread-safe while arbitrary check-then-act sequences remain non-atomic. Prefer compound methods such as `putIfAbsent()`, `compute()`, and `merge()` when their semantics meet the requirement.

<!-- @include: @article-footer.snippet.md -->
