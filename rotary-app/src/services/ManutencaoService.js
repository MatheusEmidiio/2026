import ApiService from "./ApiService.js";
class ManutencaoService {
  async listarTodos() { try { const r = await ApiService.get("manutencoes"); return Array.isArray(r) ? r : r.data || []; } catch { return []; } }
  async registrar(d) { return await ApiService.post("manutencoes", d); }
  async registrarSaida(id, d) { return await ApiService.patch(`manutencoes/${id}/saida`, d); }
}
export default new ManutencaoService();
