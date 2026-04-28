import pool from "../config/database.js";

class DoadorModel {
    static async listarTodos() {
        const [rows] = await pool.query("SELECT * FROM doadores ORDER BY nome");
        return rows;
    }
    static async cadastrar(dados) {
        const { nome, cpf, cnpj, tipo_pessoa, telefone, email, endereco, cidade, uf, cep } = dados;
        if (!nome) throw new Error("Nome é obrigatório");
        const [result] = await pool.query(
            `INSERT INTO doadores (nome, cpf, cnpj, tipo_pessoa, telefone, email, endereco, cidade, uf, cep)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [nome, cpf || null, cnpj || null, tipo_pessoa || "PF", telefone || null, email || null, endereco || null, cidade || null, uf || null, cep || null]
        );
        return { id: result.insertId, ...dados };
    }
    static async atualizar(id, dados) {
        await pool.query(`UPDATE doadores SET ? WHERE id = ?`, [dados, id]);
        return { id, ...dados };
    }
    static async excluir(id) {
        const [result] = await pool.query(`DELETE FROM doadores WHERE id = ?`, [id]);
        return result.affectedRows > 0;
    }
}
export default DoadorModel;
