import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "./db.js";
import { validarLogin, validarCadastro } from "./validacao.js";

const router = Router();

router.post("/login", async (req, res, next) => {
  try {
    const erro = validarLogin(req.body);
    if (erro) return res.status(400).json({ erro });

    const email = String(req.body.email).trim().toLowerCase();
    const [rows] = await db.execute(
      `SELECT id_usuario, nome, email, senha_hash, perfil
       FROM usuario WHERE email = ?`,
      [email]
    );
    const usuario = rows[0];
    const confere = usuario && await bcrypt.compare(String(req.body.senha), usuario.senha_hash);
    if (!confere) return res.status(401).json({ erro: "E-mail ou senha inválidos." });

    const token = jwt.sign(
      { id: usuario.id_usuario, nome: usuario.nome, perfil: usuario.perfil },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
    );
    return res.json({
      token,
      usuario: { id: usuario.id_usuario, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil }
    });
  } catch (erro) { next(erro); }
});

router.post("/cadastro", async (req, res, next) => {
  const erro = validarCadastro(req.body);
  if (erro) return res.status(400).json({ erro });

  const nome = String(req.body.nome).trim();
  const email = String(req.body.email).trim().toLowerCase();
  const senhaHash = await bcrypt.hash(String(req.body.senha), 10);
  const telefone = String(req.body.telefone || "").trim() || null;
  const conexao = await db.getConnection();

  try {
    await conexao.beginTransaction();
    const [result] = await conexao.execute(
      "INSERT INTO usuario (nome, email, senha_hash, perfil) VALUES (?, ?, ?, 'doador')",
      [nome, email, senhaHash]
    );
    await conexao.execute(
      "INSERT INTO doador (id_usuario, telefone) VALUES (?, ?)",
      [result.insertId, telefone]
    );
    await conexao.commit();
    return res.status(201).json({ mensagem: "Cadastro realizado. Agora entre com seu e-mail e senha." });
  } catch (e) {
    await conexao.rollback();
    if (e.code === "ER_DUP_ENTRY") return res.status(409).json({ erro: "Este e-mail já está cadastrado." });
    next(e);
  } finally { conexao.release(); }
});

export function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization || "";
  const token = cabecalho.startsWith("Bearer ") ? cabecalho.slice(7) : null;
  if (!token) return res.status(401).json({ erro: "Token ausente." });
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ erro: "Token inválido ou expirado. Entre novamente." });
  }
}

export function somenteAdmin(req, res, next) {
  if (req.usuario?.perfil !== "admin") return res.status(403).json({ erro: "Acesso permitido somente ao administrador." });
  next();
}

export default router;
