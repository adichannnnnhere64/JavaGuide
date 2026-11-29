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
    E item;// 节点值
    Node<E> next; // 指向的下一个节点（后继节点）
    Node<E> prev; // 指向的前一个节点（前驱结点）

    // 初始化参数顺序分别是：前驱结点、本身节点值、后继节点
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
// 创建一个空的链表对象
public LinkedList() {
}

// 接收一个集合类型作为参数，会创建一个与传入集合相同元素的链表对象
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
// 在链表尾部插入元素
public boolean add(E e) {
    linkLast(e);
    return true;
}

// 在链表指定位置插入元素
public void add(int index, E element) {
    // 下标越界检查
    checkPositionIndex(index);

    // 判断 index 是不是链表尾部位置
    if (index == size)
        // 如果是就直接调用 linkLast 方法将元素节点插入链表尾部即可
        linkLast(element);
    else
        // 如果不是则调用 linkBefore 方法将其插入指定元素之前
        linkBefore(element, node(index));
}

// 将元素节点插入到链表尾部
void linkLast(E e) {
    // 将最后一个元素赋值（引用传递）给节点 l
    final Node<E> l = last;
    // 创建节点，并指定节点前驱为链表尾节点 last，后继引用为空
    final Node<E> newNode = new Node<>(l, e, null);
    // 将 last 引用指向新节点
    last = newNode;
    // 判断尾节点是否为空
    // 如果 l 是null 意味着这是第一次添加元素
    if (l == null)
        // 如果是第一次添加，将first赋值为新节点，此时链表只有一个元素
        first = newNode;
    else
        // 如果不是第一次添加，将新节点赋值给l（添加前的最后一个元素）的next
        l.next = newNode;
    size++;
    modCount++;
}

