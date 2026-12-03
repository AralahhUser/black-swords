import { hashPassword } from "../_lib/auth.js";
import { ensureSchema, getSql } from "../_lib/db.js";

const json = (res, status, body) => {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8").end(JSON.stringify(body));
};

const readJson = async (req) => {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
};

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") return json(res, 405, { error: "Método no permitido." });

  try {
    const body = req.method === "GET"
      ? Object.fromEntries(new URL(req.url, `http://${req.headers.host || "localhost"}`).searchParams.entries())
      : await readJson(req);
    const suppliedToken = req.method === "GET" ? body.token : req.headers["x-admin-reset-token"];
    if (!process.env.ADMIN_RESET_TOKEN || suppliedToken !== process.env.ADMIN_RESET_TOKEN) {
      return json(res, 404, { error: "No encontrado." });
    }
    const id = String(body.id || "").trim();
    const password = String(body.password || "");
    if (id.length < 3 || password.length < 8) {
      return json(res, 400, { error: "El ID o la contraseña no cumplen los requisitos." });
    }

    await ensureSchema();
    const sql = getSql();
    const [admin] = await sql`select id from bs_admin_users order by created_at asc limit 1`;
    if (admin) {
      await sql`
        update bs_admin_users
        set id = ${id}, password_hash = ${hashPassword(password)}, updated_at = now()
        where id = ${admin.id}
      `;
    } else {
      await sql`insert into bs_admin_users (id, password_hash) values (${id}, ${hashPassword(password)})`;
    }

    return json(res, 200, { ok: true });
  } catch (error) {
    console.error("admin-reset", error);
    return json(res, 500, { error: "No se pudo restablecer el acceso." });
  }
}
