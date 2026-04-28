import ManutencaoModel from "../models/ManutencaoModel.js";

class ManutencaoController {
    static async listarTodos(req, res) {
        try {
            res.json(await ManutencaoModel.listarTodos());
        } catch (error) {
            res.status(500).json({ error: "Erro ao listar manutenções", detalhe: error.message });
        }
    }
    static async registrar(req, res) {
        try {
            const { equipamento_id, membro_cpf, data_entrada, descricao, prestador } = req.body;
            if (!equipamento_id || !data_entrada || !descricao)
                return res.status(400).json({ error: "Campos obrigatórios ausentes" });
            res.status(201).json(await ManutencaoModel.registrar({ equipamento_id, membro_cpf, data_entrada, descricao, prestador }));
        } catch (error) {
            res.status(500).json({ error: "Erro ao registrar manutenção", detalhe: error.message });
        }
    }
    static async registrarSaida(req, res) {
        try {
            const { id } = req.params;
            const { data_saida, custo, observacoes } = req.body;
            if (!data_saida) return res.status(400).json({ error: "Data de saída é obrigatória" });
            res.json(await ManutencaoModel.registrarSaida(id, data_saida, custo, observacoes));
        } catch (error) {
            res.status(500).json({ error: "Erro ao registrar saída", detalhe: error.message });
        }
    }
}

export default ManutencaoController;
