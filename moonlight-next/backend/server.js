require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { Pool } = require("pg");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
const supabaseBucket = process.env.SUPABASE_BUCKET || "moonlight";

const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
});

const isValidPgInt = (v) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 2147483647;
};

const toJsonParam = (v, fallback) => {
  if (Array.isArray(v) || (v && typeof v === "object")) return JSON.stringify(v);
  if (typeof v === "string") {
    try {
      JSON.parse(v);
      return v;
    } catch (_) {
      return JSON.stringify(fallback);
    }
  }
  return JSON.stringify(fallback);
};

app.get("/", (req, res) => {
  res.json({ ok: true, message: "Moonlight Express Backend is running!" });
});

app.post("/api/upload", upload.single("file"), async (req, res) => {
  try {
    if (!supabase) {
      return res.status(500).json({
        ok: false,
        error: "Supabase Storage is not configured (check SUPABASE_URL & key)",
      });
    }

    if (!req.file) {
      return res.status(400).json({ ok: false, error: "No file received" });
    }

    const folder = String(req.body?.folder || "uploads").replace(
      /[^a-z0-9_-]/gi,
      ""
    );
    const safeName = req.file.originalname.replace(/[^a-z0-9._-]/gi, "_");
    const filePath = `${folder || "uploads"}/${Date.now()}-${safeName}`;

    const { error } = await supabase.storage
      .from(supabaseBucket)
      .upload(filePath, req.file.buffer, {
        contentType: req.file.mimetype || "application/octet-stream",
        upsert: false,
      });

    if (error) {
      console.error("POST /api/upload storage error:", error);
      return res.status(500).json({ ok: false, error: error.message });
    }

    const { data } = supabase.storage.from(supabaseBucket).getPublicUrl(filePath);

    return res.json({
      ok: true,
      url: data.publicUrl,
      path: filePath,
      mime: req.file.mimetype || "application/octet-stream",
      name: req.file.originalname,
      size: req.file.size,
    });
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return res
      .status(500)
      .json({ ok: false, error: err.message || "Upload failed" });
  }
});

app.get("/api/moonlight", async (req, res) => {
  try {
    const creatorsRes = await pool.query("SELECT * FROM creators");
    const postsRes = await pool.query("SELECT * FROM posts ORDER BY id DESC");

    res.json({
      ok: true,
      creatorsCount: creatorsRes.rowCount,
      postsCount: postsRes.rowCount,
      creators: creatorsRes.rows,
      posts: postsRes.rows,
    });
  } catch (err) {
    console.error("GET /api/moonlight error:", err);
    res.status(500).json({ ok: false, error: err.message, code: err.code || null });
  }
});

app.post("/api/moonlight", async (req, res) => {
  try {
    const { cat, h, title, by, desc, hue, seg, links, stars, media } =
      req.body || {};

    const payload = {
      cat: cat || "films",
      time_offset: Number.isFinite(Number(h)) ? Number(h) : 0,
      title: (title && String(title).trim()) || "Untitled",
      author_handle: (by && String(by).trim()) || "@you",
      description: desc ?? "",
      hue: toJsonParam(hue, [210, 260]),
      segments: toJsonParam(seg, []),
      links: toJsonParam(links, []),
      stars: Number.isFinite(Number(stars)) ? Number(stars) : 0,
      media: media ? toJsonParam(media, null) : null,
    };

    let result;
    try {
      result = await pool.query(
        `INSERT INTO posts (cat, time_offset, title, author_handle, description, hue, segments, links, stars, media)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING *`,
        [
          payload.cat,
          payload.time_offset,
          payload.title,
          payload.author_handle,
          payload.description,
          payload.hue,
          payload.segments,
          payload.links,
          payload.stars,
          payload.media,
        ]
      );
    } catch (colErr) {
      // Fallback if the posts table does not have a `media` column yet
      if (colErr.code === "42703") {
        result = await pool.query(
          `INSERT INTO posts (cat, time_offset, title, author_handle, description, hue, segments, links, stars)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           RETURNING *`,
          [
            payload.cat,
            payload.time_offset,
            payload.title,
            payload.author_handle,
            payload.description,
            payload.hue,
            payload.segments,
            payload.links,
            payload.stars,
          ]
        );
      } else {
        throw colErr;
      }
    }

    res.status(201).json({ ok: true, post: result.rows[0] });
  } catch (err) {
    console.error("POST /api/moonlight error:", {
      message: err.message,
      code: err.code,
      detail: err.detail,
      column: err.column,
    });
    res.status(500).json({
      ok: false,
      error: err.message,
      code: err.code || null,
      detail: err.detail || null,
    });
  }
});

app.patch("/api/moonlight", async (req, res) => {
  try {
    const { id, delta } = req.body || {};
    if (!isValidPgInt(id)) {
      return res
        .status(400)
        .json({ ok: false, error: "Invalid post id for database update" });
    }

    const change = Number.isFinite(Number(delta)) ? Number(delta) : 0;

    const result = await pool.query(
      `UPDATE posts
       SET stars = GREATEST(0, COALESCE(stars, 0) + $1)
       WHERE id = $2
       RETURNING *`,
      [change, Number(id)]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ ok: false, error: "Post not found" });
    }

    res.json({ ok: true, post: result.rows[0] });
  } catch (err) {
    console.error("PATCH /api/moonlight error:", err);
    res.status(500).json({ ok: false, error: err.message, code: err.code || null });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Moonlight Express backend running on http://localhost:${PORT}`);
  });
}

module.exports = app;
