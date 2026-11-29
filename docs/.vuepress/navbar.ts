import { navbar } from "vuepress-theme-hope";

export default navbar([
  { text: "Backend Development", icon: "mdi:language-java", link: "/home.md" },
  { text: "Computer Science", icon: "mdi:desktop-classic", link: "/cs-basics/" },
  { text: "AI Development", icon: "mdi:robot-outline", link: "/ai/" },
  { text: "AI Coding", icon: "mdi:code-tags", link: "/ai-coding/" },
  {
    text: "Recommended Reading",
    icon: "mdi:book-open-page-variant-outline",
    children: [
      { text: "Learning Roadmaps", icon: "mdi:map-outline", link: "/roadmap/" },
      { text: "Open-Source Projects", icon: "mdi:github", link: "/open-source-project/" },
      {
        text: "Technical Books",
        icon: "mdi:book-open-page-variant-outline",
        link: "/books/",
      },
      {
        text: "Articles and Career",
        icon: "mdi:code-tags",
        link: "/high-quality-technical-articles/",
      },
    ],
  },
  {
    text: "About",
    icon: "mdi:information-outline",
    children: [
      {
        text: "About the Author",
        icon: "mdi:account-edit-outline",
        link: "/about-the-author/",
      },
      {
        text: "PDF Resources",
        icon: "mdi:file-pdf-box",
        link: "/interview-preparation/pdf-interview-javaguide.md",
      },
      {
        text: "Interview Practice",
        icon: "mdi:file-pdf-box",
        link: "https://interview.javaguide.cn/home.html",
      },
      {
        text: "Changelog",
        icon: "mdi:history",
        link: "/timeline/",
      },
    ],
  },
]);
