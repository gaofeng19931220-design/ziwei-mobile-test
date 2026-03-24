import fs from "fs";
import path from "path";

let cachedKnowledge = null;

function readFile(filename) {
  const filePath = path.join(process.cwd(), "knowledge", filename);
  return fs.readFileSync(filePath, "utf-8");
}

export function getKnowledgeBundle() {
  if (cachedKnowledge) return cachedKnowledge;

  cachedKnowledge = [
    {
      title: "历法转换与时间边界规则",
      content: readFile("历法转换与时间边界规则.txt")
    },
    {
      title: "起紫微与天府对照表",
      content: readFile("起紫微与天府对照表.txt")
    },
    {
      title: "十四主星布星表",
      content: readFile("十四主星布星表.txt")
    },
    {
      title: "常用辅曜杂曜对照表",
      content: readFile("常用辅曜杂曜对照表.txt")
    },
    {
      title: "四化固定表",
      content: readFile("四化固定表.txt")
    }
  ];

  return cachedKnowledge;
}

export function buildKnowledgePrompt() {
  const docs = getKnowledgeBundle();
  return docs
    .map((doc) => `【知识文档：${doc.title}】\n${doc.content}`)
    .join("\n\n==============================\n\n");
}
