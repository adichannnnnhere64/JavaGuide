---
title: "Java New Features: A Guide from Java 8 to Java 26"
description: "A roadmap to major Java language, standard-library, concurrency, and JVM features from Java 8 through Java 26, including LTS releases and preview features."
category: Java
tag:
  - Java
  - New Java Features
  - Java Interviews
sitemap:
  changefreq: weekly
  priority: 0.9
head:
  - - meta
    - name: keywords
      content: "Java features,Java 8,Java 11,Java 17,Java 21,Lambda,Stream,Optional,Java modules,var,record,switch,virtual threads,pattern matching"
---

Rather than memorizing every JDK release, follow several recurring themes: **expressiveness of the Java language, standard-library improvements, concurrency models, JVM enhancements, and long-term-support (LTS) releases**.

For everyday development, prioritize stable features in widely used LTS versions such as Java 8, 11, 17, and 21. Then explore newer preview and incubating features as your projects require them. Always confirm the availability and finalization status of a feature in the particular JDK release you plan to deploy.

For a quick interview review, start with the [Java new-features interview summary](https://interview.javaguide.cn/java/java-new-features.html), then return to the articles below for a release-by-release explanation.

## Who should read this?

- Java developers who want a structured overview of changes since Java 8.
- Candidates preparing for questions about Java features, LTS releases, virtual threads, records, or pattern matching.
- Engineers planning a JDK upgrade who need to assess source compatibility and runtime implications.
- Readers comfortable with Java 8 but less familiar with Java 11, 17, 21, and later releases.

## Key learning objectives

- Java 8 lambdas, streams, `Optional`, interface default methods, and the modern date/time API.
- Java 9 modules and subsequent language and standard-library enhancements.
- Important stable features from widely adopted LTS releases, including Java 11, 17, and 21.
- Local variable type inference (`var`), text blocks, records, switch expressions, sealed classes, and pattern matching.
- Virtual threads, structured concurrency, generational ZGC, and the Foreign Function & Memory API.
- The difference between finalized, preview, and incubating features—and why that matters when upgrading production systems.

## Suggested reading order

1. [Java 8 features in practice](./java8-common-new-features.md) — lambdas, streams, `Optional`, interface default methods, and date/time APIs.
2. [Java 9](./java9.md) and [Java 10](./java10.md) — modules, local variable type inference, and early post-Java-8 changes.
3. [Java 11 (LTS)](./java11.md) — important APIs and changes in a widely adopted long-term-support release.
4. [Java 17 (LTS)](./java17.md) — records, sealed classes, switch expressions, and pattern matching.
5. [Java 21 (LTS)](./java21.md) — virtual threads, generational ZGC, record patterns, and pattern matching for switch. Note that some proposals discussed around Java 21, including string templates, were preview features rather than finalized language features.
6. Continue as needed with [Java 22 and 23](./java22-23.md), [Java 24](./java24.md), [Java 25](./java25.md), and [Java 26](./java26.md).

## Essential articles

### Java 8 fundamentals

- [Java 8 features in practice](./java8-common-new-features.md) — lambdas, functional interfaces, streams, `Optional`, default methods, and the date/time API.
- [Java 8 tutorial (Chinese translation)](./java8-tutorial-translate.md) — a longer tutorial covering the features introduced in Java 8. This source article is still in Chinese.

### Important LTS releases

- [Java 11](./java11.md) — HTTP Client, string and collection API changes, and early experimental ZGC work.
- [Java 17](./java17.md) — records, sealed classes, switch expressions, text blocks, and pattern matching.
- [Java 21](./java21.md) — virtual threads, generational ZGC, record patterns, and pattern matching for switch.

### Follow features by release

- [Java 9](./java9.md) — the module system and JShell.
- [Java 10](./java10.md) — local variable type inference and runtime changes.
- [Java 12 and 13](./java12-13.md) — early switch expression previews and text block development.
- [Java 14 and 15](./java14-15.md) — records, text blocks, and hidden classes.
- [Java 16](./java16.md) — finalized records and pattern matching for `instanceof`.
- [Java 18](./java18.md), [Java 19](./java19.md), and [Java 20](./java20.md) — UTF-8 defaults, virtual thread previews, and structured concurrency development.
- [Java 22 and 23](./java22-23.md), [Java 24](./java24.md), [Java 25](./java25.md), and [Java 26](./java26.md) — newer finalized, preview, and incubating work.

## Frequently asked questions

- Why was Java 8 important? What problems do lambdas and streams solve?
- Where is `Optional` useful, and why can overusing it be problematic?
- What problem did Java 9's module system address?
- Is `var` dynamically typed? Where is local variable type inference appropriate?
- How do records differ from traditional JavaBeans?
- How do switch expressions differ from traditional switch statements?
- What problems do sealed classes solve?
- How does pattern matching simplify type checks and branching?
- Which workloads benefit from virtual threads, and how do they differ from platform threads?
- How do you distinguish finalized, preview, and incubating features when upgrading production JDKs?

## Related topics

- [Java learning guide](../)
- [Java fundamentals](../basis/)
- [Java concurrency](../concurrent/)
- [JVM](../jvm/)
- [Java I/O](../io/)

<!-- @include: @article-footer.snippet.md -->
