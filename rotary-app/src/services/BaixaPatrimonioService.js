import ApiService from "./ApiService.js";
class BaixaPatrimonioService {
  async listarTodos() { try { const r = await ApiService.get("baixas"); return Array.isArray(r) ? r : r.data || []; } catch { return []; } }
  async registrar(d) { return await ApiService.post("baixas", d); }
}
export default new BaixaPatrimonioService();
