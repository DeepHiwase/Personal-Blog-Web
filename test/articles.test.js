import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  createArticle,
  getArticle,
  listArticles,
  updateArticle,
  deleteArticle,
  formatDisplayDate,
} from "../src/articles.js";
import { createBasicAuth } from "../src/auth.js";

test("formatDisplayDate formats ISO date strings", () => {
  assert.equal(formatDisplayDate("2024-08-07"), "August 7, 2024");
});

test("article CRUD creates, reads, lists, updates, and deletes Markdown files", async () => {
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), "blog-test-"));
  try {
    const created = await createArticle(
      { title: "First Post", date: "2026-12-20", content: "# Hello\n\nWorld" },
      tmpDir
    );
    assert.equal(created.id, "1");
    assert.equal(created.title, "First Post");
    assert.match(created.html, /<h1>Hello<\/h1>/);

    const list = await listArticles(tmpDir);
    assert.equal(list.length, 1);

    const updated = await updateArticle(
      "1",
      { title: "Updated Post", date: "2026-12-22", content: "**Bold**" },
      tmpDir
    );
    assert.equal(updated.title, "Updated Post");
    assert.match(updated.html, /<strong>Bold<\/strong>/);

    const deleted = await deleteArticle("1", tmpDir);
    assert.equal(deleted, true);
    assert.equal(await getArticle("1", tmpDir), null);
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
});

test("createBasicAuth challenges missing/invalid credentials and allows valid credentials", () => {
  const middleware = createBasicAuth({ username: "admin", password: "secret" });

  const makeRes = () => {
    const res = {
      statusCode: 200,
      headers: {},
      body: null,
      setHeader(k, v) {
        this.headers[k] = v;
      },
      status(code) {
        this.statusCode = code;
        return this;
      },
      send(msg) {
        this.body = msg;
        return this;
      },
    };
    return res;
  };

  let nextCalled = false;
  const res1 = makeRes();
  middleware({ headers: {} }, res1, () => {
    nextCalled = true;
  });
  assert.equal(res1.statusCode, 401);
  assert.match(res1.headers["WWW-Authenticate"], /^Basic /);
  assert.equal(nextCalled, false);

  const token = Buffer.from("admin:secret").toString("base64");
  const res2 = makeRes();
  middleware({ headers: { authorization: `Basic ${token}` } }, res2, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
});
