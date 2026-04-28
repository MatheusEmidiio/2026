import ApiService from "./ApiService.js";

class BeneficiariosService {
  limparNumeros(valor) { return valor ? valor.replace(/\D/g, "") : ""; }

  formatarDataParaFront(data) {
    if (!data) return "";
    const s = data.split("T")[0];
    return s.replace(/^(\d{4})-(\d{2})-(\d{2})$/, (_, a, m, d) => `${d}/${m}/${a}`);
  }

  formatarDataParaBack(data) {
    if (!data) return "";
    return data.replace(/\D/g, "").replace(/^(\d{2})(\d{2})(\d{4})$/, "$3-$2-$1");
  }

  formatarParaFront(b) {
    return {
      nome:                  b.nome || "",
      cpf:                   b.cpf  || "",
      rg:                    b.rg   || "",
      data_nascimento:       this.formatarDataParaFront(b.data_nascimento),
      telefone:              b.telefone || "",
      email:                 b.email    || "",
      endereco:              b.endereco || "",
      bairro:                b.bairro   || "",
      cidade:                b.cidade   || "",
      uf:                    b.uf       || "",
      cep:                   b.cep      || "",
      contato_emergencia:    b.contato_emergencia    || "",
      telefone_emergencia:   b.telefone_emergencia   || "",
      necessidade_especifica:b.necessidade_especifica|| "",
    };
  }

  formatarParaBack(b) {
    return {
      nome:                  b.nome || "",
      cpf:                   this.limparNumeros(b.cpf),
      rg:                    this.limparNumeros(b.rg),
      data_nascimento:       this.formatarDataParaBack(b.data_nascimento),
      telefone:              this.limparNumeros(b.telefone),
      email:                 b.email    || "",
      endereco:              b.endereco || "",
      bairro:                b.bairro   || "",
      cidade:                b.cidade   || "",
      uf:                    (b.uf || "").toUpperCase(),
      cep:                   this.limparNumeros(b.cep),
      contato_emergencia:    b.contato_emergencia    || "",
      telefone_emergencia:   this.limparNumeros(b.telefone_emergencia),
      necessidade_especifica:b.necessidade_especifica|| "",
    };
  }

  async listarTodos() {
    try {
      const resposta = await ApiService.get("beneficiarios");
      const dados = Array.isArray(resposta) ? resposta : resposta?.data || [];
      return dados.map(b => this.formatarParaFront(b));
    } catch (error) {
      console.error("Erro ao listar beneficiários:", error);
      return [];
    }
  }

  async cadastrar(beneficiario) {
    try {
      return await ApiService.post("beneficiarios", this.formatarParaBack(beneficiario));
    } catch (error) {
      console.error("Erro ao cadastrar beneficiário:", error);
      throw error;
    }
  }

  async atualizar(cpf, beneficiario) {
    try {
      return await ApiService.put(`beneficiarios/${this.limparNumeros(cpf)}`, this.formatarParaBack(beneficiario));
    } catch (error) {
      throw error;
    }
  }

  async excluir(cpf) {
    try {
      return await ApiService.delete(`beneficiarios/${this.limparNumeros(cpf)}`);
    } catch (error) {
      throw error;
    }
  }
}

export default new BeneficiariosService();
