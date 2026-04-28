import express from "express";
import AuthController from "../controllers/AuthController.js";

const router = express.Router();

// POST /api/auth/login
router.post("/auth/login", AuthController.login);

// POST /api/auth/esqueci-senha
router.post("/auth/esqueci-senha", AuthController.esqueciSenha);

export default router;
