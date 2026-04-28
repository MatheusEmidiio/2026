import express from "express";
import EmprestimoController from "../controllers/EmprestimoController.js";

const router = express.Router();

router.get("/emprestimos",                  EmprestimoController.listarTodos);
router.get("/emprestimos/agendamentos",     EmprestimoController.listarAgendamentos);
router.post("/emprestimos",                 EmprestimoController.registrar);
router.post("/emprestimos/agendar",         EmprestimoController.agendar);
router.patch("/emprestimos/:id/devolucao",  EmprestimoController.registrarDevolucao);
router.patch("/emprestimos/:id/renovacao",  EmprestimoController.registrarRenovacao);

export default router;
