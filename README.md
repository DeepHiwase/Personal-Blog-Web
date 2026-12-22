# Personal Blog Web

A minimalistic, server-rendered personal blog where you can write, publish, edit, and delete articles stored as Markdown files on the filesystem.

Project URL: https://roadmap.sh/projects/personal-blog

## Sections & Pages

### Guest Section (Public)
- **Home Page (`/home`)**: Displays the list of published articles with their publication dates.
- **Article Page (`/article/:id`)**: Displays the full rendered Markdown content of an article along with its publication date.

### Admin Section (Protected)
- **Dashboard (`/admin`)**: Lists all published articles with `+ Add`, `Edit`, and `Delete` actions.
- **New Article Page (`/new`)**: Form to create and publish a new article (Title, Publishing Date, Markdown Content).
- **Edit Article Page (`/edit/:id`)**: Form to update an existing article's title, publishing date, and Markdown content.

## Tech Stack & Design Choices

- **Backend**: Node.js + Express (server-rendered HTML pages and form submissions, no separate REST API needed).
- **Storage**: Local filesystem (`articles/` directory) with each article saved as a **Markdown** (`.md`) file containing title, date, and content.
- **Templating Engine**: **EJS** (`ejs`) — plain JavaScript inside HTML templates with partials.
- **Frontend & Styling**: Pure HTML + CSS (no client-side JavaScript required) with minimalistic typography and dedicated Markdown prose styles (headings, blockquotes, code blocks, lists, links).
- **Authentication**: **HTTP Basic Authentication** on `/admin`, `/new`, and `/edit/:id` — triggers the native browser username/password popup without needing a separate login page.

## Screenshots

### Home Page
![Home Page](public/images/home.png)

### Admin Dashboard
![Admin Dashboard](public/images/admin.png)

### New Article
![New Article](public/images/new-article.png)

### Update Article
![Update Article](public/images/edit-article.png)

## Planned Project Structure

```text
Personal-Blog-Web/
├── articles/               # Markdown article files
├── views/
│   ├── partials/
│   │   ├── header.ejs
│   │   └── footer.ejs
│   ├── home.ejs
│   ├── article.ejs
│   ├── admin.ejs
│   ├── new.ejs
│   └── edit.ejs
├── public/
│   └── styles.css          # Minimalistic blog & Markdown styles
├── server.js
├── package.json
└── README.md
```
