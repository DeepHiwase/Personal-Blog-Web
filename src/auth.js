import crypto from "node:crypto";

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createBasicAuth({
  username = process.env.ADMIN_USER || "admin",
  password = process.env.ADMIN_PASS || "admin123",
  realm = "Personal Blog Admin",
} = {}) {
  return function basicAuth(req, res, next) {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Basic ")) {
      res.setHeader("WWW-Authenticate", `Basic realm="${realm}", charset="UTF-8"`);
      return res.status(401).send("Authentication required.");
    }

    const encoded = header.slice(6).trim();
    const decoded = Buffer.from(encoded, "base64").toString("utf8");
    const colonIdx = decoded.indexOf(":");
    if (colonIdx === -1) {
      res.setHeader("WWW-Authenticate", `Basic realm="${realm}", charset="UTF-8"`);
      return res.status(401).send("Invalid credentials.");
    }

    const providedUser = decoded.slice(0, colonIdx);
    const providedPass = decoded.slice(colonIdx + 1);

    if (safeEqual(providedUser, username) && safeEqual(providedPass, password)) {
      return next();
    }

    res.setHeader("WWW-Authenticate", `Basic realm="${realm}", charset="UTF-8"`);
    return res.status(401).send("Invalid credentials.");
  };
}
