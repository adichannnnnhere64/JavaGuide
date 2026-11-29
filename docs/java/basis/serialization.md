---
title: "Java Serialization and Deserialization: Protocols and Security"
description: "Explore Serializable, serialVersionUID, transient fields, JDK serialization, Kryo, Protobuf, Protostuff, Hessian, and their trade-offs."
category: Java
tag:
  - Java Fundamentals
head:
  - - meta
    - name: keywords
      content: "Java serialization,deserialization,Serializable,transient,serialVersionUID,Kryo,Protobuf,Protostuff,Hessian"
---

## What are serialization and deserialization?

Saving a Java object to a file or transferring its state over a network generally requires converting it to a format that can be stored or transmitted.

- **Serialization:** transforming an object or data structure into a suitable representation, such as binary bytes, JSON, or XML.
- **Deserialization:** reconstructing objects or data structures from their serialized representation.

Java applications usually serialize object state rather than the class's methods. Other programming languages also serialize structured values; for example, C++ provides both `struct` and `class` types.

Typical scenarios include:

- Serializing request and response data for network communication, such as RPC, and deserializing it on the receiving side.
- Saving object state in files and loading it later.
- Encoding data before writing to Redis or another storage system and decoding it when reading.
- Exchanging long-lived data between applications. Ordinary Java objects do not require serialization merely to exist in memory.

Serialization is sometimes called *marshalling*. It preserves a representation of object state that may be reconstructed in the same or another environment; complex object graphs may require special handling. The reverse operation is deserialization or *unmarshalling*.

**The primary goal is to transform data into a form suitable for storage or transport.**

