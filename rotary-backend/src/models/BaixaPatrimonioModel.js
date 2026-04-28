import pool from "../config/database.js";

class BaixaPatrimonioModel {
    static async listarTodos() {
        const [rows] = await pool.query(`
            SELECT bp.*, eq.nome AS equipamento, eq.patrimonio, mb.nome AS motivo_nome
            FROM baixas_equipamento bp
            JOIN equipamentos eq ON bp.equipamento_id = eq.id
            JOIN motivos_baixa mb ON bp.motivo_id = mb.id
            ORDER BY bp.data_baixa DESC
        `);
        return rows;
    }
    static async registrar(dados) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();
            const { equipamento_id, motivo_id, membro_cpf, data_baixa, observacao } = dados;
            const cpfMembro = membro_cpf ? membro_cpf.replace(/\D/g, "") : null;
            const [eq] = await connection.query(`SELECT id FROM equipamentos WHERE id = ?`, [equipamento_id]);
            if (eq.length === 0) throw new Error("Equipamento não encontrado");
            const [result] = await connection.query(
                `INSERT INTO baixas_equipamento (equipamento_id, motivo_id, membro_cpf, data_baixa, observacao)
                 VALUES (?, ?, ?, ?, ?)`,
                [equipamento_id, motivo_id, cpfMembro, data_baixa, observacao || null]
            );
            await connection.query(`UPDATE equipamentos SET status = 'BAIXADO' WHERE id = ?`, [equipamento_id]);
            await connection.commit();
            return { id: result.insertId, ...dados };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
}
export default BaixaPatrimonioModel;
