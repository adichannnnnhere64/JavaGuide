import { arraySidebar } from "vuepress-theme-hope";
import { ICONS } from "./constants.js";

export const aiCoding = arraySidebar([
  {
    text: "Getting Started",
    icon: ICONS.BASIC,
    children: [
      {
        text: "Open-Ended AI Coding Interview Questions",
        link: "practices/ai-ide",
      },
      {
        text: "AI Coding: CLI or IDE?",
        link: "practices/cli-vs-ide",
      },
    ],
  },
  {
    text: "Claude Code and Codex",
    icon: ICONS.CODE,
    children: [
      {
        text: "⭐️ Claude Code User Guide",
        link: "practices/claudecode-tips",
      },
      {
        text: "Claude Code Essential Commands",
        link: "practices/claudecode-commands",
      },
      {
        text: "⭐️ OpenAI Codex Best Practices",
        link: "practices/codex-best-practices",
      },
      {
        text: "OMP: A Claude Code Alternative",
        link: "practices/oh-my-pi",
      },
      {
        text: "Installing and Configuring Ghostty",
        link: "practices/ghostty",
      },
      {
        text: "Managing Claude Code Sessions with Agent View",
        link: "practices/claudecode-agentview",
      },
    ],
  },
  {
    text: "How Claude Code Works",
    icon: ICONS.CODE,
    prefix: "principles/",
    children: [
      {
        text: "Claude Code Context Management",
        link: "claude-code-context-management",
      },
      {
        text: "Claude Code Memory",
        link: "claude-code-memory",
      },
      {
        text: "How Claude Code Skills Work",
        link: "claude-code-skills",
      },
      {
        text: "How Claude Code Hooks Work",
        link: "claude-code-hooks",
      },
      {
        text: "Claude Code Multi-Agent Architecture",
        link: "claude-code-multi-agent",
      },
    ],
  },
  {
    text: "Practices and Productivity",
    icon: ICONS.PERFORMANCE,
    children: [
      {
        text: "⭐️ Practical Vibe Coding Tips",
        link: "practices/the-cool-tricks-for-vibe-coding",
      },
      {
        text: "Specification-Driven Coding",
        link: "practices/spec-coding",
      },
      {
        text: "⭐️ CLAUDE.md Best Practices",
        link: "practices/claude-md-best-practices",
      },
      {
        text: "⭐️ Recommended AI Coding Skills",
        link: "practices/programmer-essential-skills",
      },
      {
        text: "Selecting and Streamlining AI Coding Skills",
        link: "practices/skill-selection-and-pruning",
      },
      {
        text: "Using mattpocock/skills Effectively",
        link: "practices/mattpocock-skills",
      },
      {
        text: "Top 10 mattpocock/skills",
        link: "practices/mattpocock-skills-picks",
      },
      {
        text: "A Useful AI Illustration Skill",
        link: "practices/drawio-chart-skill",
      },
    ],
  },
  {
    text: "AI Coding in Practice",
    icon: ICONS.PROJECT,
    children: [
      {
        text: "IntelliJ IDEA with Qoder: Practical Scenarios",
        link: "cases/idea-qoder-plugin",
      },
      {
        text: "Trae with MiniMax: Practical Scenarios",
        link: "cases/trae-m2.7",
      },
      {
        text: "Using Third-Party Models with Claude Code",
        link: "cases/cc-glm5.1",
      },
      {
        text: "DeepSeek V4 with Claude Code",
        link: "cases/deepseek-v4-claude-code",
      },
      {
        text: "MiniMax M3 with Claude Code",
        link: "cases/cc-m3",
      },
      {
        text: "Kimi K3: Practical Scenarios",
        link: "cases/kimi-k3",
      },
      {
        text: "IntelliJ IDEA with CC GUI",
        link: "project/cc-guide",
      },
    ],
  },
]);
