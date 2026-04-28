import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const PORT = process.env.PORT || 3000;
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Auth
app.use("/api", (await import("./routes/AuthRoutes.js")).default);
// Módulos principais
app.use("/api", (await import("./routes/BeneficiarioRoutes.js")).default);
app.use("/api", (await import("./routes/MembroRoutes.js")).default);
app.use("/api", (await import("./routes/EquipamentoRoutes.js")).default);
app.use("/api", (await import("./routes/CategoriaRoutes.js")).default);
app.use("/api", (await import("./routes/FornecedorRoutes.js")).default);
app.use("/api", (await import("./routes/MotivosdebaixaRoutes.js")).default);
// Novos módulos
app.use("/api", (await import("./routes/EmprestimoRoutes.js")).default);
app.use("/api", (await import("./routes/ManutencaoRoutes.js")).default);
app.use("/api", (await import("./routes/DoadorRoutes.js")).default);
app.use("/api", (await import("./routes/BaixaPatrimonioRoutes.js")).default);

app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));

export default app;
