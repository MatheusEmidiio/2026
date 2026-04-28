import express from "express";
import ManutencaoController from "../controllers/ManutencaoController.js";

const router = express.Router();
router.get("/manutencoes",               ManutencaoController.listarTodos);
router.post("/manutencoes",              ManutencaoController.registrar);
router.patch("/manutencoes/:id/saida",   ManutencaoController.registrarSaida);

export default router;