// 在指定元素之前插入元素
void linkBefore(E e, Node<E> succ) {
    // assert succ != null;断言 succ不为 null
    // 定义一个节点元素保存 succ 的 prev 引用，也就是它的前一节点信息
    final Node<E> pred = succ.prev;
    // 初始化节点，并指明前驱和后继节点
    final Node<E> newNode = new Node<>(pred, e, succ);
    // 将 succ 节点前驱引用 prev 指向新节点
    succ.prev = newNode;
    // 判断前驱节点是否为空，为空表示 succ 是第一个节点
    if (pred == null)
        // 新节点成为第一个节点
        first = newNode;
    else
        // succ 节点前驱的后继引用指向新节点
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
// 获取链表的第一个元素
public E getFirst() {
    final Node<E> f = first;
    if (f == null)
        throw new NoSuchElementException();
    return f.item;
}

// 获取链表的最后一个元素
public E getLast() {
    final Node<E> l = last;
    if (l == null)
        throw new NoSuchElementException();
    return l.item;
}

// 获取链表指定位置的元素
public E get(int index) {
  // 下标越界检查，如果越界就抛异常
  checkElementIndex(index);
  // 返回链表中对应下标的元素
  return node(index).item;
}
```

The key implementation is `node(int index)`:

```java
// 返回指定下标的非空节点
Node<E> node(int index) {
    // 断言下标未越界
    // assert isElementIndex(index);
    // 如果index小于size的二分之一  从前开始查找（向后查找）  反之向前查找
    if (index < (size >> 1)) {
        Node<E> x = first;
        // 遍历，循环向后查找，直至 i == index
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
// 删除并返回链表的第一个元素
public E removeFirst() {
    final Node<E> f = first;
    if (f == null)
        throw new NoSuchElementException();
    return unlinkFirst(f);
}

// 删除并返回链表的最后一个元素
public E removeLast() {
    final Node<E> l = last;
    if (l == null)
        throw new NoSuchElementException();
    return unlinkLast(l);
}

// 删除链表中首次出现的指定元素，如果不存在该元素则返回 false
public boolean remove(Object o) {
    // 如果指定元素为 null，遍历链表找到第一个为 null 的元素进行删除
    if (o == null) {
        for (Node<E> x = first; x != null; x = x.next) {
            if (x.item == null) {
                unlink(x);
                return true;
            }
        }
    } else {
        // 如果不为 null ,遍历链表找到要删除的节点
        for (Node<E> x = first; x != null; x = x.next) {
            if (o.equals(x.item)) {
                unlink(x);
                return true;
            }
        }
    }
    return false;
}

// 删除链表指定位置的元素
public E remove(int index) {
    // 下标越界检查，如果越界就抛异常
    checkElementIndex(index);
    return unlink(node(index));
}
```

The key implementation is `unlink(Node<E> x)`:

```java
E unlink(Node<E> x) {
    // 断言 x 不为 null
    // assert x != null;
    // 获取当前节点（也就是待删除节点）的元素
    final E element = x.item;
    // 获取当前节点的下一个节点
    final Node<E> next = x.next;
    // 获取当前节点的前一个节点
    final Node<E> prev = x.prev;

    // 如果前一个节点为空，则说明当前节点是头节点
    if (prev == null) {
        // 直接让链表头指向当前节点的下一个节点
        first = next;
    } else { // 如果前一个节点不为空
        // 将前一个节点的 next 指针指向当前节点的下一个节点
        prev.next = next;
        // 将当前节点的 prev 指针置为 null，，方便 GC 回收
        x.prev = null;
    }

    // 如果下一个节点为空，则说明当前节点是尾节点
    if (next == null) {
        // 直接让链表尾指向当前节点的前一个节点
        last = prev;
    } else { // 如果下一个节点不为空
        // 将下一个节点的 prev 指针指向当前节点的前一个节点
        next.prev = prev;
        // 将当前节点的 next 指针置为 null，方便 GC 回收
        x.next = null;
    }

    // 将当前节点元素置为 null，方便 GC 回收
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
// 双向迭代器
private class ListItr implements ListIterator<E> {
    // 表示上一次调用 next() 或 previous() 方法时经过的节点；
    private Node<E> lastReturned;
    // 表示下一个要遍历的节点；
    private Node<E> next;
    // 表示下一个要遍历的节点的下标，也就是当前节点的后继节点的下标；
    private int nextIndex;
    // 表示当前遍历期望的修改计数值，用于和 LinkedList 的 modCount 比较，判断链表是否被其他线程修改过。
    private int expectedModCount = modCount;
    …………
}
```

Let's inspect the most important `ListItr` operations. First, forward iteration:

```java
// 判断还有没有下一个节点
public boolean hasNext() {
    // 判断下一个节点的下标是否小于链表的大小，如果是则表示还有下一个元素可以遍历
    return nextIndex < size;
}
// 获取下一个节点
public E next() {
    // 检查在迭代过程中链表是否被修改过
    checkForComodification();
    // 判断是否还有下一个节点可以遍历，如果没有则抛出 NoSuchElementException 异常
    if (!hasNext())
        throw new NoSuchElementException();
    // 将 lastReturned 指向当前节点
    lastReturned = next;
    // 将 next 指向下一个节点
    next = next.next;
    nextIndex++;
    return lastReturned.item;
}
```

Next, backward iteration:

```java
// 判断是否还有前一个节点
public boolean hasPrevious() {
    return nextIndex > 0;
}

// 获取前一个节点
public E previous() {
    // 检查是否在迭代过程中链表被修改
    checkForComodification();
    // 如果没有前一个节点，则抛出异常
    if (!hasPrevious())
        throw new NoSuchElementException();
    // 将 lastReturned 和 next 指针指向上一个节点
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

//  Collection 接口的 removeIf 方法底层依然是基于迭代器
list.removeIf(Objects::isNull);

for (String fruit : list) {
    System.out.println(fruit);
}
```

The iterator's removal implementation is:

```java
// 从列表中删除上次被返回的元素
public void remove() {
    // 检查是否在迭代过程中链表被修改
    checkForComodification();
    // 如果上次返回的节点为空，则抛出异常
    if (lastReturned == null)
        throw new IllegalStateException();

    // 获取当前节点的下一个节点
    Node<E> lastNext = lastReturned.next;
    // 从链表中删除上次返回的节点
    unlink(lastReturned);
    // 修改指针
    if (next == lastReturned)
        next = lastNext;
    else
        nextIndex--;
    // 将上次返回的节点引用置为 null，方便 GC 回收
    lastReturned = null;
    expectedModCount++;
}
```

## Testing common LinkedList methods

Example:

```java
// 创建 LinkedList 对象
LinkedList<String> list = new LinkedList<>();

// 添加元素到链表末尾
list.add("apple");
list.add("banana");
list.add("pear");
System.out.println("链表内容：" + list);

// 在指定位置插入元素
list.add(1, "orange");
System.out.println("链表内容：" + list);

// 获取指定位置的元素
String fruit = list.get(2);
System.out.println("索引为 2 的元素：" + fruit);

// 修改指定位置的元素
list.set(3, "grape");
System.out.println("链表内容：" + list);

// 删除指定位置的元素
list.remove(0);
System.out.println("链表内容：" + list);

// 删除第一个出现的指定元素
list.remove("banana");
System.out.println("链表内容：" + list);

// 获取链表的长度
int size = list.size();
System.out.println("链表长度：" + size);

// 清空链表
list.clear();
System.out.println("清空后的链表：" + list);
```

Output:

```plain
链表内容：[apple, banana, pear]
链表内容：[apple, orange, banana, pear]
索引为 2 的元素：banana
链表内容：[apple, orange, banana, grape]
链表内容：[orange, banana, grape]
链表内容：[orange, grape]
链表长度：2
清空后的链表：[]
```

<!-- @include: @article-footer.snippet.md -->
