import mysql2 from "mysql2/promise";
import dotenv from "dotenv";
import crypto from "crypto";
dotenv.config();

console.log("\n🚀 Iniciando setup do banco de dados RotaryAssist...\n");
let conn;
try {
  conn = await mysql2.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
  });
  console.log("✅ Conectado ao MySQL!\n");

  const dbName = process.env.DB_NAME || "rotarydb";
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await conn.query(`USE \`${dbName}\``);
  console.log(`✅ Banco '${dbName}' pronto!\n`);
  console.log("📋 Criando tabelas...");

  await conn.query(`CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    senha_hash VARCHAR(64) NOT NULL,
    cargo VARCHAR(80) DEFAULT 'membro',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
  console.log("  ✅ usuarios");

  await conn.query(`CREATE TABLE IF NOT EXISTS categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    tipo ENUM('EQUIPAMENTO','FORNECEDOR') NOT NULL,
    descricao TEXT,
    status ENUM('ATIVO','INATIVO') DEFAULT 'ATIVO'
  )`);
  console.log("  ✅ categorias");

  await conn.query(`CREATE TABLE IF NOT EXISTS fornecedores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo_pessoa ENUM('PF','PJ') NOT NULL DEFAULT 'PJ',
    nome VARCHAR(150) NOT NULL,
    cpf VARCHAR(14),
    cnpj VARCHAR(18),
    telefone VARCHAR(20),
    email VARCHAR(150),
    endereco VARCHAR(200),
    bairro VARCHAR(100),
    cidade VARCHAR(100),
    uf CHAR(2),
    cep VARCHAR(9),
    status ENUM('ATIVO','INATIVO') DEFAULT 'ATIVO'
  )`);
  console.log("  ✅ fornecedores");

  await conn.query(`CREATE TABLE IF NOT EXISTS equipamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    patrimonio VARCHAR(50) UNIQUE,
    numero_serie VARCHAR(50),
    categoria_id INT,
    fornecedor_id INT,
    estado_conservacao ENUM('Novo','Usado - Bom','Usado - Regular','Usado - Ruim') DEFAULT 'Novo',
    status ENUM('DISPONIVEL','EMPRESTADO','MANUTENCAO','BAIXADO') DEFAULT 'DISPONIVEL',
    data_aquisicao DATE,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL,
    FOREIGN KEY (fornecedor_id) REFERENCES fornecedores(id) ON DELETE SET NULL
  )`);
  console.log("  ✅ equipamentos");

  await conn.query(`CREATE TABLE IF NOT EXISTS beneficiarios (
    nome VARCHAR(80) NOT NULL,
    cpf VARCHAR(11) NOT NULL PRIMARY KEY,
    rg VARCHAR(20) NOT NULL,
    data_nascimento DATE NOT NULL,
    telefone VARCHAR(11) NOT NULL,
    email VARCHAR(255),
    endereco VARCHAR(255) NOT NULL,
    bairro VARCHAR(80) NOT NULL,
    cidade VARCHAR(80) NOT NULL,
    uf CHAR(2) NOT NULL,
    cep VARCHAR(8) NOT NULL,
    contato_emergencia VARCHAR(80),
    telefone_emergencia VARCHAR(11),
    necessidade_especifica VARCHAR(255)
  )`);
  console.log("  ✅ beneficiarios");

  await conn.query(`CREATE TABLE IF NOT EXISTS membros (
    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(11) PRIMARY KEY,
    rg VARCHAR(20),
    email VARCHAR(150),
    telefone VARCHAR(20),
    data_nascimento DATE,
    data_ingresso DATE,
    endereco VARCHAR(200),
    bairro VARCHAR(100),
    cidade VARCHAR(100),
    uf CHAR(2) NOT NULL,
    cep VARCHAR(8),
    cargo VARCHAR(100),
    profissao VARCHAR(100),
    empresa VARCHAR(150)
  )`);
  console.log("  ✅ membros");

  await conn.query(`CREATE TABLE IF NOT EXISTS motivos_baixa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    status ENUM('ATIVO','INATIVO') DEFAULT 'ATIVO'
  )`);
  console.log("  ✅ motivos_baixa");

  await conn.query(`CREATE TABLE IF NOT EXISTS emprestimos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    equipamento_id INT NOT NULL,
    beneficiario_cpf CHAR(11) NOT NULL,
    membro_cpf CHAR(11),
    data_emprestimo DATE NOT NULL,
    data_prevista_devolucao DATE,
    data_devolucao DATE,
    status ENUM('ATIVO','DEVOLVIDO','ATRASADO') DEFAULT 'ATIVO',
    observacoes TEXT,
    data_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (equipamento_id) REFERENCES equipamentos(id),
    FOREIGN KEY (beneficiario_cpf) REFERENCES beneficiarios(cpf),
    FOREIGN KEY (membro_cpf) REFERENCES membros(cpf)
  )`);
  console.log("  ✅ emprestimos");

  await conn.query(`CREATE TABLE IF NOT EXISTS baixas_equipamento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    equipamento_id INT NOT NULL,
    motivo_id INT NOT NULL,
    membro_cpf VARCHAR(11),
    data_baixa DATE NOT NULL,
    observacao TEXT,
    FOREIGN KEY (equipamento_id) REFERENCES equipamentos(id),
    FOREIGN KEY (motivo_id) REFERENCES motivos_baixa(id)
  )`);
  console.log("  ✅ baixas_equipamento\n");


  await conn.query(`CREATE TABLE IF NOT EXISTS manutencoes (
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
  )`);
  console.log("  ✅ manutencoes");

  await conn.query(`CREATE TABLE IF NOT EXISTS doadores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    tipo_pessoa ENUM('PF','PJ') DEFAULT 'PF',
    cpf VARCHAR(11),
    cnpj VARCHAR(14),
    telefone VARCHAR(20),
    email VARCHAR(150),
    endereco VARCHAR(200),
    cidade VARCHAR(100),
    uf CHAR(2),
    cep VARCHAR(8),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
  console.log("  ✅ doadores");

  // Adiciona coluna tipo e data_agendamento em emprestimos se não existir
  try {
    await conn.query(`ALTER TABLE emprestimos ADD COLUMN tipo ENUM('EMPRESTIMO','AGENDAMENTO') DEFAULT 'EMPRESTIMO'`);
    await conn.query(`ALTER TABLE emprestimos ADD COLUMN data_agendamento DATE`);
    console.log("  ✅ emprestimos (colunas tipo e data_agendamento adicionadas)");
  } catch(e) {
    if (!e.message.includes('Duplicate column')) console.log("  ℹ️  emprestimos já atualizado");
  }

  // Usuário admin
  const hash = crypto.createHash("sha256").update("rotary123").digest("hex");
  await conn.query(`INSERT IGNORE INTO usuarios (nome, email, senha_hash, cargo) VALUES (?, ?, ?, ?)`,
    ["Administrador", "admin@rotary.com", hash, "admin"]);
  console.log("✅ Usuário admin pronto!");
  console.log("   📧 admin@rotary.com  🔑 rotary123\n");

  const [tables] = await conn.query("SHOW TABLES");
  console.log(`✅ Total de tabelas: ${tables.length}`);
  console.log("\n🎉 Setup concluído! Agora execute: npm start\n");
} catch (err) {
  console.error("\n❌ Erro:", err.message, "| Código:", err.code);
  if (err.code === "ECONNREFUSED") console.log("   → MySQL não está rodando.");
  else if (err.code === "ER_ACCESS_DENIED_ERROR") console.log("   → Usuário/senha incorretos no .env");
} finally {
  if (conn) await conn.end();
}
// Tabela manutencoes
