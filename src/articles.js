import { readdir, readFile, writeFile, unlink, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
export const ARTICLES_DIR = path.join(ROOT, "..", "articles");

marked.setOptions({
  gfm: true,
  breaks: true,
});

export function formatDisplayDate(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-").map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function parseMarkdownFile(raw, id) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return {
      id,
      title: `Article ${id}`,
      date: "",
      formattedDate: "",
      content: raw.trim(),
      html: marked.parse(raw.trim()),
    };
  }

  const frontmatter = match[1];
  const content = match[2].trim();
  const meta = {};
  for (const line of frontmatter.split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx !== -1) {
      const key = line.slice(0, idx).trim();
      const value = line.slice(idx + 1).trim();
      meta[key] = value;
    }
  }

  const date = meta.date || "";
  return {
    id,
    title: meta.title || `Article ${id}`,
    date,
    formattedDate: formatDisplayDate(date),
    content,
    html: marked.parse(content),
  };
}

function serializeMarkdownFile({ title, date, content }) {
  const safeTitle = String(title ?? "").replace(/\r?\n/g, " ").trim();
  const safeDate = String(date ?? "").trim();
  const safeContent = String(content ?? "").trim();
  return `---\ntitle: ${safeTitle}\ndate: ${safeDate}\n---\n\n${safeContent}\n`;
}

function sanitizeId(id) {
  const clean = String(id ?? "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!clean) throw new Error("Invalid article ID.");
  return clean;
}

export async function listArticles(dir = ARTICLES_DIR) {
  await mkdir(dir, { recursive: true });
  const files = await readdir(dir);
  const mdFiles = files.filter((f) => f.endsWith(".md"));

  const articles = await Promise.all(
    mdFiles.map(async (file) => {
      const id = file.slice(0, -3);
      const raw = await readFile(path.join(dir, file), "utf8");
      return parseMarkdownFile(raw, id);
    })
  );

  return articles.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return Number(b.id) - Number(a.id) || b.id.localeCompare(a.id);
  });
}

export async function getArticle(id, dir = ARTICLES_DIR) {
  const safeId = sanitizeId(id);
  try {
    const raw = await readFile(path.join(dir, `${safeId}.md`), "utf8");
    return parseMarkdownFile(raw, safeId);
  } catch (err) {
    if (err.code === "ENOENT") return null;
    throw err;
  }
}

export async function createArticle(
  { title, date, content },
  dir = ARTICLES_DIR
) {
  if (!title || !title.trim()) {
    throw new Error("Title is required.");
  }
  await mkdir(dir, { recursive: true });
  const files = await readdir(dir);
  const numericIds = files
    .filter((f) => f.endsWith(".md"))
    .map((f) => Number(f.slice(0, -3)))
    .filter((n) => Number.isInteger(n) && n > 0);
  const nextId = String(numericIds.length > 0 ? Math.max(...numericIds) + 1 : 1);

  const articleDate =
    date && date.trim() ? date.trim() : new Date().toISOString().slice(0, 10);
  const body = serializeMarkdownFile({
    title,
    date: articleDate,
    content,
  });

  await writeFile(path.join(dir, `${nextId}.md`), body, "utf8");
  return getArticle(nextId, dir);
}

export async function updateArticle(
  id,
  { title, date, content },
  dir = ARTICLES_DIR
) {
  const safeId = sanitizeId(id);
  const existing = await getArticle(safeId, dir);
  if (!existing) return null;

  if (!title || !title.trim()) {
    throw new Error("Title is required.");
  }

  const body = serializeMarkdownFile({
    title,
    date: date && date.trim() ? date.trim() : existing.date,
    content,
  });

  await writeFile(path.join(dir, `${safeId}.md`), body, "utf8");
  return getArticle(safeId, dir);
}

export async function deleteArticle(id, dir = ARTICLES_DIR) {
  const safeId = sanitizeId(id);
  try {
    await unlink(path.join(dir, `${safeId}.md`));
    return true;
  } catch (err) {
    if (err.code === "ENOENT") return false;
    throw err;
  }
}
