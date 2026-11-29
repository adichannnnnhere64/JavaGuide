import { arraySidebar } from "vuepress-theme-hope";
import { ICONS } from "./constants.js";

export const zhuanlan = arraySidebar([
  {
    text: "Hands-On Projects",
    icon: ICONS.PROJECT,
    collapsible: false,
    children: [
      { text: "Spring AI Interview Platform", link: "interview-guide" },
      { text: "Build an RPC Framework", link: "handwritten-rpc-framework" },
    ],
  },
  {
    text: "Interview Resources",
    icon: ICONS.INTERVIEW,
    collapsible: false,
    children: [
      { text: "Java Interview Handbook", link: "java-mian-shi-zhi-bei" },
      {
        text: "Backend System Design and Scenario Questions",
        link: "back-end-interview-high-frequency-system-design-and-scenario-questions",
      },
      { text: "Essential Java Source Code Reading", link: "source-code-reading" },
    ],
  },
]);
