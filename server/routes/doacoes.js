import { Router } from "express";
import db from "../db.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const admin = req.usuario.perfil === "admin";
    const params = [];
    let filtro = "";
    if (!admin) {
      const [doador] = await db.execute("SELECT id_doador FROM doador WHERE id_usuario = ?", [req.usuario.id]);
      if (!doador[0]) return res.status(404).json({ erro: "Cadastro de doador não encontrado." });
      filtro = "WHERE d.id_doador = ?";
      params.push(doador[0].id_doador);
    }
    const [rows] = await db.execute(
      `SELECT d.id_doacao, d.descricao, d.data_doacao, d.status,
              u.nome AS doador_nome, u.email AS doador_email,
              GROUP_CONCAT(CONCAT(i.nome, ' (', di.quantidade, ' ', i.unidade, ')') SEPARATOR ', ') AS itens
       FROM doacao d
       JOIN doador dr ON dr.id_doador = d.id_doador
       JOIN usuario u ON u.id_usuario = dr.id_usuario
       JOIN doacao_item di ON di.id_doacao = d.id_doacao
       JOIN item i ON i.id_item = di.id_item
       ${filtro}
       GROUP BY d.id_doacao
       ORDER BY d.data_doacao DESC`,
      params
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.post("/", async (req, res, next) => {
  const itens = Array.isArray(req.body.itens) ? req.body.itens : [];
  if (!itens.length) return res.status(400).json({ erro: "Adicione pelo menos um item à doação." });
  for (const item of itens) {
    if (!Number.isInteger(Number(item.id_item)) || !Number.isFinite(Number(item.quantidade)) || Number(item.quantidade) <= 0) {
      return res.status(400).json({ erro: "Confira os itens e as quantidades informadas." });
    }
  }

  const conexao = await db.getConnection();
  try {
    await conexao.beginTransaction();
    let idDoador;
    if (req.usuario.perfil === "admin") {
      idDoador = Number(req.body.id_doador);
      if (!Number.isInteger(idDoador) || idDoador <= 0) {
        await conexao.rollback();
        return res.status(400).json({ erro: "Selecione o doador responsável pela doação." });
      }
      const [doadorSelecionado] = await conexao.execute(
        "SELECT id_doador FROM doador WHERE id_doador = ?", [idDoador]
      );
      if (!doadorSelecionado[0]) {
        await conexao.rollback();
        return res.status(404).json({ erro: "Doador selecionado não encontrado." });
      }
    } else {
      const [rows] = await conexao.execute("SELECT id_doador FROM doador WHERE id_usuario = ?", [req.usuario.id]);
      if (!rows[0]) {
        await conexao.rollback();
        return res.status(404).json({ erro: "Cadastro de doador não encontrado." });
      }
      idDoador = rows[0].id_doador;
    }

    const [result] = await conexao.execute(
      "INSERT INTO doacao (id_doador, descricao) VALUES (?, ?)",
      [idDoador, String(req.body.descricao || "").trim() || null]
    );
    for (const item of itens) {
      await conexao.execute(
        "INSERT INTO doacao_item (id_doacao, id_item, quantidade) VALUES (?, ?, ?)",
        [result.insertId, Number(item.id_item), Number(item.quantidade)]
      );
    }
    await conexao.commit();
    res.status(201).json({ mensagem: "Doação registrada com sucesso.", id_doacao: result.insertId });
  } catch (e) {
    await conexao.rollback();
    next(e);
  } finally { conexao.release(); }
});

export default router;
