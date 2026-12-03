import "dotenv/config";
import express from "express";
import db from "./db.js";
import auth, { autenticar } from "./auth.js";
import doadores from "./routes/doadores.js";
import itens from "./routes/itens.js";
import doacoes from "./routes/doacoes.js";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) {
  console.error("Defina JWT_SECRET no .env com pelo menos 24 caracteres.");
  process.exit(1);
}

const app = express();
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", async (_req, res) => {
  try {
    await db.execute("SELECT 1");
    res.json({ status: "ok", banco: "ok" });
  } catch {
    res.status(500).json({ status: "erro", banco: "indisponível" });
  }
});

app.use("/api/auth", auth);
app.use("/api", autenticar);
app.use("/api/doadores", doadores);
app.use("/api/itens", itens);
app.use("/api/doacoes", doacoes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ erro: "Erro interno do servidor. Confira o terminal da API." });
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => console.log(`API rodando em http://localhost:${PORT}`));
