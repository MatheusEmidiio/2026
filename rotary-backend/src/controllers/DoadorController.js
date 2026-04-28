import DoadorModel from "../models/DoadorModel.js";

class DoadorController {
    static async listarTodos(req, res) {
        try { res.json(await DoadorModel.listarTodos()); }
        catch (error) { res.status(500).json({ error: error.message }); }
    }
    static async cadastrar(req, res) {
        try { res.status(201).json(await DoadorModel.cadastrar(req.body)); }
        catch (error) { res.status(400).json({ error: error.message }); }
    }
    static async atualizar(req, res) {
        try { res.json(await DoadorModel.atualizar(req.params.id, req.body)); }
        catch (error) { res.status(500).json({ error: error.message }); }
    }
    static async excluir(req, res) {
        try {
            const ok = await DoadorModel.excluir(req.params.id);
            ok ? res.json({ message: "Doador excluído" }) : res.status(404).json({ error: "Não encontrado" });
        } catch (error) { res.status(500).json({ error: error.message }); }
    }
}
export default DoadorController;
