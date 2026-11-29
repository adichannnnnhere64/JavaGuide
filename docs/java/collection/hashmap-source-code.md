---
title: "HashMap Source Code Analysis: Buckets, Trees, put, get, and Resizing"
description: "JDK 7 and 8 HashMap internals: hash spreading, bucket chains, red-black trees, load factor, resizing, and key-value operations."
category: Java
tag:
  - Java Collections
head:
  - - meta
    - name: keywords
      content: "HashMap source code,hash table,red-black tree,separate chaining,hash function,load factor,HashMap resize,hash collisions"
---

<!-- @include: @article-header.snippet.md -->

> Thanks to [changfubai](https://github.com/changfubai) for improvements to the original article.

## Introduction to HashMap

`HashMap` stores key-value associations using a hash table. It implements `Map` and is widely used in Java, but it is **not thread-safe** for unsynchronized concurrent mutations.

It accepts one `null` key and any number of `null` values.

Before JDK 8, buckets primarily contained linked chains of entries. Starting in JDK 8, collision-heavy buckets can be represented by **red-black trees** to improve lookup performance. Treeification normally requires at least eight entries in a bucket and a backing table with at least 64 slots. Smaller tables generally resize first.

The table's normal initial capacity is 16 when first allocated. Its size remains a **power of two**, and growth normally doubles the capacity.

## Underlying data structures

### Before JDK 8

Older `HashMap` implementations used an **array of buckets** with linked-list collision chains. A key's `hashCode()` is transformed by a hash-spreading function. The resulting hash determines a bucket through an operation like `(n - 1) & hash`, where `n` is the table length.

If a bucket already contains entries, the map compares candidate hashes and keys to decide whether to replace an existing value or append a distinct entry.

Hash spreading mixes bits from the original hash code, reducing clustering when keys have poor distributions in some bit positions.

**JDK 8 hash-spreading implementation:**

```java
    static final int hash(Object key) {
      int h;
      // key.hashCode() returns the original hash value
      // ^ denotes bitwise XOR
      // >>> is unsigned right shift, filling high bits with zero
      return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
  }
```

Compare this with the JDK 7 hash-spreading implementation:

```java
static int hash(int h) {
    // This function ensures that hashCodes that differ only by
    // constant multiples at each bit position have a bounded
    // number of collisions (approximately 8 at default load factor).

    h ^= (h >>> 20) ^ (h >>> 12);
    return h ^ (h >>> 7) ^ (h >>> 4);
}
```

JDK 7's hash function mixed bits through more steps than the simplified JDK 8 version. These implementation differences do not, by themselves, establish a meaningful universal performance advantage.

**Separate chaining** resolves collisions by keeping multiple entries in a linked list at the same table index.

![HashMap before JDK 8](https://oss.javaguide.cn/github/javaguide/java/collection/jdk1.7_hashmap.png)

### Since JDK 8

JDK 8 added a tree-based alternative for very long collision chains.

When the number of nodes in a bucket reaches a threshold, `treeifyBin()` decides whether to convert the chain to a red-black tree or resize the table. If table capacity is below 64, resizing usually takes precedence to redistribute the entries.

![HashMap since JDK 8](https://oss.javaguide.cn/github/javaguide/java/collection/jdk1.8_hashmap.png)

**Important class fields:**

```java
public class HashMap<K,V> extends AbstractMap<K,V> implements Map<K,V>, Cloneable, Serializable {
    // Serialization version ID
    private static final long serialVersionUID = 362498820763181265L;
    // Default initial table capacity: 16
    static final int DEFAULT_INITIAL_CAPACITY = 1 << 4;
    // Maximum table capacity
    static final int MAXIMUM_CAPACITY = 1 << 30;
    // Default load factor
    static final float DEFAULT_LOAD_FACTOR = 0.75f;
    // Treeify buckets with enough nodes
    static final int TREEIFY_THRESHOLD = 8;
    // Untreeify a small tree bin into a linked chain
    static final int UNTREEIFY_THRESHOLD = 6;
    // Minimum table capacity required for treeification
    static final int MIN_TREEIFY_CAPACITY = 64;
    // Backing table of buckets; capacity is a power of two
    transient Node<k,v>[] table;
    // Collection view containing all key-value entries
    transient Set<map.entry<k,v>> entrySet;
    // Number of mappings, not the table length
    transient int size;
    // Count of structural map modifications
    transient int modCount;
    // Resize threshold, normally capacity times load factor
    int threshold;
    // Load factor
    final float loadFactor;
}
```

- **`loadFactor`:** controls the trade-off between table memory use and expected bucket density. A larger factor tends to make buckets more crowded before resizing. A smaller factor usually allocates more capacity for the same number of entries. The default **0.75** balances memory use and lookup performance in typical workloads.

  For example, a table with capacity 16 and load factor 0.75 has a threshold of 12 entries. A new insertion that raises the size beyond that threshold can trigger resizing, which allocates a new table and redistributes entries.

- **`threshold`:** once the table is initialized, the resize threshold is normally `capacity * loadFactor` (rounded according to the implementation's integer arithmetic). Before the first allocation, the field may instead temporarily hold a proposed capacity.

**The `Node` class:**

```java
// Implements Map.Entry<K,V>
static class Node<K,V> implements Map.Entry<K,V> {
       final int hash; // Spread hash value used to compare candidate entries
       final K key; // Entry key
       V value; // Entry value
       // Reference to the next node in a collision chain
       Node<K,V> next;
       Node(int hash, K key, V value, Node<K,V> next) {
            this.hash = hash;
            this.key = key;
            this.value = value;
            this.next = next;
        }
        public final K getKey()        { return key; }
        public final V getValue()      { return value; }
        public final String toString() { return key + "=" + value; }
        // Override hashCode()
        public final int hashCode() {
            return Objects.hashCode(key) ^ Objects.hashCode(value);
        }

        public final V setValue(V newValue) {
            V oldValue = value;
            value = newValue;
            return oldValue;
        }
        // Override equals()
        public final boolean equals(Object o) {
            if (o == this)
                return true;
            if (o instanceof Map.Entry) {
                Map.Entry<?,?> e = (Map.Entry<?,?>)o;
                if (Objects.equals(key, e.getKey()) &&
                    Objects.equals(value, e.getValue()))
                    return true;
            }
            return false;
        }
}
```

**The red-black tree node class:**

```java
static final class TreeNode<K,V> extends LinkedHashMap.Entry<K,V> {
        TreeNode<K,V> parent;  // Parent node
        TreeNode<K,V> left;    // Left child
        TreeNode<K,V> right;   // Right child
        TreeNode<K,V> prev;    // needed to unlink next upon deletion
        boolean red;           // Red-black color flag
        TreeNode(int hash, K key, V val, Node<K,V> next) {
            super(hash, key, val, next);
        }
        // Return the root of the tree
        final TreeNode<K,V> root() {
            for (TreeNode<K,V> r = this, p;;) {
                if ((p = r.parent) == null)
                    return r;
                r = p;
       }
```

## HashMap source code analysis

### Constructors

The JDK 8 implementation includes four constructors for default settings, an initial capacity, an initial capacity and load factor, or copying an existing `Map`.

```java
    // Default constructor
    public HashMap() {
        this.loadFactor = DEFAULT_LOAD_FACTOR; // all   other fields defaulted
     }

     // Constructor copying another Map
     public HashMap(Map<? extends K, ? extends V> m) {
         this.loadFactor = DEFAULT_LOAD_FACTOR;
         putMapEntries(m, false); // Implemented below
     }

     // Constructor accepting initial capacity
     public HashMap(int initialCapacity) {
         this(initialCapacity, DEFAULT_LOAD_FACTOR);
     }

     // Constructor accepting initial capacity and load factor
     public HashMap(int initialCapacity, float loadFactor) {
         if (initialCapacity < 0)
             throw new IllegalArgumentException("Illegal initial capacity: " + initialCapacity);
         if (initialCapacity > MAXIMUM_CAPACITY)
             initialCapacity = MAXIMUM_CAPACITY;
         if (loadFactor <= 0 || Float.isNaN(loadFactor))
             throw new IllegalArgumentException("Illegal load factor: " + loadFactor);
         this.loadFactor = loadFactor;
         // Temporarily store the proposed table capacity in threshold; resize() will allocate the table
         this.threshold = tableSizeFor(initialCapacity);
     }
```

> **Important:** the `initialCapacity` argument is not necessarily the allocated array length. `tableSizeFor()` rounds a positive requested size up to a power of two and stores it temporarily in `threshold`. The backing `table` is usually allocated lazily by `resize()` during the first insertion.
>
> For example, `initialCapacity = 9` produces a table length of 16 when initialized.

**The `putMapEntries()` method:**

```java
final void putMapEntries(Map<? extends K, ? extends V> m, boolean evict) {
    int s = m.size();
    if (s > 0) {
        // Check whether the backing table has been initialized
        if (table == null) { // pre-size
            /*
             * An uninitialized table uses the source map size and load factor to estimate capacity.
             * ft approximates the minimum table length needed to hold the mappings.
             */
            float ft = ((float)s / loadFactor) + 1.0F;
            int t = ((ft < (float)MAXIMUM_CAPACITY) ?
                    (int)ft : MAXIMUM_CAPACITY);
            /*
             * The threshold temporarily stores the initial table capacity before allocation.
             * Round the required capacity up to a suitable power of two when necessary.
             * This is the proposed capacity, not yet the actual resize threshold.
             */
            if (t > threshold)
                threshold = tableSizeFor(t);
        }
        // If the initialized table would exceed the threshold, resize it
        else if (s > threshold)
            resize();
        // Insert source entries; putVal() can initialize or resize the table
        for (Map.Entry<? extends K, ? extends V> e : m.entrySet()) {
            K key = e.getKey();
            V value = e.getValue();
            putVal(hash(key), key, value, false, evict);
        }
    }
}
```

### The put() method

The public `put()` method delegates insertion to the internal `putVal()` method, which handles collision resolution and updates.

**The main cases in `putVal()` are:**

1. If the target bucket is empty, create a new node and place it there.
2. Otherwise compare the new key against the existing node. If it matches, replace the value. If the bucket contains a tree, insert or update through the tree. Otherwise traverse the linked chain and append the new node at its tail when no equal key is found.

![HashMap put operation](https://oss.javaguide.cn/github/javaguide/database/sql/put.png)

```java
public V put(K key, V value) {
    return putVal(hash(key), key, value, false, true);
}

final V putVal(int hash, K key, V value, boolean onlyIfAbsent,
                   boolean evict) {
    Node<K,V>[] tab; Node<K,V> p; int n, i;
    // Initialize or resize an absent/empty table
    if ((tab = table) == null || (n = tab.length) == 0)
        n = (tab = resize()).length;
    // Select the bucket using (n - 1) & hash; create a node if it is empty
    if ((p = tab[i = (n - 1) & hash]) == null)
        tab[i] = newNode(hash, key, value, null);
    // Handle a collision in an occupied bucket
    else {
        Node<K,V> e; K k;
        // Quickly check whether the first node has an equal key
        if (p.hash == hash &&
            ((k = p.key) == key || (key != null && key.equals(k))))
                e = p;
        // Determine whether the bucket contains a tree
        else if (p instanceof TreeNode)
            // Insert or update an element in the tree
            e = ((TreeNode<K,V>)p).putTreeVal(this, tab, hash, key, value);
        // Otherwise this bucket uses a linked chain
        else {
            // Traverse to the end of the collision chain
            for (int binCount = 0; ; ++binCount) {
                // Reached the end of the chain
                if ((e = p.next) == null) {
                    // Append a new node at the tail
                    p.next = newNode(hash, key, value, null);
                    // Request treeification when the bucket length reaches the threshold
                    // treeifyBin() may choose resizing instead of treeification
                    // Convert to a tree only when table capacity is at least 64
                    if (binCount >= TREEIFY_THRESHOLD - 1) // -1 for 1st
                        treeifyBin(tab, hash);
                    // Exit the loop
                    break;
                }
                // Compare a chain node's key with the inserted key
                if (e.hash == hash &&
                    ((k = e.key) == key || (key != null && key.equals(k))))
                    // Matching key found; exit the loop
                    break;
                // Advance through collision-chain nodes
                p = e;
            }
        }
        // An existing mapping with the same hash and key was found
        if (e != null) {
            // Save the previous value
            V oldValue = e.value;
            // Replace unless onlyIfAbsent is true and an old value exists
            if (!onlyIfAbsent || oldValue == null)
                // Assign the new value
                e.value = value;
            // Access callback
            afterNodeAccess(e);
            // Return the previous value
            return oldValue;
        }
    }
    // Structural modification
    ++modCount;
    // Grow if the number of entries exceeds the threshold
    if (++size > threshold)
        resize();
    // Insertion callback
    afterNodeInsertion(evict);
    return null;
}
```

**Compare the older JDK 7 put implementation:**

1. An empty bucket receives the new entry.
2. For an occupied bucket, the implementation examines the chain for a matching key and replaces the value if found. Otherwise, the older implementation typically inserted a new entry at the **head** of the chain rather than the tail.

```java
public V put(K key, V value)
    if (table == EMPTY_TABLE) {
    inflateTable(threshold);
}
    if (key == null)
        return putForNullKey(value);
    int hash = hash(key);
    int i = indexFor(hash, table.length);
    for (Entry<K,V> e = table[i]; e != null; e = e.next) { // Traverse first
        Object k;
        if (e.hash == hash && ((k = e.key) == key || key.equals(k))) {
            V oldValue = e.value;
            e.value = value;
            e.recordAccess(this);
            return oldValue;
        }
    }

    modCount++;
    addEntry(hash, key, value, i);  // Then insert the entry
    return null;
}
```

### The get() method

```java
public V get(Object key) {
    Node<K,V> e;
    return (e = getNode(hash(key), key)) == null ? null : e.value;
}

final Node<K,V> getNode(int hash, Object key) {
    Node<K,V>[] tab; Node<K,V> first, e; int n; K k;
    if ((tab = table) != null && (n = tab.length) > 0 &&
        (first = tab[(n - 1) & hash]) != null) {
        // The first bucket entry matches
        if (first.hash == hash && // always check first node
            ((k = first.key) == key || (key != null && key.equals(k))))
            return first;
        // The bucket contains more than one node
        if ((e = first.next) != null) {
            // Look up the entry in the tree
            if (first instanceof TreeNode)
                return ((TreeNode<K,V>)first).getTreeNode(hash, key);
            // Search the linked collision chain
            do {
                if (e.hash == hash &&
                    ((k = e.key) == key || (key != null && key.equals(k))))
                    return e;
            } while ((e = e.next) != null);
        }
    }
    return null;
}
```

### The resize() method

Resizing allocates a new table and redistributes the existing entries. In JDK 8, it can use previously computed hashes and the old capacity to determine whether an entry stays at its old index or moves to that index plus the old capacity.

Both the initial table allocation and subsequent table growth go through `resize()` in this implementation. Repeated resizing can be costly; if you know the approximate number of entries in advance, specify an appropriate initial capacity.

```java
final Node<K,V>[] resize() {
    Node<K,V>[] oldTab = table;
    int oldCap = (oldTab == null) ? 0 : oldTab.length;
    int oldThr = threshold;
    int newCap, newThr = 0;
    if (oldCap > 0) {
        // At maximum table capacity, do not expand further
        if (oldCap >= MAXIMUM_CAPACITY) {
            threshold = Integer.MAX_VALUE;
            return oldTab;
        }
        // Below maximum, double the old capacity
        else if ((newCap = oldCap << 1) < MAXIMUM_CAPACITY && oldCap >= DEFAULT_INITIAL_CAPACITY)
            newThr = oldThr << 1; // double threshold
    }
    else if (oldThr > 0) // initial capacity was placed in threshold
        // During first allocation, threshold contains the requested capacity
        newCap = oldThr;
    else {
        // Default-constructed map: initialize capacity and threshold
        newCap = DEFAULT_INITIAL_CAPACITY;
        newThr = (int)(DEFAULT_LOAD_FACTOR * DEFAULT_INITIAL_CAPACITY);
    }
    if (newThr == 0) {
        // Determine initial threshold based on requested capacity or load factor
    	// Or adjust the resize threshold for a small table
        float ft = (float)newCap * loadFactor;
        newThr = (newCap < MAXIMUM_CAPACITY && ft < (float)MAXIMUM_CAPACITY ? (int)ft : Integer.MAX_VALUE);
    }
    threshold = newThr;
    @SuppressWarnings({"rawtypes","unchecked"})
        Node<K,V>[] newTab = (Node<K,V>[])new Node[newCap];
    table = newTab;
    if (oldTab != null) {
        // Transfer entries to the new table
        for (int j = 0; j < oldCap; ++j) {
            Node<K,V> e;
            if ((e = oldTab[j]) != null) {
                oldTab[j] = null;
                if (e.next == null)
                    // A single node can be moved directly to its new bucket index
                    newTab[e.hash & (newCap - 1)] = e;
                else if (e instanceof TreeNode)
                    // Split tree nodes into low/high groups; small groups may become chains
                    // Larger groups remain tree bins
                    ((TreeNode<K,V>)e).split(this, newTab, j, oldCap);
                else {
                    Node<K,V> loHead = null, loTail = null;
                    Node<K,V> hiHead = null, hiTail = null;
                    Node<K,V> next;
                    do {
                        next = e.next;
                        // Entry remains at the old index
                        if ((e.hash & oldCap) == 0) {
                            if (loTail == null)
                                loHead = e;
                            else
                                loTail.next = e;
                            loTail = e;
                        }
                        // Entry moves to old index + oldCapacity
                        else {
                            if (hiTail == null)
                                hiHead = e;
                            else
                                hiTail.next = e;
                            hiTail = e;
                        }
                    } while ((e = next) != null);
                    // Attach low group to its bucket
                    if (loTail != null) {
                        loTail.next = null;
                        newTab[j] = loHead;
                    }
                    // Attach high group to its bucket
                    if (hiTail != null) {
                        hiTail.next = null;
                        newTab[j + oldCap] = hiHead;
                    }
                }
            }
        }
    }
    return newTab;
}
```

## Testing common HashMap methods

```java
package map;

import java.util.Collection;
import java.util.HashMap;
import java.util.Set;

public class HashMapDemo {

    public static void main(String[] args) {
        HashMap<String, String> map = new HashMap<String, String>();
        // Keys are unique; values may be duplicated
        map.put("san", "Zhang San");
        map.put("si", "Li Si");
        map.put("wu", "Wang Wu");
        map.put("wang", "Wang");
        map.put("wang", "Wang 2"); // Replaces the previous value
        map.put("lao", "Wang");
        System.out.println("-------Print HashMap directly:-------");
        System.out.println(map);
        /**
         * Traverse the HashMap
         */
        // 1. Retrieve all keys
        System.out.println("-------Iterate over keys:------");
        Set<String> keys = map.keySet();
        for (String key : keys) {
            System.out.print(key+"  ");
        }
        System.out.println(); // Newline
        // 2. Retrieve all values
        System.out.println("-------Iterate over values:------");
        Collection<String> values = map.values();
        for (String value : values) {
            System.out.print(value+"  ");
        }
        System.out.println(); // Newline
        // 3. Retrieve keys together with their corresponding values
        System.out.println("-------Iterate over entries:-------");
        Set<String> keys2 = map.keySet();
        for (String key : keys2) {
            System.out.print(key + "：" + map.get(key)+"   ");

        }
        /**
         * If both keys and values are needed, entrySet() is usually preferable.
         * Iterating keySet() and calling get(key) can perform extra lookups.
         */
        // put(key, value) stores mappings in internal entry nodes
        // Entries reside in the table's buckets
        // Retrieve key-value pairs by iterating through entrySet()
        // Use getKey() and getValue() to access each mapping
        Set<java.util.Map.Entry<String, String>> entrys = map.entrySet();
        for (java.util.Map.Entry<String, String> entry : entrys) {
            System.out.println(entry.getKey() + "--" + entry.getValue());
        }

        /**
         * Other commonly used HashMap methods
         */
        System.out.println("after map.size()："+map.size());
        System.out.println("after map.isEmpty()："+map.isEmpty());
        System.out.println(map.remove("san"));
        System.out.println("after map.remove()："+map);
        System.out.println("after map.get(si)："+map.get("si"));
        System.out.println("after map.containsKey(si)："+map.containsKey("si"));
        System.out.println("after containsValue(Li Si): " + map.containsValue("Li Si"));
        System.out.println(map.replace("si", "Li Si 2"));
        System.out.println("after map.replace(si, Li Si 2): " + map);
    }

}
```

<!-- @include: @article-footer.snippet.md -->
