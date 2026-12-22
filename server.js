import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  listArticles,
  getArticle,
  createArticle,
  updateArticle,
  deleteArticle,
} from "./src/articles.js";
import { createBasicAuth } from "./src/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const requireAdmin = createBasicAuth();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

// Guest routes
app.get("/", (req, res) => {
  res.redirect("/home");
});

app.get("/home", async (req, res, next) => {
  try {
    const articles = await listArticles();
    res.render("home", { articles });
  } catch (err) {
    next(err);
  }
});

app.get("/article/:id", async (req, res, next) => {
  try {
    const article = await getArticle(req.params.id);
    if (!article) {
      return res.status(404).render("404");
    }
    res.render("article", { article });
  } catch (err) {
    next(err);
  }
});

// Admin routes (HTTP Basic Auth protected)
app.get("/admin", requireAdmin, async (req, res, next) => {
  try {
    const articles = await listArticles();
    res.render("admin", { articles });
  } catch (err) {
    next(err);
  }
});

app.get("/new", requireAdmin, (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  res.render("new", {
    values: { title: "", date: today, content: "" },
  });
});

app.post("/new", requireAdmin, async (req, res) => {
  const { title = "", date = "", content = "" } = req.body;
  try {
    await createArticle({ title, date, content });
    res.redirect("/admin");
  } catch (err) {
    res.status(400).render("new", {
      error: err.message,
      values: { title, date, content },
    });
  }
});

app.get("/edit/:id", requireAdmin, async (req, res, next) => {
  try {
    const article = await getArticle(req.params.id);
    if (!article) {
      return res.status(404).render("404");
    }
    res.render("edit", { article });
  } catch (err) {
    next(err);
  }
});

app.post("/edit/:id", requireAdmin, async (req, res) => {
  const { title = "", date = "", content = "" } = req.body;
  try {
    const updated = await updateArticle(req.params.id, {
      title,
      date,
      content,
    });
    if (!updated) {
      return res.status(404).render("404");
    }
    res.redirect("/admin");
  } catch (err) {
    res.status(400).render("edit", {
      error: err.message,
      article: { id: req.params.id, title, date, content },
    });
  }
});

app.post("/delete/:id", requireAdmin, async (req, res, next) => {
  try {
    await deleteArticle(req.params.id);
    res.redirect("/admin");
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Internal Server Error");
});

app.listen(PORT, () => {
  console.log(`Personal Blog running at http://localhost:${PORT}`);
});
