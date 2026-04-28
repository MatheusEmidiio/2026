/**
 * Corrige a estrutura das tabelas existentes no banco.
 * Execute com: node --env-file=.env corrigir_tabelas.js
 */
import mysql2 from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

console.log("\n🔧 Corrigindo estrutura das tabelas...\n");
let conn;
try {
  conn = await mysql2.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "rotarydb",
  });
  console.log("✅ Conectado!\n");

  const alteracoes = [
    // categorias — adiciona status se não existir
    [`ALTER TABLE categorias ADD COLUMN status ENUM('ATIVO','INATIVO') DEFAULT 'ATIVO'`, "categorias.status"],
    // fornecedores — adiciona colunas que podem faltar
    [`ALTER TABLE fornecedores ADD COLUMN cpf VARCHAR(14)`, "fornecedores.cpf"],
    [`ALTER TABLE fornecedores ADD COLUMN tipo_pessoa ENUM('PF','PJ') DEFAULT 'PJ'`, "fornecedores.tipo_pessoa"],
    [`ALTER TABLE fornecedores ADD COLUMN bairro VARCHAR(100)`, "fornecedores.bairro"],
    [`ALTER TABLE fornecedores ADD COLUMN cidade VARCHAR(100)`, "fornecedores.cidade"],
    [`ALTER TABLE fornecedores ADD COLUMN uf CHAR(2)`, "fornecedores.uf"],
    [`ALTER TABLE fornecedores ADD COLUMN cep VARCHAR(9)`, "fornecedores.cep"],
    [`ALTER TABLE fornecedores ADD COLUMN status ENUM('ATIVO','INATIVO') DEFAULT 'ATIVO'`, "fornecedores.status"],
    // emprestimos — adiciona tipo e data_agendamento
    [`ALTER TABLE emprestimos ADD COLUMN tipo ENUM('EMPRESTIMO','AGENDAMENTO') DEFAULT 'EMPRESTIMO'`, "emprestimos.tipo"],
    [`ALTER TABLE emprestimos ADD COLUMN data_agendamento DATE`, "emprestimos.data_agendamento"],
    [`ALTER TABLE emprestimos ADD COLUMN observacoes TEXT`, "emprestimos.observacoes"],
    // equipamentos — corrige ENUM dos campos status e estado_conservacao
    [`ALTER TABLE equipamentos MODIFY COLUMN status ENUM('DISPONIVEL','EMPRESTADO','MANUTENCAO','BAIXADO') DEFAULT 'DISPONIVEL'`, "equipamentos.status (ENUM corrigido)"],
    [`ALTER TABLE equipamentos MODIFY COLUMN estado_conservacao ENUM('Novo','Usado - Bom','Usado - Regular','Usado - Ruim') DEFAULT 'Novo'`, "equipamentos.estado_conservacao (ENUM corrigido)"],
    // equipamentos — adiciona estado_conservacao e status se não existir
    [`ALTER TABLE equipamentos ADD COLUMN patrimonio VARCHAR(50)`, "equipamentos.patrimonio"],
    [`ALTER TABLE equipamentos ADD COLUMN numero_serie VARCHAR(50)`, "equipamentos.numero_serie"],
    [`ALTER TABLE equipamentos ADD COLUMN estado_conservacao ENUM('Novo','Usado - Bom','Usado - Regular','Usado - Ruim') DEFAULT 'Novo'`, "equipamentos.estado_conservacao"],
    [`ALTER TABLE equipamentos ADD COLUMN status ENUM('DISPONIVEL','EMPRESTADO','MANUTENCAO','BAIXADO') DEFAULT 'DISPONIVEL'`, "equipamentos.status"],
    // novas tabelas
    [`CREATE TABLE IF NOT EXISTS manutencoes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      equipamento_id INT NOT NULL,
      membro_cpf VARCHAR(11),
      data_entrada DATE NOT NULL,
      data_saida DATE,
      descricao TEXT NOT NULL,
      prestador VARCHAR(150),
      custo DECIMAL(10,2) DEFAULT 0,
      observacoes TEXT,
      status ENUM('ABERTA','CONCLUIDA','CANCELADA') DEFAULT 'ABERTA',
      FOREIGN KEY (equipamento_id) REFERENCES equipamentos(id)
    )`, "tabela manutencoes"],
    [`CREATE TABLE IF NOT EXISTS doadores (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(150) NOT NULL,
      tipo_pessoa ENUM('PF','PJ') DEFAULT 'PF',
      cpf VARCHAR(11), cnpj VARCHAR(14),
      telefone VARCHAR(20), email VARCHAR(150),
      endereco VARCHAR(200), cidade VARCHAR(100),
      uf CHAR(2), cep VARCHAR(8),
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`, "tabela doadores"],
  ];

  for (const [sql, nome] of alteracoes) {
    try {
      await conn.query(sql);
      console.log(`  ✅ ${nome}`);
    } catch (e) {
      if (e.code === "ER_DUP_FIELDNAME" || e.message.includes("Duplicate column")) {
        console.log(`  ℹ️  ${nome} (já existia)`);
      } else if (e.code === "ER_TABLE_EXISTS_ERROR") {
        console.log(`  ℹ️  ${nome} (já existia)`);
      } else {
        console.log(`  ⚠️  ${nome}: ${e.message}`);
      }
    }
  }

  console.log("\n🎉 Correção concluída! Reinicie o backend com: npm start\n");
} catch (err) {
  console.error("❌ Erro:", err.message);
} finally {
  if (conn) await conn.end();
}
