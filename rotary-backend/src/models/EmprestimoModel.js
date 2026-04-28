import pool from "../config/database.js";

class EmprestimoModel {

    static async listarTodos() {
        const [rows] = await pool.query(`
            SELECT e.*, eq.nome AS equipamento, eq.patrimonio,
                   b.nome AS beneficiario, m.nome AS responsavel
            FROM emprestimos e
            JOIN equipamentos eq ON e.equipamento_id = eq.id
            JOIN beneficiarios b ON e.beneficiario_cpf = b.cpf
            LEFT JOIN membros m ON e.membro_cpf = m.cpf
            WHERE e.tipo = 'EMPRESTIMO'
            ORDER BY e.data_emprestimo DESC
        `);
        return rows;
    }

    static async listarAgendamentos() {
        const [rows] = await pool.query(`
            SELECT e.*, eq.nome AS equipamento, eq.patrimonio,
                   b.nome AS beneficiario, m.nome AS responsavel
            FROM emprestimos e
            JOIN equipamentos eq ON e.equipamento_id = eq.id
            JOIN beneficiarios b ON e.beneficiario_cpf = b.cpf
            LEFT JOIN membros m ON e.membro_cpf = m.cpf
            WHERE e.tipo = 'AGENDAMENTO'
            ORDER BY e.data_emprestimo ASC
        `);
        return rows;
    }

    static async registrar(emprestimo) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();
            const { equipamento_id, beneficiario_cpf, membro_cpf, data_emprestimo, data_prevista_devolucao, observacoes } = emprestimo;

            const [eq] = await connection.query(`SELECT id, status FROM equipamentos WHERE id = ?`, [equipamento_id]);
            if (eq.length === 0) throw new Error("Equipamento não encontrado");
            if (eq[0].status !== "DISPONIVEL") throw new Error("Equipamento não está disponível para empréstimo");

            const cpfBenef = beneficiario_cpf.replace(/\D/g, "");
            const cpfMembro = membro_cpf ? membro_cpf.replace(/\D/g, "") : null;

            const [ben] = await connection.query(`SELECT cpf FROM beneficiarios WHERE cpf = ?`, [cpfBenef]);
            if (ben.length === 0) throw new Error("Beneficiário não encontrado");

            if (cpfMembro) {
                const [mem] = await connection.query(`SELECT cpf FROM membros WHERE cpf = ?`, [cpfMembro]);
                if (mem.length === 0) throw new Error("Membro responsável não encontrado");
            }

            const [result] = await connection.query(
                `INSERT INTO emprestimos (equipamento_id, beneficiario_cpf, membro_cpf, data_emprestimo, data_prevista_devolucao, status, tipo, observacoes)
                 VALUES (?, ?, ?, ?, ?, 'ATIVO', 'EMPRESTIMO', ?)`,
                [equipamento_id, cpfBenef, cpfMembro, data_emprestimo, data_prevista_devolucao, observacoes || null]
            );

            await connection.query(`UPDATE equipamentos SET status = 'EMPRESTADO' WHERE id = ?`, [equipamento_id]);
            await connection.commit();
            return { id: result.insertId, ...emprestimo, status: "ATIVO", tipo: "EMPRESTIMO" };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async agendar(emprestimo) {
        const { equipamento_id, beneficiario_cpf, membro_cpf, data_agendamento, data_emprestimo, data_prevista_devolucao, observacoes } = emprestimo;
        const cpfBenef = beneficiario_cpf.replace(/\D/g, "");
        const cpfMembro = membro_cpf ? membro_cpf.replace(/\D/g, "") : null;
        const [result] = await pool.query(
            `INSERT INTO emprestimos (equipamento_id, beneficiario_cpf, membro_cpf, data_agendamento, data_emprestimo, data_prevista_devolucao, status, tipo, observacoes)
             VALUES (?, ?, ?, ?, ?, ?, 'AGENDADO', 'AGENDAMENTO', ?)`,
            [equipamento_id, cpfBenef, cpfMembro, data_agendamento || data_emprestimo, data_emprestimo, data_prevista_devolucao || null, observacoes || null]
        );
        return { id: result.insertId, ...emprestimo, status: "AGENDADO", tipo: "AGENDAMENTO" };
    }

    static async registrarDevolucao(id, data_devolucao, observacoes) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();
            const [emp] = await connection.query(`SELECT * FROM emprestimos WHERE id = ?`, [id]);
            if (emp.length === 0) throw new Error("Empréstimo não encontrado");

            await connection.query(
                `UPDATE emprestimos SET status = 'DEVOLVIDO', data_devolucao = ?, observacoes = CONCAT(IFNULL(observacoes,''), ' | Devolução: ', ?) WHERE id = ?`,
                [data_devolucao, observacoes || "", id]
            );
            await connection.query(`UPDATE equipamentos SET status = 'DISPONIVEL' WHERE id = ?`, [emp[0].equipamento_id]);
            await connection.commit();
            return { id, data_devolucao, status: "DEVOLVIDO" };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async registrarRenovacao(id, nova_data_prevista_devolucao, observacoes) {
        const [emp] = await pool.query(`SELECT * FROM emprestimos WHERE id = ?`, [id]);
        if (emp.length === 0) throw new Error("Empréstimo não encontrado");
        if (emp[0].status !== "ATIVO") throw new Error("Só é possível renovar empréstimos ativos");

        await pool.query(
            `UPDATE emprestimos SET data_prevista_devolucao = ?, observacoes = CONCAT(IFNULL(observacoes,''), ' | Renovação: ', ?) WHERE id = ?`,
            [nova_data_prevista_devolucao, observacoes || "", id]
        );
        return { id, nova_data_prevista_devolucao, status: "ATIVO" };
    }
}

export default EmprestimoModel;
