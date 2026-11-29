---
title: "ArrayList Source Code Analysis"
description: "How Java ArrayList works internally: array-backed storage, capacity growth, RandomAccess, shallow cloning, serialization, and performance trade-offs."
category: Java
tag:
  - Java Collections
head:
  - - meta
    - name: keywords
      content: "ArrayList source code,ArrayList capacity growth,dynamic arrays,RandomAccess,ArrayList serialization,Vector comparison"
---

## Introduction to ArrayList

`ArrayList` is a resizable array-backed implementation of Java's `List` interface. Unlike a built-in Java array, its capacity can grow as elements are added. When many items will be inserted, calling `ensureCapacity()` beforehand can reduce the number of array reallocations.

`ArrayList` extends `AbstractList` and implements `List`, `RandomAccess`, `Cloneable`, and `java.io.Serializable`.

```java

public class ArrayList<E> extends AbstractList<E>
        implements List<E>, RandomAccess, Cloneable, java.io.Serializable{

  }
```

- **`List`:** provides ordered, indexed operations such as retrieval, insertion, and removal.
- **`RandomAccess`:** a marker indicating that indexed element retrieval is usually efficient. `ArrayList.get(index)` accesses its backing array in O(1) time.
- **`Cloneable`:** supports `clone()`. The result is a **shallow copy**: the backing array is copied, but the objects stored in it are shared.
- **`Serializable`:** permits instances to participate in Java object serialization under the usual requirements for contained objects.

