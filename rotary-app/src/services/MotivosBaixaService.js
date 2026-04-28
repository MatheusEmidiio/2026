import ApiService from "./ApiService.js";
class MotivosBaixaService {
  async listarTodos() { try { const r = await ApiService.get("motivosdebaixa"); return Array.isArray(r) ? r : r.data || []; } catch { return []; } }
  async cadastrar(d) { return await ApiService.post("motivosdebaixa", d); }
  async excluir(id) { return await ApiService.delete(`motivosdebaixa/${id}`); }
}
export default new MotivosBaixaService();
