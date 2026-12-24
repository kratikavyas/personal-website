import fs from "node:fs";
import path from "node:path";

export interface PrivateCornerContent {
  greeting: string;
  lines: string[];
}

export function getPrivateCornerContent(): PrivateCornerContent {
  const filePath = path.join(process.cwd(), "private", "corner.json");
  if (!fs.existsSync(filePath)) {
    return {
      greeting: "hello, again. 🫧",
      lines: ["This little corner is still growing.", "More soon, I guess."],
    };
  }
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw) as PrivateCornerContent;
}
