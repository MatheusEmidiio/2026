import ApiService from "./ApiService.js";
class AgendamentoService {
  async listarTodos() { try { const r = await ApiService.get("emprestimos/agendamentos"); return Array.isArray(r) ? r : []; } catch { return []; } }
  async agendar(d) { return await ApiService.post("emprestimos/agendar", d); }
  async registrarDevolucao(id, d) { return await ApiService.patch(`emprestimos/${id}/devolucao`, d); }
  async registrarRenovacao(id, d) { return await ApiService.patch(`emprestimos/${id}/renovacao`, d); }
}
export default new AgendamentoService();
