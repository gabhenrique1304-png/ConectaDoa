import { Router } from "express";
import db from "../db.js";
const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    const [rows] = await db.execute("SELECT id_item, nome, unidade FROM item WHERE ativo = TRUE ORDER BY nome");
    res.json(rows);
  } catch (e) { next(e); }
});

export default router;
