import { Router } from "express";
import db from "../db.js";
import { somenteAdmin } from "../auth.js";

const router = Router();

router.get("/", somenteAdmin, async (_req, res, next) => {
  try {
    const [rows] = await db.execute(
      `SELECT d.id_doador, u.nome, u.email, d.telefone, d.criado_em
       FROM doador d JOIN usuario u ON u.id_usuario = d.id_usuario
       ORDER BY u.nome`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.put("/:id", somenteAdmin, async (req, res, next) => {
  try {
    const { nome, email, telefone } = req.body;
    if (!String(nome || "").trim() || !String(email || "").trim()) {
      return res.status(400).json({ erro: "Nome e e-mail são obrigatórios." });
    }
    const [rows] = await db.execute("SELECT id_usuario FROM doador WHERE id_doador = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ erro: "Doador não encontrado." });
    await db.execute(
      "UPDATE usuario SET nome = ?, email = ? WHERE id_usuario = ?",
      [String(nome).trim(), String(email).trim().toLowerCase(), rows[0].id_usuario]
    );
    await db.execute("UPDATE doador SET telefone = ? WHERE id_doador = ?", [telefone || null, req.params.id]);
    res.json({ mensagem: "Doador atualizado." });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") return res.status(409).json({ erro: "Este e-mail já está em uso." });
    next(e);
  }
});

router.delete("/:id", somenteAdmin, async (req, res, next) => {
  try {
    const [rows] = await db.execute("SELECT id_usuario FROM doador WHERE id_doador = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ erro: "Doador não encontrado." });
    const [donations] = await db.execute("SELECT id_doacao FROM doacao WHERE id_doador = ? LIMIT 1", [req.params.id]);
    if (donations.length) return res.status(409).json({ erro: "Este doador possui doações registradas e não pode ser excluído." });
    await db.execute("DELETE FROM usuario WHERE id_usuario = ?", [rows[0].id_usuario]);
    res.json({ mensagem: "Doador excluído." });
  } catch (e) { next(e); }
});

export default router;
