import { arraySidebar } from "vuepress-theme-hope";
import { ICONS } from "./constants.js";

export const ai = arraySidebar([
  {
    text: "Getting Started",
    icon: ICONS.BASIC,
    children: [{ text: "⭐️ AI Core Concepts", link: "ai-core-concepts" }],
  },
  {
    text: "Interview Questions",
    icon: ICONS.INTERVIEW,
    prefix: "interview-questions/",
    children: [
      { text: "⭐️ AI Application Development Interview Guide", link: "ai-interview-guide" },
      { text: "LLM Fundamentals Interview Questions", link: "llm-interview-questions" },
      { text: "AI Agent Interview Questions", link: "agent-interview-questions" },
      { text: "Agent Project Interview Practice", link: "agent-project-interview-guide" },
      { text: "RAG Interview Questions", link: "rag-interview-questions" },
      {
        text: "AI System Design Interview Questions",
        link: "ai-system-design-interview-questions",
      },
    ],
  },
  {
    text: "LLM Fundamentals",
    icon: ICONS.MACHINE_LEARNING,
    prefix: "llm-basis/",
    children: [
      { text: "How LLMs Work: In-Depth Guide", link: "llm-operation-mechanism" },
      { text: "Engineering with LLM APIs", link: "llm-api-engineering" },
      {
        text: "Structured Outputs with LLMs",
        link: "structured-output-function-calling",
      },
      { text: "Evaluating AI Applications", link: "llm-evaluation" },
    ],
  },
  {
    text: "AI Agent",
    icon: ICONS.CHAT,
    prefix: "agent/",
    children: [
      { text: "⭐️ AI Agent Fundamentals", link: "agent-basis" },
      { text: "⭐️ AI Agent Memory Systems", link: "agent-memory" },
      { text: "Designing Multi-Agent Collaboration", link: "multi-agent" },
      { text: "Prompt Engineering in Practice", link: "prompt-engineering" },
      { text: "Context Engineering in Practice", link: "context-engineering" },
      { text: "Understanding Agent Skills", link: "skills" },
      { text: "Understanding the MCP Protocol", link: "mcp" },
      { text: "Harness Engineering Explained", link: "harness-engineering" },
      { text: "AI Workflows Explained", link: "workflow-graph-loop" },
      { text: "Loop Engineering Explained", link: "loop-engineering" },
    ],
  },
  {
    text: "RAG",
    icon: ICONS.SEARCH,
    prefix: "rag/",
    children: [
      { text: "⭐️ RAG Fundamentals", link: "rag-basis" },
      {
        text: "RAG Document Processing and Chunking",
        link: "rag-document-processing",
      },
      {
        text: "⭐️ RAG Vector Indexes and Databases",
        link: "rag-vector-store",
      },
      {
        text: "Updating RAG Knowledge Bases",
        link: "rag-knowledge-update",
      },
      { text: "Understanding GraphRAG", link: "graphrag" },
      { text: "Optimizing RAG Retrieval", link: "rag-optimization" },
      { text: "RAG Evaluation and Observability", link: "rag-evaluation" },
      { text: "Choosing Embeddings and Rerankers", link: "embedding-reranker" },
    ],
  },
  {
    text: "Java AI Frameworks",
    icon: ICONS.DESIGN,
    prefix: "framework/",
    children: [
      { text: "Java AI Frameworks Guide", link: "" },
      { text: "Building Applications with Spring AI", link: "spring-ai" },
    ],
  },
  {
    text: "AI System Design",
    icon: ICONS.DESIGN,
    prefix: "system-design/",
    children: [
      {
        text: "AI Application Architecture",
        link: "ai-application-architecture",
      },
      { text: "LLM and Agent Security", link: "llm-security" },
      { text: "LLM Gateways Explained", link: "llm-gateway" },
      { text: "AI Observability and Tracing", link: "ai-observability" },
      { text: "AI Speech Technologies", link: "ai-voice" },
    ],
  },
]);
