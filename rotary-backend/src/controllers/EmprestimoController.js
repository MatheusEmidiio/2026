import EmprestimoModel from "../models/EmprestimoModel.js";

class EmprestimoController {
    static async listarTodos(req, res) {
        try {
            const emprestimos = await EmprestimoModel.listarTodos();
            res.json(emprestimos);
        } catch (error) {
            res.status(500).json({ error: "Erro ao listar empréstimos" });
        }
    }

    static async listarAgendamentos(req, res) {
        try {
            const agendamentos = await EmprestimoModel.listarAgendamentos();
            res.json(agendamentos);
        } catch (error) {
            res.status(500).json({ error: "Erro ao listar agendamentos" });
        }
    }

    static async registrar(req, res) {
        try {
            const { equipamento_id, beneficiario_cpf, membro_cpf, data_emprestimo, data_prevista_devolucao, observacoes } = req.body;
            if (!equipamento_id || !beneficiario_cpf || !data_emprestimo || !data_prevista_devolucao)
                return res.status(400).json({ error: "Campos obrigatórios ausentes" });
            if (new Date(data_prevista_devolucao) <= new Date(data_emprestimo))
                return res.status(400).json({ error: "Data de devolução deve ser posterior à data do empréstimo" });
            const novo = await EmprestimoModel.registrar({ equipamento_id, beneficiario_cpf, membro_cpf, data_emprestimo, data_prevista_devolucao, observacoes });
            res.status(201).json(novo);
        } catch (error) {
            const mensagensNegocio = [
                "Equipamento não encontrado","Equipamento não está disponível para empréstimo",
                "Este equipamento já possui um empréstimo ativo","Beneficiário não encontrado","Membro responsável não encontrado"
            ];
            if (mensagensNegocio.includes(error.message))
                return res.status(400).json({ error: error.message });
            res.status(500).json({ error: "Erro interno ao registrar empréstimo", detalhe: error.message });
        }
    }

    static async agendar(req, res) {
        try {
            const { equipamento_id, beneficiario_cpf, membro_cpf, data_agendamento, data_emprestimo, data_prevista_devolucao, observacoes } = req.body;
            if (!equipamento_id || !beneficiario_cpf || !data_emprestimo)
                return res.status(400).json({ error: "Campos obrigatórios ausentes" });
            const novo = await EmprestimoModel.agendar({ equipamento_id, beneficiario_cpf, membro_cpf, data_agendamento, data_emprestimo, data_prevista_devolucao, observacoes });
            res.status(201).json(novo);
        } catch (error) {
            res.status(500).json({ error: "Erro ao agendar empréstimo", detalhe: error.message });
        }
    }

    static async registrarDevolucao(req, res) {
        try {
            const { id } = req.params;
            const { data_devolucao, observacoes } = req.body;
            if (!data_devolucao)
                return res.status(400).json({ error: "Data de devolução é obrigatória" });
            const resultado = await EmprestimoModel.registrarDevolucao(id, data_devolucao, observacoes);
            res.json(resultado);
        } catch (error) {
            res.status(500).json({ error: "Erro ao registrar devolução", detalhe: error.message });
        }
    }

    static async registrarRenovacao(req, res) {
        try {
            const { id } = req.params;
            const { nova_data_prevista_devolucao, observacoes } = req.body;
            if (!nova_data_prevista_devolucao)
                return res.status(400).json({ error: "Nova data de devolução é obrigatória" });
            const resultado = await EmprestimoModel.registrarRenovacao(id, nova_data_prevista_devolucao, observacoes);
            res.json(resultado);
        } catch (error) {
            res.status(500).json({ error: "Erro ao renovar empréstimo", detalhe: error.message });
        }
    }
}

export default EmprestimoController;
