---
title: "LinkedList Source Code Analysis"
description: "Understand Java LinkedList's doubly linked nodes, Deque API, insertion and removal costs, indexed lookup, iterator behavior, and ArrayList trade-offs."
category: Java
tag:
  - Java Collections
head:
  - - meta
    - name: keywords
      content: "LinkedList,doubly linked list,Deque,ArrayList comparison,insertion,removal,ListIterator"
---

<!-- @include: @article-header.snippet.md -->

## Introduction to LinkedList

`LinkedList` is a collection implemented with a **doubly linked list**. It is frequently compared with `ArrayList`; see [Java collections interview questions, Part 1](./java-collection-questions-01.md).

![Doubly linked list](https://oss.javaguide.cn/github/javaguide/cs-basics/data-structure/bidirectional-linkedlist.png)

In practice, `ArrayList` is usually a better default: its memory layout, indexed access, and iteration performance often outweigh the apparent advantages of linked nodes. Even Josh Bloch, associated with Java's collections design, has expressed reluctance to use `LinkedList` in ordinary applications.

![](https://oss.javaguide.cn/github/javaguide/redisimage-20220412110853807.png)

Do not assume that every insertion or deletion in a linked list costs O(1). **Inserting or removing at the ends is O(1)**, but locating an arbitrary indexed position generally takes O(n) time.

### What are the time complexities of insertion and removal?

- **At the head:** O(1), updating the head reference and adjacent links.
- **At the tail:** O(1), updating the tail reference and adjacent links.
- **At an indexed position:** O(n) to locate the node, followed by O(1) link changes. Since the list can traverse from either end, the expected number of nodes visited for uniformly distributed indexes is approximately n/4, but the asymptotic complexity remains O(n).

### Why does LinkedList not implement RandomAccess?

`RandomAccess` is a marker interface indicating that indexed access is expected to be fast. A doubly linked list stores nodes connected by references, not an array providing constant-time indexing. Reaching an arbitrary index requires traversal, so `LinkedList` intentionally does not implement `RandomAccess`.

## LinkedList source code analysis

The following excerpts use the **JDK 8** implementation.

The class declaration is:

```java
public class LinkedList<E>
    extends AbstractSequentialList<E>
    implements List<E>, Deque<E>, Cloneable, java.io.Serializable
{
  //...
}
```

`LinkedList` extends `AbstractSequentialList`, which extends `AbstractList`. `ArrayList` also extends `AbstractList`, but the underlying structures differ substantially.

`LinkedList` implements:

- **`List`:** an ordered collection that supports indexed retrieval, insertion, and removal.
- **`Deque`:** a double-ended queue API supporting operations at both ends, making it suitable for queue- or stack-like usage. The word *deque* is pronounced "deck."
- **`Cloneable`:** supports cloning; its `clone()` copies the list's node structure but not the objects referenced by elements.
- **`Serializable`:** supports Java object serialization when element types and serialization rules permit it.

![LinkedList class diagram](https://oss.javaguide.cn/github/javaguide/java/collection/linkedlist--class-diagram.png)

Each element is held in a `Node`:

```java
private static class Node<E> {
    E item; // Node element
    Node<E> next; // Next node (successor)
    Node<E> prev; // Previous node (predecessor)

    // Initialize predecessor, element value, and successor
    Node(Node<E> prev, E element, Node<E> next) {
        this.item = element;
        this.next = next;
        this.prev = prev;
    }
}
```

### Initialization

`LinkedList` has a no-argument constructor and a constructor taking a collection:

```java
// Create an empty linked list
public LinkedList() {
}

// Construct a linked list from the supplied collection
public LinkedList(Collection<? extends E> c) {
    this();
    addAll(c);
}
```

### Inserting elements

Besides the `List` API, `LinkedList` supports insertion methods inherited from `Deque`. Here we focus on the two `List.add()` overloads:

- **`add(E e)`:** append an element to the tail in O(1) time.
- **`add(int index, E element)`:** insert at a specified index, generally O(n) because the list must locate the position before updating its links.

```java
// Append an element to the tail
public boolean add(E e) {
    linkLast(e);
    return true;
}

// Insert at a specified index
public void add(int index, E element) {
    // Check index bounds
    checkPositionIndex(index);

    // Determine whether the index is the tail position
    if (index == size)
        // If so, append the element with linkLast
        linkLast(element);
    else
        // Otherwise, insert before the indexed element with linkBefore
        linkBefore(element, node(index));
}

// Link a node at the tail
void linkLast(E e) {
    // Save the old tail in l
    final Node<E> l = last;
    // Create a node with the old tail as predecessor and no successor
    final Node<E> newNode = new Node<>(l, e, null);
    // Update the tail reference
    last = newNode;
    // Check if the old tail is null
    // A null old tail means this is the first insertion
    if (l == null)
        // Set first to the new node when the list was empty
        first = newNode;
    else
        // Otherwise, link the old tail's next pointer to the new node
        l.next = newNode;
    size++;
    modCount++;
}

// Insert before an existing element
void linkBefore(E e, Node<E> succ) {
    // Assert that succ is non-null
    // Save succ's previous-node reference
    final Node<E> pred = succ.prev;
    // Create a node with the indicated predecessor and successor
    final Node<E> newNode = new Node<>(pred, e, succ);
    // Point succ.prev at the new node
    succ.prev = newNode;
    // A missing predecessor means succ was the first node
    if (pred == null)
        // Make the new node the head
        first = newNode;
    else
        // Otherwise, point the predecessor's next field at the new node
        pred.next = newNode;
    size++;
    modCount++;
}
```

### Retrieving elements

Three common retrieval operations are:

1. `getFirst()`: return the first element.
2. `getLast()`: return the last element.
3. `get(int index)`: return the element at an index, using traversal when required.

```java
// Return the first element
public E getFirst() {
    final Node<E> f = first;
    if (f == null)
        throw new NoSuchElementException();
    return f.item;
}

// Return the last element
public E getLast() {
    final Node<E> l = last;
    if (l == null)
        throw new NoSuchElementException();
    return l.item;
}

// Return the element at an index
public E get(int index) {
  // Check the index and throw if out of bounds
  checkElementIndex(index);
  // Return the value at the specified index
  return node(index).item;
}
```

The key implementation is `node(int index)`:

```java
// Return the non-null node at an index
Node<E> node(int index) {
    // Assert the index is valid
    // assert isElementIndex(index);
    // Search from the nearer end: the head for the first half, tail for the second
    if (index < (size >> 1)) {
        Node<E> x = first;
        // Traverse forward until reaching the requested index
        for (int i = 0; i < index; i++)
            x = x.next;
        return x;
    } else {
        Node<E> x = last;
        for (int i = size - 1; i > index; i--)
            x = x.prev;
        return x;
    }
}
```

Methods such as `get(int index)` and `remove(int index)` call `node(int index)` to locate the target.

The implementation compares the index to half the list's size. If it is in the first half, traversal begins at the head; otherwise it starts at the tail. This reduces the distance to reach the node, but the operation remains O(n) in the worst case.

### Removing elements

Common removal methods include:

1. `removeFirst()`: remove and return the head.
2. `removeLast()`: remove and return the tail.
3. `remove(Object o)`: remove the first matching element; return false if absent. (There is no separate overload taking only a generic `E` after type erasure.)
4. `remove(int index)`: remove and return the element at an index.
5. `clear()`: remove all elements.

```java
// Remove and return the first element
public E removeFirst() {
    final Node<E> f = first;
    if (f == null)
        throw new NoSuchElementException();
    return unlinkFirst(f);
}

// Remove and return the last element
public E removeLast() {
    final Node<E> l = last;
    if (l == null)
        throw new NoSuchElementException();
    return unlinkLast(l);
}

// Remove the first matching element; false if absent
public boolean remove(Object o) {
    // For null, find and unlink the first null element
    if (o == null) {
        for (Node<E> x = first; x != null; x = x.next) {
            if (x.item == null) {
                unlink(x);
                return true;
            }
        }
    } else {
        // For a non-null value, find and unlink the first matching node
        for (Node<E> x = first; x != null; x = x.next) {
            if (o.equals(x.item)) {
                unlink(x);
                return true;
            }
        }
    }
    return false;
}

// Remove an indexed element
public E remove(int index) {
    // Check index bounds and throw if invalid
    checkElementIndex(index);
    return unlink(node(index));
}
```

The key implementation is `unlink(Node<E> x)`:

```java
E unlink(Node<E> x) {
    // Assert x is non-null
    // assert x != null;
    // Save the removed element's value
    final E element = x.item;
    // Save the successor node
    final Node<E> next = x.next;
    // Save the predecessor node
    final Node<E> prev = x.prev;

    // No predecessor means x is the head
    if (prev == null) {
        // Move first to x.next
        first = next;
    } else { // A predecessor exists
        // Link the predecessor to the successor
        prev.next = next;
        // Clear the removed node's prev reference for GC
        x.prev = null;
    }

    // No successor means x is the tail
    if (next == null) {
        // Move last to x.prev
        last = prev;
    } else { // A successor exists
        // Link the successor back to the predecessor
        next.prev = prev;
        // Clear the removed node's next reference for GC
        x.next = null;
    }

    // Clear the removed element for GC
    x.item = null;
    size--;
    modCount++;
    return element;
}
```

The `unlink()` algorithm works as follows:

1. Save the target node's predecessor and successor.
2. If the target is the head, point `first` at its successor; if it is the tail, point `last` at its predecessor.
3. Otherwise connect its predecessor directly to its successor.
4. Update the successor's backward link, if one exists, to point to the predecessor.
5. Clear the removed node's item and links to allow reclamation, then decrement the list size.

See the diagram from [LinkedList source analysis (JDK 1.8)](https://www.tianxiaobo.com/2018/01/31/LinkedList-%E6%BA%90%E7%A0%81%E5%88%86%E6%9E%90-JDK-1-8/):

![How unlink works](https://oss.javaguide.cn/github/javaguide/java/collection/linkedlist-unlink.jpg)

### Traversing the list

An enhanced `for` loop is generally preferable to repeated `get(i)` calls: it uses an iterator and traverses the linked nodes efficiently.

```java
LinkedList<String> list = new LinkedList<>();
list.add("apple");
list.add("banana");
list.add("pear");

for (String fruit : list) {
    System.out.println(fruit);
}
```

The list's iterator implementation is central to efficient traversal.

```java
// Bidirectional list iterator
private class ListItr implements ListIterator<E> {
    // Node returned by the most recent next() or previous()
    private Node<E> lastReturned;
    // Next node to visit
    private Node<E> next;
    // Index of the next node to visit
    private int nextIndex;
    // Expected modification count for fail-fast checking
    private int expectedModCount = modCount;
    …………
}
```

Let's inspect the most important `ListItr` operations. First, forward iteration:

```java
// Determine whether there is another element
public boolean hasNext() {
    // There is a next element when nextIndex is below list size
    return nextIndex < size;
}
// Return the next element
public E next() {
    // Check for concurrent structural modification
    checkForComodification();
    // Throw if there is no next element
    if (!hasNext())
        throw new NoSuchElementException();
    // Record the node returned
    lastReturned = next;
    // Advance the next-node reference
    next = next.next;
    nextIndex++;
    return lastReturned.item;
}
```

Next, backward iteration:

```java
// Determine whether a previous element exists
public boolean hasPrevious() {
    return nextIndex > 0;
}

// Retrieve the previous element
public E previous() {
    // Check for structural modification
    checkForComodification();
    // Throw if no previous element exists
    if (!hasPrevious())
        throw new NoSuchElementException();
    // Move lastReturned and next to the predecessor
    lastReturned = next = (next == null) ? last : next.prev;
    nextIndex--;
    return lastReturned.item;
}
```

Iterators can also insert or remove elements while traversing, following their own state and modification rules.

```java
LinkedList<String> list = new LinkedList<>();
list.add("apple");
list.add(null);
list.add("banana");

// Collection.removeIf is implemented through an iterator
list.removeIf(Objects::isNull);

for (String fruit : list) {
    System.out.println(fruit);
}
```

The iterator's removal implementation is:

```java
// Remove the last element returned by the iterator
public void remove() {
    // Check for structural modification
    checkForComodification();
    // Throw if there is no element to remove
    if (lastReturned == null)
        throw new IllegalStateException();

    // Remember the current successor
    Node<E> lastNext = lastReturned.next;
    // Unlink the last returned node
    unlink(lastReturned);
    // Adjust iterator references
    if (next == lastReturned)
        next = lastNext;
    else
        nextIndex--;
    // Clear lastReturned for GC
    lastReturned = null;
    expectedModCount++;
}
```

## Testing common LinkedList methods

Example:

```java
// Create a LinkedList
LinkedList<String> list = new LinkedList<>();

// Append elements to the list
list.add("apple");
list.add("banana");
list.add("pear");
System.out.println("List contents: " + list);

// Insert at an index
list.add(1, "orange");
System.out.println("List contents: " + list);

// Retrieve an indexed element
String fruit = list.get(2);
System.out.println("Element at index 2: " + fruit);

// Update an indexed element
list.set(3, "grape");
System.out.println("List contents: " + list);

// Remove an indexed element
list.remove(0);
System.out.println("List contents: " + list);

// Remove the first matching value
list.remove("banana");
System.out.println("List contents: " + list);

// Get list size
int size = list.size();
System.out.println("List size: " + size);

// Clear the list
list.clear();
System.out.println("List after clearing: " + list);
```

Output:

```plain
List contents: [apple, banana, pear]
List contents: [apple, orange, banana, pear]
Element at index 2: banana
List contents: [apple, orange, banana, grape]
List contents: [orange, banana, grape]
List contents: [orange, grape]
List size: 2
List after clearing: []
```

<!-- @include: @article-footer.snippet.md -->
