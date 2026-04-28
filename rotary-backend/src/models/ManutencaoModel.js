import pool from "../config/database.js";

class ManutencaoModel {
    static async listarTodos() {
        const [rows] = await pool.query(`
            SELECT m.*, eq.nome AS equipamento, eq.patrimonio, mb.nome AS responsavel
            FROM manutencoes m
            JOIN equipamentos eq ON m.equipamento_id = eq.id
            LEFT JOIN membros mb ON m.membro_cpf = mb.cpf
            ORDER BY m.data_entrada DESC
        `);
        return rows;
    }

    static async registrar(dados) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();
            const { equipamento_id, membro_cpf, data_entrada, descricao, prestador } = dados;
            const cpfMembro = membro_cpf ? membro_cpf.replace(/\D/g, "") : null;

            const [eq] = await connection.query(`SELECT id FROM equipamentos WHERE id = ?`, [equipamento_id]);
            if (eq.length === 0) throw new Error("Equipamento não encontrado");

            const [result] = await connection.query(
                `INSERT INTO manutencoes (equipamento_id, membro_cpf, data_entrada, descricao, prestador, status)
                 VALUES (?, ?, ?, ?, ?, 'ABERTA')`,
                [equipamento_id, cpfMembro, data_entrada, descricao, prestador || null]
            );
            await connection.query(`UPDATE equipamentos SET status = 'MANUTENCAO' WHERE id = ?`, [equipamento_id]);
            await connection.commit();
            return { id: result.insertId, ...dados, status: "ABERTA" };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async registrarSaida(id, data_saida, custo, observacoes) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();
            const [man] = await connection.query(`SELECT * FROM manutencoes WHERE id = ?`, [id]);
            if (man.length === 0) throw new Error("Manutenção não encontrada");

            await connection.query(
                `UPDATE manutencoes SET status = 'CONCLUIDA', data_saida = ?, custo = ?, observacoes = ? WHERE id = ?`,
                [data_saida, custo || 0, observacoes || "", id]
            );
            await connection.query(`UPDATE equipamentos SET status = 'DISPONIVEL' WHERE id = ?`, [man[0].equipamento_id]);
            await connection.commit();
            return { id, status: "CONCLUIDA" };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
}

export default ManutencaoModel;
