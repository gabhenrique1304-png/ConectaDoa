import "dotenv/config";
import bcrypt from "bcryptjs";
import db from "./db.js";

const email = "admin@conectadoa.com";
const senha = "Admin@12345";
const hash = await bcrypt.hash(senha, 10);

try {
  const [rows] = await db.execute("SELECT id_usuario FROM usuario WHERE email = ?", [email]);
  if (rows[0]) {
    await db.execute(
      "UPDATE usuario SET nome = ?, senha_hash = ?, perfil = 'admin' WHERE id_usuario = ?",
      ["Administrador", hash, rows[0].id_usuario]
    );
    console.log("Administrador atualizado.");
  } else {
    await db.execute(
      "INSERT INTO usuario (nome, email, senha_hash, perfil) VALUES (?, ?, ?, 'admin')",
      ["Administrador", email, hash]
    );
    console.log("Administrador criado.");
  }
  console.log(`E-mail: ${email}`);
  console.log(`Senha: ${senha}`);
} finally {
  await db.end();
}
