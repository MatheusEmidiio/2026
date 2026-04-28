import express from "express";
import BaixaPatrimonioController from "../controllers/BaixaPatrimonioController.js";
const router = express.Router();
router.get("/baixas",  BaixaPatrimonioController.listarTodos);
router.post("/baixas", BaixaPatrimonioController.registrar);
export default router;
