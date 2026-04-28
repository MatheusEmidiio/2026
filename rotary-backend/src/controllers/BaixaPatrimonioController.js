import BaixaPatrimonioModel from "../models/BaixaPatrimonioModel.js";
class BaixaPatrimonioController {
    static async listarTodos(req, res) {
        try { res.json(await BaixaPatrimonioModel.listarTodos()); }
        catch (e) { res.status(500).json({ error: e.message }); }
    }
    static async registrar(req, res) {
        try {
            const { equipamento_id, motivo_id, membro_cpf, data_baixa, observacao } = req.body;
            if (!equipamento_id || !motivo_id || !data_baixa)
                return res.status(400).json({ error: "Campos obrigatórios ausentes" });
            res.status(201).json(await BaixaPatrimonioModel.registrar({ equipamento_id, motivo_id, membro_cpf, data_baixa, observacao }));
        } catch (e) { res.status(500).json({ error: e.message }); }
    }
}
export default BaixaPatrimonioController;
