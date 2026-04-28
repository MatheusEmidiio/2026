/**
 * Execute com: node testar_conexao.js
 * 
 * Testa se o banco de dados está acessível e se a tabela usuarios existe.
 */
import mysql2 from "mysql2/promise";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

console.log("\n🔍 Testando conexão com o banco de dados...\n");
console.log("  DB_HOST:", process.env.DB_HOST || "(não definido)");
console.log("  DB_PORT:", process.env.DB_PORT || "(não definido)");
console.log("  DB_USER:", process.env.DB_USER || "(não definido)");
console.log("  DB_NAME:", process.env.DB_NAME || "(não definido)");
console.log("  DB_PASSWORD:", process.env.DB_PASSWORD ? "***" : "(não definido)");
console.log();

try {
  const conn = await mysql2.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  console.log("✅ Conexão com o MySQL OK!\n");

  // Verifica se tabela usuarios existe
  const [tables] = await conn.query(
    "SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'usuarios'",
    [process.env.DB_NAME]
  );

  if (tables.length === 0) {
    console.log("⚠️  Tabela 'usuarios' NÃO existe.");
    console.log("   Execute o arquivo database.sql no MySQL:\n");
    console.log("   mysql -u root -p rotarydb < database.sql\n");
  } else {
    console.log("✅ Tabela 'usuarios' existe!\n");

    const [users] = await conn.query("SELECT id, nome, email, cargo FROM usuarios");
    if (users.length === 0) {
      console.log("⚠️  Nenhum usuário cadastrado.");
      console.log("   Inserindo usuário padrão admin@rotary.com...");
      const hash = crypto.createHash("sha256").update("rotary123").digest("hex");
      await conn.query(
        "INSERT IGNORE INTO usuarios (nome, email, senha_hash, cargo) VALUES (?, ?, ?, ?)",
        ["Administrador", "admin@rotary.com", hash, "admin"]
      );
      console.log("✅ Usuário admin criado! Login: admin@rotary.com / rotary123\n");
    } else {
      console.log("✅ Usuários cadastrados:");
      users.forEach(u => console.log(`   - ${u.nome} (${u.email}) [${u.cargo}]`));
      console.log();
    }
  }

  await conn.end();
  console.log("🎉 Tudo pronto! Agora execute: npm start\n");
} catch (err) {
  console.error("❌ Erro:", err.message);
  console.error("   Código:", err.code);

  if (err.code === "ECONNREFUSED") {
    console.log("\n   → O MySQL não está rodando ou o DB_HOST/DB_PORT está errado.");
  } else if (err.code === "ER_ACCESS_DENIED_ERROR") {
    console.log("\n   → Usuário ou senha incorretos. Verifique DB_USER e DB_PASSWORD no .env");
  } else if (err.code === "ER_BAD_DB_ERROR") {
    console.log("\n   → Banco de dados não existe. Crie com:\n");
    console.log("   mysql -u root -p -e \"CREATE DATABASE rotarydb;\"\n");
  }
}
