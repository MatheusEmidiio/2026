import ApiService from "./ApiService.js";

class EquipamentosService {
  normalizarCampo(obj, campo) { return obj[campo] || obj[campo.toUpperCase()] || ""; }
  limparString(valor) { return valor ? valor.toString().trim() : ""; }
  formatarDataParaFront(data) { return data ? data.split("T")[0] : ""; }
  formatarDataParaBack(data) {
    if (!data) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(data)) return data;
    const partes = data.split("/");
    if (partes.length === 3) return `${partes[2]}-${partes[1]}-${partes[0]}`;
    return data;
  }

  formatarParaFront(e) {
    return {
      id:                 this.normalizarCampo(e, "id"),
      nome:               this.normalizarCampo(e, "nome"),
      descricao:          this.normalizarCampo(e, "descricao"),
      categoria:          this.normalizarCampo(e, "categoria"),
      categoria_id:       this.normalizarCampo(e, "categoria_id"),
      fornecedor:         this.normalizarCampo(e, "fornecedor"),
      fornecedor_id:      this.normalizarCampo(e, "fornecedor_id"),
      patrimonio:         this.normalizarCampo(e, "patrimonio"),
      numero_serie:       this.normalizarCampo(e, "numero_serie"),
      estado_conservacao: this.normalizarCampo(e, "estado_conservacao"),
      status:             this.normalizarCampo(e, "status"),
      data_aquisicao:     this.formatarDataParaFront(this.normalizarCampo(e, "data_aquisicao")),
    };
  }

  formatarParaBack(e) {
    return {
      nome:               this.limparString(e.nome),
      descricao:          this.limparString(e.descricao),
      patrimonio:         this.limparString(e.patrimonio),
      numero_serie:       this.limparString(e.numero_serie),
      categoria_id:       e.categoria_id ? Number(e.categoria_id) : null,
      fornecedor_id:      e.fornecedor_id ? Number(e.fornecedor_id) : null,
      estado_conservacao: this.limparString(e.estado_conservacao),
      data_aquisicao:     this.formatarDataParaBack(e.data_aquisicao),
    };
  }

  normalizarResposta(resposta) {
    if (Array.isArray(resposta)) return resposta;
    if (resposta && typeof resposta === "object")
      return resposta.data || resposta.equipamentos || resposta.results || [resposta];
    return [];
  }

  async listarTodos() {
    try {
      const resposta = await ApiService.get("equipamentos");
      return this.normalizarResposta(resposta).map(this.formatarParaFront.bind(this));
    } catch (error) {
      console.error("Erro ao listar equipamentos:", error);
      return [];
    }
  }

  async excluir(id) {
    try {
      return await ApiService.delete(`equipamentos/${id}`);
    } catch (error) {
      console.error("Erro ao excluir equipamento:", error);
      throw error;
    }
  }

  async cadastrar(equipamento) {
    try {
      return await ApiService.post("equipamentos", this.formatarParaBack(equipamento));
    } catch (error) {
      console.error("Erro ao cadastrar equipamento:", error);
      throw error;
    }
  }

  async atualizar(id, equipamento) {
    try {
      return await ApiService.put(`equipamentos/${id}`, this.formatarParaBack(equipamento));
    } catch (error) {
      console.error("Erro ao atualizar equipamento:", error);
      throw error;
    }
  }

  async filtrar(filtro) {
    try {
      const equipamentos = await this.listarTodos();
      const filtroLower = filtro.toLowerCase();
      return equipamentos.filter(e =>
        Object.values(e).some(v => v && v.toString().toLowerCase().includes(filtroLower))
      );
    } catch (error) {
      throw error;
    }
  }
}

export default new EquipamentosService();
