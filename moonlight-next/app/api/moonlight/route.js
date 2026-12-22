import { NextResponse } from "next/server";
import { pool } from "../../../lib/db";

export async function GET() {
  try {
    const creatorsRes = await pool.query("SELECT * FROM creators");
    const postsRes = await pool.query("SELECT * FROM posts");

    return NextResponse.json({
      ok: true,
      creatorsCount: creatorsRes.rowCount,
      postsCount: postsRes.rowCount,
      creators: creatorsRes.rows,
      posts: postsRes.rows,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const title = String(body?.title || "").trim();
    if (!title) {
      return NextResponse.json({ ok: false, error: "Title is required" }, { status: 400 });
    }

    const cat = String(body?.cat || "films");
    const h = Number(body?.h ?? 0) || 0;
    const by = String(body?.by || "@you");
    const desc = String(body?.desc || "");
    const hue = Array.isArray(body?.hue) ? body.hue : [210, 260];
    const seg = Array.isArray(body?.seg) ? body.seg : [];
    const links = Array.isArray(body?.links) ? body.links : [];
    const stars = Number(body?.stars ?? 0) || 0;

    // Try standard column layout first; fallback to alternate column names if needed
    try {
      const ins = await pool.query(
        `INSERT INTO posts (cat, h, title, by, desc, hue, seg, links, stars)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8::jsonb, $9)
         RETURNING *`,
        [cat, h, title, by, desc, JSON.stringify(hue), JSON.stringify(seg), JSON.stringify(links), stars]
      );
      return NextResponse.json({ ok: true, post: ins.rows[0] }, { status: 201 });
    } catch {
      const insAlt = await pool.query(
        `INSERT INTO posts (category, time_offset, title, author_handle, description, hue, segments, links, stars)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8::jsonb, $9)
         RETURNING *`,
        [cat, h, title, by, desc, JSON.stringify(hue), JSON.stringify(seg), JSON.stringify(links), stars]
      );
      return NextResponse.json({ ok: true, post: insAlt.rows[0] }, { status: 201 });
    }
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    const body = await req.json();
    const id = body?.id;
    const delta = Number(body?.delta ?? 0);

    if (id === undefined || id === null || !Number.isFinite(delta) || delta === 0) {
      return NextResponse.json({ ok: false, error: "Valid id and delta are required" }, { status: 400 });
    }

    const upd = await pool.query(
      `UPDATE posts
       SET stars = GREATEST(0, COALESCE(stars, 0) + $1)
       WHERE id = $2
       RETURNING *`,
      [Math.trunc(delta), id]
    );

    if (!upd.rowCount) {
      return NextResponse.json({ ok: false, error: "Post not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, post: upd.rows[0] });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 500 }
    );
  }
}
