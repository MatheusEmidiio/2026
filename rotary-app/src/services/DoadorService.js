import ApiService from "./ApiService.js";
class DoadorService {
  async listarTodos() { try { const r = await ApiService.get("doadores"); return Array.isArray(r) ? r : r.data || []; } catch { return []; } }
  async cadastrar(d) { return await ApiService.post("doadores", d); }
  async atualizar(id, d) { return await ApiService.put(`doadores/${id}`, d); }
  async excluir(id) { return await ApiService.delete(`doadores/${id}`); }
}
export default new DoadorService();
