---
title: "DelayQueue Source Code Analysis"
description: "Learn Java DelayQueue internals, Delayed, PriorityQueue, leader-follower waiting, blocking take, nonblocking poll, and delayed-task scheduling."
category: Java
tag:
  - Java Collections
head:
  - - meta
    - name: keywords
      content: "DelayQueue,Delayed interface,delayed tasks,PriorityQueue,ReentrantLock,leader follower,concurrent queues"
---

## Introduction to DelayQueue

`DelayQueue` is a thread-safe delayed-task queue from `java.util.concurrent`. For example, a system might need to cancel an unpaid order fifteen minutes after creation.

It implements `BlockingQueue` and internally uses an unbounded `PriorityQueue`. Its size is not fixed, so excessive submissions can exhaust memory. For related details, see the [PriorityQueue source code analysis](./priorityqueue-source-code.md).

![BlockingQueue implementations](https://oss.javaguide.cn/github/javaguide/java/collection/blocking-queue-hierarchy.png)

Elements must implement `Delayed`, including a `getDelay()` method that reports how long an element has until expiration and a comparison method used for ordering.

```java
public interface Delayed extends Comparable<Delayed> {
    long getDelay(TimeUnit unit);
}
```

The queue orders elements by the comparison contract, which should correspond to their expiration times. An element becomes eligible for retrieval only when its `getDelay()` is zero or negative. An eligible element can then be removed from the queue by a consumer.

`DelayQueue` was introduced in Java 5 as an unbounded, thread-safe blocking queue.

## Common DelayQueue usage example

Suppose we submit three tasks with delays of one, two, and three seconds, but add them out of order. We want the earliest-expiring task to become available first.

![Delayed tasks](https://oss.javaguide.cn/github/javaguide/java/collection/delayed-task.png)

First, implement `Delayed` in a task class. Its `getDelay()` reports the remaining delay and `compareTo()` sorts tasks by expiration time.

For production scheduling, consider using a monotonic clock such as `System.nanoTime()` rather than `System.currentTimeMillis()`, because wall-clock adjustments can affect task deadlines. This example preserves the original source's simple millisecond-based approach.

```java
/**
 * Delayed task
 */
public class DelayedTask implements Delayed {
    /**
     * Task expiration time
     */
    private long executeTime;
    /**
     * Task
     */
    private Runnable task;

    public DelayedTask(long delay, Runnable task) {
        this.executeTime = System.currentTimeMillis() + delay;
        this.task = task;
    }

    /**
     * Compute how long until the task expires
     * @param unit
     * @return
     */
    @Override
    public long getDelay(TimeUnit unit) {
        return unit.convert(executeTime - System.currentTimeMillis(), TimeUnit.MILLISECONDS);
    }

    /**
     * Compare expiration times to order the delayed queue
     * @param o
     * @return
     */
    @Override
    public int compareTo(Delayed o) {
        return Long.compare(this.executeTime, ((DelayedTask) o).executeTime);
    }

    public void execute() {
        task.run();
    }
}
```

After defining the task class, create a `DelayQueue`, submit tasks with the desired delays, and retrieve them with `take()`.

```java
// Create a delay queue and add tasks
DelayQueue < DelayedTask > delayQueue = new DelayQueue < > ();

//Add tasks with expiration delays of 1, 2, and 3 seconds
delayQueue.add(new DelayedTask(2000, () -> System.out.println("Task 2")));
delayQueue.add(new DelayedTask(1000, () -> System.out.println("Task 1")));
delayQueue.add(new DelayedTask(3000, () -> System.out.println("Task 3")));

// Retrieve and execute tasks
while (!delayQueue.isEmpty()) {
  //Block until the earliest task becomes eligible
  DelayedTask task = delayQueue.take();
  if (task != null) {
    task.execute();
  }
}
```

Although the two-second task was added first, the one-second task becomes eligible first. Here, Task 1 is executed before Task 2 and Task 3.

```java
Task 1
Task 2
Task 3
```

## DelayQueue source code walkthrough

The following excerpts use the **JDK 8** implementation.

The class declaration is:

```java
public class DelayQueue<E extends Delayed> extends AbstractQueue<E> implements BlockingQueue<E>
{
  //...
}
```

`DelayQueue` extends `AbstractQueue` and implements `BlockingQueue`.

![DelayQueue class diagram](https://oss.javaguide.cn/github/javaguide/java/collection/delayqueue-class-diagram.png)

### Core fields

The four most important fields are:

```java
//Reentrant lock for thread-safe access
private final transient ReentrantLock lock = new ReentrantLock();
//Priority queue holding elements ordered by expiration
private final PriorityQueue<E> q = new PriorityQueue<E>();

//Thread performing a timed wait for the earliest expiration
private Thread leader = null;
//Condition for coordinating waiting consumers
private final Condition available = lock.newCondition();
```

- **`lock`:** a `ReentrantLock` serializes operations on the underlying priority queue, ensuring consistent updates from multiple threads.
- **`q`:** a `PriorityQueue` holding elements in the order defined by their comparison methods. With correctly implemented `Delayed` instances, its head has the earliest expiration.
- **`leader`:** tracks the thread currently performing a timed wait for the head element to expire. Other consumers can wait without a timeout to avoid redundant timed waits. This is a **leader-follower optimization**, not a requirement that only one thread can ever consume tasks.
- **`available`:** a `Condition` through which waiting threads are signaled when the queue changes or a leader finishes. For example, when a new earliest-expiring task is added, a waiting consumer can be notified to reevaluate the head.

### Constructors

The class has a simple no-argument constructor and a constructor accepting a collection. The latter adds the supplied elements through `addAll()`. Fields such as the lock and priority queue are initialized as part of object construction.

```java
public DelayQueue() {}

public DelayQueue(Collection<? extends E> c) {
    this.addAll(c);
}
```

### Inserting elements

`add()`, `put()`, and `offer()` use the same underlying insertion logic in this unbounded queue. The important steps in `offer()` are:

1. Acquire the lock.
2. Insert the element into `q`.
3. If the inserted element becomes the new head, clear `leader` and signal one waiting consumer so it can reconsider the earliest deadline.
4. Release the lock in `finally`.
5. Return `true`.

The JDK 8 implementation follows:

```java
public boolean offer(E e) {
    //Acquire lock
    final ReentrantLock lock = this.lock;
    lock.lock();
    try {
        //Insert into the underlying priority queue
        q.offer(e);
        //Check whether the inserted element became the head
        if (q.peek() == e) {
            //Clear the leader and notify a waiting consumer
            leader = null;
            available.signal();
        }
        return true;
    } finally {
        //Release lock in finally
        lock.unlock();
    }
}
```

### Retrieving elements

`DelayQueue` supports both blocking and non-blocking retrieval.

The blocking `take()` method waits until an eligible element is available. Consider three threads, t1, t2, and t3, trying to take elements concurrently.

For background on the locking implementation and conditions, see:

- [AQS internals illustrated](https://xie.infoq.cn/article/5a3cc0b709012d40cb9f41986)
- [Understanding Condition and AQS](https://xie.infoq.cn/article/0223d5e5f19726b36b084b10d)

**Step 1:** Each thread attempts to acquire `lock`. If t1 succeeds, t2 and t3 wait for the lock.

![](https://oss.javaguide.cn/github/javaguide/java/collection/delayqueue-take-0.png)

**Step 2:** t1 examines the queue head.

**Step 3:** If the queue is empty, t1 calls `available.await()`, releasing the lock and waiting on the condition.

![](https://oss.javaguide.cn/github/javaguide/java/collection/delayqueue-take-1.png)

Other consumers can then acquire the lock, discover the empty queue, and join the condition waiters.

![](https://oss.javaguide.cn/github/javaguide/java/collection/delayqueue-take-2.png)

If the head exists, `take()` checks its remaining delay. An expired element is removed and returned. Otherwise:

- If another thread is already the `leader`, the current consumer waits without a timeout.
- If no leader exists, the current thread becomes the leader and performs a timed condition wait for the head's delay.

After the timed wait, the leader reference is cleared as appropriate and the loop reevaluates the queue. In `finally`, if a task is available and there is no leader, the code signals another waiter before unlocking.

The relevant JDK 8 source is:

```java
public E take() throws InterruptedException {
    // Acquire the interruptible writer lock
    final ReentrantLock lock = this.lock;
    lock.lockInterruptibly();
    try {
        for (;;) {
            //Read the queue head
            E first = q.peek();
            //Await the condition when the queue is empty; this releases the lock
            if (first == null)
                available.await();
            else {
                //Read the head element's remaining delay
                long delay = first.getDelay(NANOSECONDS);
                //If expired, remove and return the head
                if (delay <= 0)
                    return q.poll();
                //Not expired; drop the local reference while waiting
                first = null; // don't retain ref while waiting
                //If another leader is waiting, await without a timeout
                if (leader != null)
                    available.await();
                else {
                    //Otherwise, become the leader
                    Thread thisThread = Thread.currentThread();
                    leader = thisThread;
                    try {
                        //Wait for the remaining delay
                        available.awaitNanos(delay);
                    } finally {
                        //Clear leader on exit, then reevaluate the queue
                        if (leader == thisThread)
                            leader = null;
                    }
                }
            }
        }
    } finally {
        // If there is no leader and tasks remain, signal a waiting consumer
        if (leader == null && q.peek() != null)
            available.signal();
        //Release lock
        lock.unlock();
    }
}
```

The non-blocking `poll()` is simpler:

1. Acquire the lock.
2. Inspect the head element.
3. If the queue is empty or the head is not yet expired, return `null`.
4. Otherwise remove and return the expired head.
5. Release the lock.

Unlike `take()`, `poll()` does not wait for an element to expire.

```java
public E poll() {
    //Acquire the lock
    final ReentrantLock lock = this.lock;
    lock.lock();
    try {
        //Check whether the queue head is empty
        E first = q.peek();

        //Return null if head is absent or not expired
        if (first == null || first.getDelay(NANOSECONDS) > 0)
            return null;
        else
            //Otherwise remove and return the expired head
            return q.poll();
    } finally {
        //Release the lock
        lock.unlock();
    }
}
```

### Peeking at the head

`peek()` examines the priority queue's head without removing it or waiting for the element to expire.

1. Acquire the lock.
2. Read the head using `q.peek()`.
3. Release the lock.
4. Return the element.

**Important:** `peek()` may return a **not-yet-expired** element. Expiration checks apply to removal operations like `poll()` and `take()`.

```java
public E peek() {
    final ReentrantLock lock = this.lock;
    lock.lock();
    try {
        return q.peek();
    } finally {
        lock.unlock();
    }
}
```

## Common DelayQueue interview questions

### How does DelayQueue work?

The implementation combines a `PriorityQueue` ordered as a binary min-heap, a `ReentrantLock` for thread-safe operations, and a `Condition` for waiting and signaling.

Its leader-follower mechanism avoids having many consumer threads simultaneously perform timed waits for the same earliest expiration.

### Is DelayQueue thread-safe?

Yes. The queue protects access to its internal priority heap with `ReentrantLock`, and uses `Condition` to coordinate waiting threads. However, the thread safety of the queue does not automatically make **mutable task objects** thread-safe. If an element's delay or ordering changes after insertion, priority ordering can become incorrect.

### What are typical DelayQueue use cases?

Delayed work includes scheduled follow-up actions, cache-expiration notifications, and order timeout workflows. Applications can enqueue a delayed task and let a consumer retrieve it when eligible.

`DelayQueue` itself **does not execute tasks**. Consumer threads must retrieve and execute them. Actual execution timing depends on scheduling and consumer availability. A durable business scheduler also needs persistence, retry logic, and handling for process restarts; an in-memory `DelayQueue` alone is not sufficient.

### What does the Delayed interface do?

`Delayed` extends `Comparable<Delayed>` and defines `getDelay(TimeUnit)`, which reports remaining time until eligibility.

An implementation must provide both a delay calculation and a comparison method that sorts items consistently by expiration. Otherwise, the queue cannot reliably order tasks and determine when an element should become available.

### How does DelayQueue differ from Timer and TimerTask?

`DelayQueue` is a **queue**, not an executor. It stores delayed elements and lets consumers retrieve them after their delay has expired.

`Timer` and `TimerTask` provide a task-scheduling mechanism backed by a single background thread. A long-running task can delay subsequent tasks. Both approaches can accept tasks while running, but `DelayQueue` lets applications manage its elements and choose the consumer execution model.

For general task scheduling, `ScheduledThreadPoolExecutor` is often a more suitable high-level option than implementing a scheduler directly with `DelayQueue`.

## References

- *Understanding High-Concurrency Programming: Core JDK Technologies* (Chinese)
- [Six ways to implement delayed queues in Java (Chinese)](https://www.jb51.net/article/186192.htm)
- [Illustrated DelayQueue source analysis for Java 8 (Chinese)](https://blog.csdn.net/every__day/article/details/113810985)

<!-- @include: @article-footer.snippet.md -->