![](https://oss.javaguide.cn/github/javaguide/a478c74d-2c48-40ae-9374-87aacf05188c.png)

<p style="text-align:right;font-size:13px;color:gray">https://www.corejavaguru.com/java/serialization/interview-questions-1</p>

**At which layer of the TCP/IP four-layer model does serialization belong?**

Network peers must agree on communication and data representation. The TCP/IP layers are:

1. Application layer
2. Transport layer
3. Internet layer
4. Network access layer

![TCP/IP four-layer model](https://oss.javaguide.cn/github/javaguide/cs-basics/network/tcp-ip-4-model.png)

The OSI reference model assigns presentation concerns, including encoding and data transformation, to its presentation layer. In the TCP/IP model, these responsibilities are grouped into the application layer. Thus, application serialization formats are generally considered part of the **TCP/IP application layer**.

## What serialization protocols are commonly used?

Native Java object serialization is often avoided for service communication because of interoperability, performance, and security concerns. Common binary libraries and formats include Hessian, Kryo, Protocol Buffers, and Protostuff.

JSON and XML are text-oriented alternatives, often chosen for readability and interoperability. They may have different size and speed trade-offs than binary formats; select based on actual requirements rather than assuming text formats are always too slow.

### Built-in JDK serialization

A Java class can opt in to native object serialization by implementing `java.io.Serializable`:

```java
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Builder
@ToString
public class RpcRequest implements Serializable {
    private static final long serialVersionUID = 1905122041950251207L;
    private String requestId;
    private String interfaceName;
    private String methodName;
    private Object[] parameters;
    private Class<?>[] paramTypes;
    private RpcMessageTypeEnum rpcMessageTypeEnum;
}
```

**What is serialVersionUID for?**

The `serialVersionUID` is a version identifier associated with the serialized class. When an object is deserialized, the runtime compares the identifier stored in the stream with the value for the local class definition. Incompatible values cause `InvalidClassException`.

Explicitly declaring the identifier is generally recommended when serialized compatibility is important. If it is omitted, the serialization runtime computes a default identifier from the class structure; the compiler does not simply add a normal field for it.

**If serialVersionUID is static, why does its value appear in the serialized stream?**

Ordinary static fields belong to the class rather than an instance, so they are not included in object-state serialization. The `serialVersionUID` has a special role as part of the serialization protocol's class descriptor.

**Correction (see [issue #2174](https://github.com/Snailclimb/JavaGuide/issues/2174)):** Java records the identifier as **class-version metadata**, not as a normal serialized instance field. During deserialization, this metadata is read and used in the version-compatibility check.

The specification requires an explicitly declared identifier to be a `static final long` field named `serialVersionUID`.

> A serializable class can declare its own serialVersionUID explicitly by declaring a field named `"serialVersionUID"` that must be `static`, `final`, and of type `long`.

Thus, the field itself is not saved as object state, even though the protocol writes its identifier value to the stream.

**How can you exclude a field from native Java serialization?**

Mark the instance field `transient`. Its original value will not be persisted or restored by the default serialization mechanism; during deserialization it normally receives the type's default value unless custom logic sets it.

Keep these details in mind:

- `transient` applies to fields, not classes or methods.
- A transient `int` field normally has the value `0` after default deserialization.
- Static fields are not serialized as instance state whether or not `transient` is involved.

**Why is native JDK serialization usually discouraged for service communication?**

- **Cross-language interoperability:** Native Java object streams are closely tied to Java's class and object model.
- **Efficiency:** Depending on the workload, payloads and processing overhead can be greater than with purpose-built formats.
- **Security:** Attacker-controlled serialized data can cause unexpected object creation and exploit vulnerable classes during deserialization. Do not deserialize untrusted Java object streams without a carefully designed security boundary. See [Java deserialization security](https://cryin.github.io/blog/secure-development-java-deserialization-vulnerability/) and [this related discussion](https://www.zhihu.com/question/37562657/answer/1916596031).

### Kryo

Kryo is an efficient binary serialization library for Java. It can use variable-length representations and other techniques to improve speed and reduce serialized size.

Kryo has been used by major companies and open-source projects. The [guide-rpc-framework](https://github.com/Snailclimb/guide-rpc-framework) project provides an example implementation of Kryo-based serialization and deserialization:

```java
/**
 * Kryo serialization class, Kryo serialization efficiency is very high, but only compatible with Java language
 *
 * @author shuang.kou
 * @createTime 2020-05-13 19:29:00
 */
@Slf4j
public class KryoSerializer implements Serializer {

    /**
     * Because Kryo is not thread safe. So, use ThreadLocal to store Kryo objects
     */
    private final ThreadLocal<Kryo> kryoThreadLocal = ThreadLocal.withInitial(() -> {
        Kryo kryo = new Kryo();
        kryo.register(RpcResponse.class);
        kryo.register(RpcRequest.class);
        return kryo;
    });

    @Override
    public byte[] serialize(Object obj) {
        try (ByteArrayOutputStream byteArrayOutputStream = new ByteArrayOutputStream();
             Output output = new Output(byteArrayOutputStream)) {
            Kryo kryo = kryoThreadLocal.get();
            // Object->byte: serialize an object into bytes
            kryo.writeObject(output, obj);
            kryoThreadLocal.remove();
            return output.toBytes();
        } catch (Exception e) {
            throw new SerializeException("Serialization failed");
        }
    }

    @Override
    public <T> T deserialize(byte[] bytes, Class<T> clazz) {
        try (ByteArrayInputStream byteArrayInputStream = new ByteArrayInputStream(bytes);
             Input input = new Input(byteArrayInputStream)) {
            Kryo kryo = kryoThreadLocal.get();
            // byte->Object: deserialize bytes into an object
            Object o = kryo.readObject(input, clazz);
            kryoThreadLocal.remove();
            return clazz.cast(o);
        } catch (Exception e) {
            throw new SerializeException("Deserialization failed");
        }
    }

}
```

GitHub repository: [EsotericSoftware/kryo](https://github.com/EsotericSoftware/kryo).

### Protocol Buffers (Protobuf)

Protocol Buffers, developed by Google, offers compact schema-based binary messages and libraries for multiple languages. Defining a `.proto` schema and generating code adds some setup, but also provides a clear contract between producers and consumers. Schema-based formats still require normal input validation and secure implementation.

> A typical Protobuf workflow defines a message schema in an interface definition language (IDL), then uses a compiler to generate types for each target language.

Example schema:

```protobuf
// Protobuf syntax version
syntax = "proto3";
// Generated types depend on the target language, such as Java classes or Go structs
message Person {
  // String field
  string name = 1;
  // Integer field
  int32 age = 2;
}
```

GitHub repository: [protocolbuffers/protobuf](https://github.com/protocolbuffers/protobuf).

### Protostuff

Protostuff is a Java serialization library related to Google's Protocol Buffers format that offers additional conveniences and features. Greater ease of use does not automatically imply worse performance; benchmark your own payloads.

GitHub repository: [protostuff/protostuff](https://github.com/protostuff/protostuff).

### Hessian

Hessian is a lightweight, self-describing binary protocol used for RPC and data exchange. It is an established format and supports multiple programming languages.

![](https://oss.javaguide.cn/github/javaguide/8613ec4c-bde5-47bf-897e-99e0f90b9fa3.png)

In Dubbo 2.x, a customized Hessian2 serializer was commonly the default, with adjustments made by the Dubbo project.

### Summary

Kryo is an option worth considering for efficient serialization between Java services. Older Dubbo documentation discussed it as a production serialization option ([archived documentation](https://cn.dubbo.apache.org/zh-cn/docsv2.7/user/serialization/)); verify compatibility with your framework and version before choosing it.

![](https://oss.javaguide.cn/github/javaguide/java/569e541a-22b2-4846-aa07-0ad479f07440-20230814090158124.png)

Protobuf, Protostuff, and Hessian can help when interoperable or compact serialized formats are needed. Other widely used systems include Apache Thrift and Apache Avro.

<!-- @include: @article-footer.snippet.md -->
