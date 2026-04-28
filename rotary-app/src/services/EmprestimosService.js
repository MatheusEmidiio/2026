import ApiService from "./ApiService.js";

class EmprestimosService {
  async listarTodos() {
    try {
      const resposta = await ApiService.get("emprestimos");
      return Array.isArray(resposta) ? resposta : resposta.data || [];
    } catch (error) {
      console.error("Erro ao listar empréstimos:", error);
      return [];
    }
  }

  async cadastrar(emprestimo) {
    try {
      return await ApiService.post("emprestimos", {
        equipamento_id:          Number(emprestimo.equipamento_id),
        beneficiario_cpf:        emprestimo.beneficiario_cpf.replace(/\D/g, ""),
        membro_cpf:              emprestimo.membro_cpf?.replace(/\D/g, "") || null,
        data_emprestimo:         emprestimo.data_emprestimo,
        data_prevista_devolucao: emprestimo.data_prevista_devolucao,
        observacoes:             emprestimo.observacoes || "",
      });
    } catch (error) {
      console.error("Erro ao cadastrar empréstimo:", error);
      throw error;
    }
  }
}

export default new EmprestimosService();
