import pool from "../config/database.js";
import crypto from "crypto";

// Utilitário simples de hash SHA-256 (sem dependência externa)
// Para produção, recomendamos bcrypt: npm install bcrypt
function hashSenha(senha) {
  return crypto.createHash("sha256").update(senha).digest("hex");
}

class AuthModel {
  /**
   * Busca um usuário pelo e-mail e verifica a senha.
   * A tabela `usuarios` deve existir com as colunas:
   *   id, nome, email, senha_hash, cargo
   *
   * Se a tabela não existir ainda, este método cria uma tabela de demo
   * e insere um usuário padrão (admin@rotary.com / rotary123).
   */
  static async criarTabelaSeNaoExistir() {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        nome        VARCHAR(120) NOT NULL,
        email       VARCHAR(255) NOT NULL UNIQUE,
        senha_hash  VARCHAR(64)  NOT NULL,
        cargo       VARCHAR(80)  DEFAULT 'membro',
        criado_em   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insere usuário padrão se a tabela estiver vazia
    const [rows] = await pool.query("SELECT COUNT(*) as total FROM usuarios");
    if (rows[0].total === 0) {
      const senhaHash = hashSenha("rotary123");
      await pool.query(
        `INSERT INTO usuarios (nome, email, senha_hash, cargo)
         VALUES (?, ?, ?, ?)`,
        ["Administrador", "admin@rotary.com", senhaHash, "admin"]
      );
    }
  }

  /** Autentica email + senha. Retorna o usuário sem senha_hash ou null. */
  static async autenticar(email, senha) {
    await this.criarTabelaSeNaoExistir();

    const senhaHash = hashSenha(senha);
    const [rows] = await pool.query(
      `SELECT id, nome, email, cargo
       FROM usuarios
       WHERE email = ? AND senha_hash = ?
       LIMIT 1`,
      [email, senhaHash]
    );

    return rows.length > 0 ? rows[0] : null;
  }

  /** Verifica se um e-mail existe (para recuperação de senha). */
  static async emailExiste(email) {
    await this.criarTabelaSeNaoExistir();

    const [rows] = await pool.query(
      "SELECT id FROM usuarios WHERE email = ? LIMIT 1",
      [email]
    );
    return rows.length > 0;
  }
}

export default AuthModel;