![ArrayList class diagram](https://oss.javaguide.cn/github/javaguide/java/collection/arraylist-class-diagram.png)

### ArrayList versus Vector (historical context)

- **`ArrayList`:** the typical resizable-array list, which does not synchronize its methods by default.
- **`Vector`:** an older resizable-array list with synchronized individual operations. Synchronizing each call does not automatically make multi-step operations atomic.

### Can ArrayList contain null?

Yes. `ArrayList` accepts `null` elements. Whether to use null intentionally depends on the application; unexpected nulls can lead to `NullPointerException` and less maintainable code.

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

### ArrayList versus LinkedList

- **Thread safety:** neither is synchronized by default.
- **Data structure:** `ArrayList` stores element references in a resizable `Object[]` array; `LinkedList` stores doubly linked nodes.
- **Insertion and removal:**
  - `ArrayList.add(E)` appends in amortized O(1) time. Inserting or removing at an arbitrary index generally costs O(n) because later elements must be shifted.
  - `LinkedList` inserts/removes at either end in O(1), but locating an arbitrary index requires O(n) traversal before changing links.
- **Random access:** `ArrayList.get(index)` is O(1), whereas `LinkedList.get(index)` is O(n) for arbitrary indexes.
- **Memory use:** `ArrayList` can retain unused backing-array capacity; `LinkedList` uses additional objects and predecessor/successor references for every element.

## Reading the ArrayList source code

The following excerpts illustrate **JDK 8**. Method structure and capacity-management details may differ in later JDK releases.

```java
public class ArrayList<E> extends AbstractList<E>
        implements List<E>, RandomAccess, Cloneable, java.io.Serializable {
    private static final long serialVersionUID = 8683452581122892189L;

    /**
     * Default initial capacity
     */
    private static final int DEFAULT_CAPACITY = 10;

    /**
     * Empty array used for empty instances
     */
    private static final Object[] EMPTY_ELEMENTDATA = {};

    // Shared empty array for default-capacity instances.
    // Distinct from EMPTY_ELEMENTDATA so first insertion can choose the default capacity.
    private static final Object[] DEFAULTCAPACITY_EMPTY_ELEMENTDATA = {};

    /**
     * Backing array containing ArrayList elements
     */
    transient Object[] elementData; // non-private to simplify nested class access

    /**
     * Number of elements in the ArrayList
     */
    private int size;

    /**
     * Constructor accepting an explicitly requested initial capacity
     */
    public ArrayList(int initialCapacity) {
        if (initialCapacity > 0) {
            // Allocate an array when the requested capacity is positive
            this.elementData = new Object[initialCapacity];
        } else if (initialCapacity == 0) {
            // Use the shared empty array when capacity is zero
            this.elementData = EMPTY_ELEMENTDATA;
        } else {
            // Reject a negative capacity
            throw new IllegalArgumentException("Illegal Capacity: " +
                    initialCapacity);
        }
    }

    /**
     * Default no-argument constructor
     * Defer allocating ten slots until the first element is inserted
     */
    public ArrayList() {
        this.elementData = DEFAULTCAPACITY_EMPTY_ELEMENTDATA;
    }

    /**
     * Construct a list containing source collection elements in iteration order
     */
    public ArrayList(Collection<? extends E> c) {
        // Convert the collection to an array
        elementData = c.toArray();
        // Check whether the resulting array is nonempty
        if ((size = elementData.length) != 0) {
            // The source array might not have Object[] as its runtime type
            if (elementData.getClass() != Object[].class)
                // Copy it into a proper Object[] backing array
                elementData = Arrays.copyOf(elementData, size, Object[].class);
        } else {
            // For an empty collection, use the shared empty array
            this.elementData = EMPTY_ELEMENTDATA;
        }
    }

    /**
     * Trim capacity to the current number of elements to reduce unused storage
     */
    public void trimToSize() {
        modCount++;
        if (size < elementData.length) {
            elementData = (size == 0)
                    ? EMPTY_ELEMENTDATA
                    : Arrays.copyOf(elementData, size);
        }
    }
// ArrayList capacity-growth implementation follows
// Growing by more than one slot amortizes allocation costs.
// Otherwise repeated insertions would repeatedly copy the entire array.

    /**
     * Ensure the instance can hold at least the specified number of elements
     *
     * @param minCapacity required minimum capacity
     */
    public void ensureCapacity(int minCapacity) {
        // For other arrays, no minimum expansion threshold applies.
        // For the default empty array, use the default capacity threshold.
        int minExpand = (elementData != DEFAULTCAPACITY_EMPTY_ELEMENTDATA)
                // A non-default array can grow from any needed size
                ? 0
                // The default empty array normally expands to DEFAULT_CAPACITY
                : DEFAULT_CAPACITY;

        // Grow only if the requested capacity exceeds the threshold
        if (minCapacity > minExpand) {
            // Ensure the backing array can hold the requested minimum
            ensureExplicitCapacity(minCapacity);
        }
    }


    // Calculate the capacity needed given the current backing array
    private static int calculateCapacity(Object[] elementData, int minCapacity) {
        // For the default empty array, choose the greater of ten and the requested size
        if (elementData == DEFAULTCAPACITY_EMPTY_ELEMENTDATA) {
            return Math.max(DEFAULT_CAPACITY, minCapacity);
        }
        // Otherwise return the requested minimum
        return minCapacity;
    }

    // Ensure internal storage can hold the requested minimum
    private void ensureCapacityInternal(int minCapacity) {
        ensureExplicitCapacity(calculateCapacity(elementData, minCapacity));
    }

    // Check whether additional capacity is required
    private void ensureExplicitCapacity(int minCapacity) {
        modCount++;
        // overflow-conscious code
        if (minCapacity - elementData.length > 0)
            // Expand the array using grow() when required
            grow(minCapacity);
    }

    /**
     * Soft maximum array size to allocate
     */
    private static final int MAX_ARRAY_SIZE = Integer.MAX_VALUE - 8;

    /**
     * Core ArrayList capacity-growth method
     */
    private void grow(int minCapacity) {
        // oldCapacity is the old array size; newCapacity is the proposed new size
        int oldCapacity = elementData.length;
        // Shifting oldCapacity right by one divides a nonnegative integer by two
        // Add half the old capacity to grow by approximately 50%
        int newCapacity = oldCapacity + (oldCapacity >> 1);
        // If that is insufficient, use the required minimum capacity
        if (newCapacity - minCapacity < 0)
            newCapacity = minCapacity;
        // Then check whether the proposed capacity exceeds MAX_ARRAY_SIZE
        // If so, compare the minimum with MAX_ARRAY_SIZE via hugeCapacity()
        // Choose Integer.MAX_VALUE when necessary, otherwise MAX_ARRAY_SIZE
        if (newCapacity - MAX_ARRAY_SIZE > 0)
            newCapacity = hugeCapacity(minCapacity);
        // minCapacity is usually close to size, so this is a win:
        elementData = Arrays.copyOf(elementData, newCapacity);
    }

    // Compare minCapacity with MAX_ARRAY_SIZE
    private static int hugeCapacity(int minCapacity) {
        if (minCapacity < 0) // overflow
            throw new OutOfMemoryError();
        return (minCapacity > MAX_ARRAY_SIZE) ?
                Integer.MAX_VALUE :
                MAX_ARRAY_SIZE;
    }

    /**
     * Return the number of elements in this list
     */
    public int size() {
        return size;
    }

    /**
     * Return true if the list is empty
     */
    public boolean isEmpty() {
        // Compare values with ==; = would be assignment
        return size == 0;
    }

    /**
     * Return true if the list contains the specified element
     */
    public boolean contains(Object o) {
        // indexOf returns the first matching index, or -1 if not found
        return indexOf(o) >= 0;
    }

    /**
     * Return the first index of the element, or -1 if absent
     */
    public int indexOf(Object o) {
        if (o == null) {
            for (int i = 0; i < size; i++)
                if (elementData[i] == null)
                    return i;
        } else {
            for (int i = 0; i < size; i++)
                // Compare elements using equals()
                if (o.equals(elementData[i]))
                    return i;
        }
        return -1;
    }

    /**
     * Return the last index of the element, or -1 if absent
     */
    public int lastIndexOf(Object o) {
        if (o == null) {
            for (int i = size - 1; i >= 0; i--)
                if (elementData[i] == null)
                    return i;
        } else {
            for (int i = size - 1; i >= 0; i--)
                if (o.equals(elementData[i]))
                    return i;
        }
        return -1;
    }

    /**
     * Return a shallow copy of this ArrayList; elements themselves are shared
     */
    public Object clone() {
        try {
            ArrayList<?> v = (ArrayList<?>) super.clone();
            // Copy element references into a separate array
            v.elementData = Arrays.copyOf(elementData, size);
            v.modCount = 0;
            return v;
        } catch (CloneNotSupportedException e) {
            // Should not occur because this class implements Cloneable
            throw new InternalError(e);
        }
    }

    /**
     * Return an array of all elements in encounter order
     * The list does not retain a reference to the returned array
     * Therefore the method must allocate a new array
     * The caller may freely modify the returned array's slots
     * Mutable objects referenced by the elements are still shared
     * This method bridges collection-based and array-based APIs
     */
    public Object[] toArray() {
        return Arrays.copyOf(elementData, size);
    }

    /**
     * Return all elements in encounter order in an array
     * The runtime component type is based on the supplied array
     * Allocate a new array if the supplied array is too small
     * If the supplied array is larger, set the first unused slot to null
     * This can also mark the logical end when the list has no null elements
     */
    @SuppressWarnings("unchecked")
    public <T> T[] toArray(T[] a) {
        if (a.length < size)
            // Allocate a new array of the requested runtime component type
            return (T[]) Arrays.copyOf(elementData, size, a.getClass());
        // Copy the elements into the provided destination array
        System.arraycopy(elementData, 0, a, 0, size);
        if (a.length > size)
            a[size] = null;
        return a;
    }

    // Positional Access Operations

    @SuppressWarnings("unchecked")
    E elementData(int index) {
        return (E) elementData[index];
    }

    /**
     * Return the element at the specified index
     */
    public E get(int index) {
        rangeCheck(index);

        return elementData(index);
    }

    /**
     * Replace the element at the specified index
     */
    public E set(int index, E element) {
        // Check bounds for index
        rangeCheck(index);

        E oldValue = elementData(index);
        elementData[index] = element;
        // Return the previous element at this index
        return oldValue;
    }

    /**
     * Append the specified element to the end of this list
     */
    public boolean add(E e) {
        ensureCapacityInternal(size + 1);  // Increments modCount!!
        // Append by assigning to the next slot in the backing array
        elementData[size++] = e;
        return true;
    }

    /**
     * Insert the specified element at an index
     * Check bounds, then ensure enough backing-array capacity
     * Shift later elements right, insert the element, then increment size
     */
    public void add(int index, E element) {
        rangeCheckForAdd(index);

        ensureCapacityInternal(size + 1);  // Increments modCount!!
        // arraycopy can shift ranges within the same array
        System.arraycopy(elementData, index, elementData, index + 1,
                size - index);
        elementData[index] = element;
        size++;
    }

    /**
     * Remove the element at the index, shifting later elements left
     */
    public E remove(int index) {
        rangeCheck(index);

        modCount++;
        E oldValue = elementData(index);

        int numMoved = size - index - 1;
        if (numMoved > 0)
            System.arraycopy(elementData, index + 1, elementData, index,
                    numMoved);
        elementData[--size] = null; // clear to let GC do its work
        // Return the removed element
        return oldValue;
    }

    /**
     * Remove the first matching element, if it exists
     * Return true when an element was removed
     */
    public boolean remove(Object o) {
        if (o == null) {
            for (int index = 0; index < size; index++)
                if (elementData[index] == null) {
                    fastRemove(index);
                    return true;
                }
        } else {
            for (int index = 0; index < size; index++)
                if (o.equals(elementData[index])) {
                    fastRemove(index);
                    return true;
                }
        }
        return false;
    }

    /*
     * Private removal skips bounds checks and does not return the removed value
     */
    private void fastRemove(int index) {
        modCount++;
        int numMoved = size - index - 1;
        if (numMoved > 0)
            System.arraycopy(elementData, index + 1, elementData, index,
                    numMoved);
        elementData[--size] = null; // Clear the vacated slot to permit garbage collection
    }

    /**
     * Remove every element from this list
     */
    public void clear() {
        modCount++;

        // Clear references in the array so their objects can be collected
        for (int i = 0; i < size; i++)
            elementData[i] = null;

        size = 0;
    }

    /**
     * Append all source collection elements in iteration order
     */
    public boolean addAll(Collection<? extends E> c) {
        Object[] a = c.toArray();
        int numNew = a.length;
        ensureCapacityInternal(size + numNew);  // Increments modCount
        System.arraycopy(a, 0, elementData, size, numNew);
        size += numNew;
        return numNew != 0;
    }

    /**
     * Insert all source collection elements starting at an index
     */
    public boolean addAll(int index, Collection<? extends E> c) {
        rangeCheckForAdd(index);

        Object[] a = c.toArray();
        int numNew = a.length;
        ensureCapacityInternal(size + numNew);  // Increments modCount

        int numMoved = size - index;
        if (numMoved > 0)
            System.arraycopy(elementData, index, elementData, index + numNew,
                    numMoved);

        System.arraycopy(a, 0, elementData, index, numNew);
        size += numNew;
        return numNew != 0;
    }

    /**
     * Remove elements in the half-open range [fromIndex, toIndex)
     * Shift any later elements left to close the gap
     */
    protected void removeRange(int fromIndex, int toIndex) {
        modCount++;
        int numMoved = size - toIndex;
        System.arraycopy(elementData, toIndex, elementData, fromIndex,
                numMoved);

        // clear to let GC do its work
        int newSize = size - (toIndex - fromIndex);
        for (int i = newSize; i < size; i++) {
            elementData[i] = null;
        }
        size = newSize;
    }

    /**
     * Check whether the index is within the allowed bounds
     */
    private void rangeCheck(int index) {
        if (index >= size)
            throw new IndexOutOfBoundsException(outOfBoundsMsg(index));
    }

    /**
     * Bounds-checking variant used by add() and addAll()
     */
    private void rangeCheckForAdd(int index) {
        if (index > size || index < 0)
            throw new IndexOutOfBoundsException(outOfBoundsMsg(index));
    }

    /**
     * Build the detail message for IndexOutOfBoundsException
     */
    private String outOfBoundsMsg(int index) {
        return "Index: " + index + ", Size: " + size;
    }

    /**
     * Remove all elements also found in the supplied collection
     */
    public boolean removeAll(Collection<?> c) {
        Objects.requireNonNull(c);
        // Return true if the list changed
        return batchRemove(c, false);
    }

    /**
     * Retain only elements that are also in the supplied collection
     * Remove elements not present in the supplied collection
     */
    public boolean retainAll(Collection<?> c) {
        Objects.requireNonNull(c);
        return batchRemove(c, true);
    }


    /**
     * Return a ListIterator starting at the specified position
     * next() begins at index; previous() begins at index - 1
     * The iterator uses best-effort fail-fast modification detection
     */
    public ListIterator<E> listIterator(int index) {
        if (index < 0 || index > size)
            throw new IndexOutOfBoundsException("Index: " + index);
        return new ListItr(index);
    }

    /**
     * Return a ListIterator starting from the beginning
     * The iterator uses best-effort fail-fast modification detection
     */
    public ListIterator<E> listIterator() {
        return new ListItr(0);
    }

    /**
     * Return an iterator over the list in element order
     * The iterator uses best-effort fail-fast modification detection
     */
    public Iterator<E> iterator() {
        return new Itr();
    }
```

## ArrayList capacity-growth mechanism

### Starting with ArrayList constructors

`ArrayList` offers three constructors: a no-argument constructor, one that accepts an initial capacity, and one that copies an existing collection. The following source is from **JDK 8**:

```java
/**
 * Default initial capacity
 */
private static final int DEFAULT_CAPACITY = 10;

private static final Object[] DEFAULTCAPACITY_EMPTY_ELEMENTDATA = {};

/**
 * The default constructor starts with an empty array and grows on first insertion
 */
public ArrayList() {
    this.elementData = DEFAULTCAPACITY_EMPTY_ELEMENTDATA;
}

/**
 * Constructor accepting an explicitly specified capacity
 */
public ArrayList(int initialCapacity) {
    if (initialCapacity > 0) { // Positive capacity
        // Allocate an array of initialCapacity elements
        this.elementData = new Object[initialCapacity];
    } else if (initialCapacity == 0) { // Zero capacity
        // Use the shared empty array
        this.elementData = EMPTY_ELEMENTDATA;
    } else { // Negative capacity is invalid
        throw new IllegalArgumentException("Illegal Capacity: " + initialCapacity);
    }
}


/**
 * Construct from a collection, preserving iteration order
 * A null source collection causes NullPointerException
 */
public ArrayList(Collection<? extends E> c) {
    elementData = c.toArray();
    if ((size = elementData.length) != 0) {
        // c.toArray might (incorrectly) not return Object[] (see 6260652)
        if (elementData.getClass() != Object[].class)
            elementData = Arrays.copyOf(elementData, size, Object[].class);
    } else {
        // replace with empty array.
        this.elementData = EMPTY_ELEMENTDATA;
    }
}
```

An important detail: **the JDK 8 no-argument constructor starts with a shared empty array**. It does not allocate a ten-element array immediately. When the first element is appended, the array normally expands to the default capacity of ten.

> Historical note: JDK 6 allocated a ten-element `Object[]` when a no-argument `ArrayList` was created. Later implementations deferred this allocation.

### Analyzing ArrayList growth step by step

Consider a new list constructed with `new ArrayList<>()`.

#### The add() method

```java
/**
* Append an element to this list
*/
public boolean add(E e) {
    // Ensure sufficient capacity before adding the element
    ensureCapacityInternal(size + 1);  // Increments modCount!!
    // Store the element in the backing array
    elementData[size++] = e;
    return true;
}
```

**Version note:** JDK 11 no longer used the separate `ensureCapacityInternal()` and `ensureExplicitCapacity()` methods shown in this JDK 8 implementation.

The source for `ensureCapacityInternal()` is:

```java
// Calculate required capacity based on the current array
private static int calculateCapacity(Object[] elementData, int minCapacity) {
    // For the shared default array, choose at least DEFAULT_CAPACITY
    if (elementData == DEFAULTCAPACITY_EMPTY_ELEMENTDATA) {
        return Math.max(DEFAULT_CAPACITY, minCapacity);
    }
    // Otherwise use minCapacity directly
    return minCapacity;
}

// Ensure the backing array can hold the requested minimum
private void ensureCapacityInternal(int minCapacity) {
    ensureExplicitCapacity(calculateCapacity(elementData, minCapacity));
}
```

`ensureCapacityInternal()` computes the required capacity and calls `ensureExplicitCapacity()`:

```java
// Check whether growth is necessary
private void ensureExplicitCapacity(int minCapacity) {
    modCount++;
    // Compare required capacity against the current array length
    if (minCapacity - elementData.length > 0)
        // Invoke grow() to expand capacity
        grow(minCapacity);
}
```

Here's what happens during successive appends:

- **First element:** the initial backing array has length 0. `calculateCapacity()` chooses at least the default capacity 10, so `ensureExplicitCapacity()` calls `grow(10)`.
- **Second through tenth elements:** the backing array already has capacity 10, so no growth is needed.
- **Eleventh element:** the required size becomes 11, exceeding the capacity of 10. `grow()` allocates a larger array.

#### The grow() method

```java
/**
 * Maximum array size requested by the implementation
 */
private static final int MAX_ARRAY_SIZE = Integer.MAX_VALUE - 8;

/**
 * Core method for growing the ArrayList's backing array
 */
private void grow(int minCapacity) {
    // oldCapacity is the previous size; newCapacity is the proposed size
    int oldCapacity = elementData.length;
    // Shifting a nonnegative capacity right by one divides by two
    // The proposed new capacity is about 1.5 times the old capacity
    int newCapacity = oldCapacity + (oldCapacity >> 1);

    // If this is not enough, use the required minimum capacity
    if (newCapacity - minCapacity < 0)
        newCapacity = minCapacity;

    // If above MAX_ARRAY_SIZE, call hugeCapacity()
    // It selects MAX_ARRAY_SIZE or Integer.MAX_VALUE as needed
    if (newCapacity - MAX_ARRAY_SIZE > 0)
        newCapacity = hugeCapacity(minCapacity);

    // minCapacity is usually close to size, so this is a win:
    elementData = Arrays.copyOf(elementData, newCapacity);
}
```

The key expression is `int newCapacity = oldCapacity + (oldCapacity >> 1)`.

For a nonnegative capacity, `oldCapacity >> 1` effectively divides the value by two, rounding down. Thus JDK 8 commonly grows an existing array by about **50%**: capacity 10 becomes 15, and capacity 33 becomes 49. This is an implementation detail, not a portable promise that every JDK always uses exactly the same growth factor.

> Right shift by one position divides a nonnegative integer by two. Modern optimizing compilers may produce efficient machine code for either an explicit division by a power of two or an equivalent shift. Avoid assuming shifts always outperform arithmetic.

Consider the `grow()` decisions:

- **First insertion:** `oldCapacity` is 0, and the computed `newCapacity` is smaller than the minimum 10. The method chooses `minCapacity`, producing a ten-element array.
- **Eleventh insertion:** `oldCapacity` is 10; the proposed new capacity is 15, enough for the required 11 elements. The new array therefore has capacity 15.
- **Later insertions:** capacity increases only when the required size exceeds the current backing array.

Do not confuse the following Java APIs:

- An array has a `length` **field**.
- A `String` exposes a `length()` **method**.
- Collections such as `ArrayList` expose a `size()` **method** for their element count.

#### The hugeCapacity() method

The JDK 8 implementation uses `MAX_ARRAY_SIZE = Integer.MAX_VALUE - 8` as a soft size limit. If normal growth would exceed this threshold, `hugeCapacity()` chooses either `MAX_ARRAY_SIZE` or `Integer.MAX_VALUE` depending on the requested minimum. Actual maximum allocatable array size depends on JVM and available memory, and an oversized request can still throw `OutOfMemoryError`.

```java
private static int hugeCapacity(int minCapacity) {
    if (minCapacity < 0) // overflow
        throw new OutOfMemoryError();
    // Compare minCapacity with MAX_ARRAY_SIZE
    // For large minCapacity, return Integer.MAX_VALUE
    // Otherwise return MAX_ARRAY_SIZE
    // MAX_ARRAY_SIZE = Integer.MAX_VALUE - 8;
    return (minCapacity > MAX_ARRAY_SIZE) ?
        Integer.MAX_VALUE :
        MAX_ARRAY_SIZE;
}
```

### System.arraycopy() versus Arrays.copyOf()

`ArrayList` frequently uses these helpers when expanding storage or shifting elements. For example, appending during a resize uses an array copy, while indexed insertion shifts existing references.

#### System.arraycopy()

The native method signature is:

```java
    // arraycopy is a native method; these parameters describe its behavior
    /**
    * Copy a range of array elements
    * @param src source array
    * @param srcPos starting index in the source
    * @param dest destination array
    * @param destPos starting index in the destination
    * @param length number of elements to copy
    */
    public static native void arraycopy(Object src,  int  srcPos,
                                        Object dest, int destPos,
                                        int length);
```

Example application:

```java
    /**
     * Insert an element at the specified list index
     * Check bounds and ensure that there is enough capacity
     * Shift elements to the right, insert at index, then increment size
     */
    public void add(int index, E element) {
        rangeCheckForAdd(index);

        ensureCapacityInternal(size + 1);  // Increments modCount!!
        // arraycopy supports copying a range within the same array
        // Move size - index elements from index to index + 1 in elementData
        System.arraycopy(elementData, index, elementData, index + 1, size - index);
        elementData[index] = element;
        size++;
    }
```

Here is a simple example of copying one array into another:

```java
public class ArraycopyTest {

  public static void main(String[] args) {
    // TODO Auto-generated method stub
    int[] a = new int[10];
    a[0] = 0;
    a[1] = 1;
    a[2] = 2;
    a[3] = 3;
    System.arraycopy(a, 2, a, 3, 3);
    a[2]=99;
    for (int i = 0; i < a.length; i++) {
      System.out.print(a[i] + " ");
    }
  }

}
```

Output:

```plain
0 1 99 2 3 0 0 0 0 0
```

#### Arrays.copyOf()

Implementation excerpt:

```java
    public static int[] copyOf(int[] original, int newLength) {
      // Allocate a new destination array
        int[] copy = new int[newLength];
  // Copy elements from the source array into it, then return it
        System.arraycopy(original, 0, copy, 0,
                         Math.min(original.length, newLength));
        return copy;
    }
```

Example application:

```java
   /**
     * Return elements in encounter order, using the requested array runtime type
     */
    public Object[] toArray() {
    // Copy size elements from elementData
        return Arrays.copyOf(elementData, size);
    }
```

`Arrays.copyOf()` is often used to allocate a new array with an explicitly requested length, as in capacity growth. For example:

```java
public class ArrayscopyOfTest {

  public static void main(String[] args) {
    int[] a = new int[3];
    a[0] = 0;
    a[1] = 1;
    a[2] = 2;
    int[] b = Arrays.copyOf(a, 10);
    System.out.println("b.length"+b.length);
  }
}
```

Output:

```plain
10
```

#### Similarities and differences

**Relationship:** in the example implementation, `Arrays.copyOf()` allocates the destination array and uses `System.arraycopy()` to copy the existing values.

**Difference:** `System.arraycopy(src, srcPos, dest, destPos, length)` copies a chosen range into an existing destination array, including within the same array for overlapping shifts. `Arrays.copyOf(original, newLength)` creates and returns a **new array**, copying as many elements as will fit and padding with default values if the requested length is larger.

### The ensureCapacity() method

`ensureCapacity(minCapacity)` lets a caller reserve space for an anticipated number of elements. This can reduce repeated reallocations when populating a large list, but it does not change the list's `size()` or create meaningful elements in the reserved slots.

```java
    /**
    * Ensure capacity for at least minCapacity elements, if necessary
     *
     * @param minCapacity required minimum capacity
     */
    public void ensureCapacity(int minCapacity) {
        int minExpand = (elementData != DEFAULTCAPACITY_EMPTY_ELEMENTDATA)
            // any size if not default element table
            ? 0
            // larger than default for default empty table. It's already
            // supposed to be at default size.
            : DEFAULT_CAPACITY;

        if (minCapacity > minExpand) {
            ensureExplicitCapacity(minCapacity);
        }
    }

```

For workloads that append many elements and know their approximate count in advance, calling `ensureCapacity()` can reduce the number of array copies.

The following benchmark compares building a large list with and without preallocating its capacity:

```java
public class EnsureCapacityTest {
  public static void main(String[] args) {
    ArrayList<Object> list = new ArrayList<Object>();
    final int N = 10000000;
    long startTime = System.currentTimeMillis();
    for (int i = 0; i < N; i++) {
      list.add(i);
    }
    long endTime = System.currentTimeMillis();
    System.out.println("Without ensureCapacity: " + (endTime - startTime));

  }
}
```

Sample output:

```plain
Without ensureCapacity: 2158
```

```java
public class EnsureCapacityTest {
    public static void main(String[] args) {
        ArrayList<Object> list = new ArrayList<Object>();
        final int N = 10000000;
        long startTime1 = System.currentTimeMillis();
        list.ensureCapacity(N);
        for (int i = 0; i < N; i++) {
            list.add(i);
        }
        long endTime1 = System.currentTimeMillis();
        System.out.println("With ensureCapacity: " + (endTime1 - startTime1));
    }
}
```

Sample output:

```plain
With ensureCapacity: 1773
```

In this example, reserving capacity reduced the measured time. Such results depend heavily on JVM warmup, garbage collection, memory pressure, and benchmark methodology. A single timing comparison is not reliable evidence of a general performance guarantee; use a tool such as JMH for serious Java microbenchmarks.

<!-- @include: @article-footer.snippet.md -->
