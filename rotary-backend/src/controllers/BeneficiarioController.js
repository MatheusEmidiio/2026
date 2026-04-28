import BeneficiarioModel from "../models/BeneficiarioModel.js";

class BeneficiarioController {
  static async listarTodos(req, res) {
    try {
      const { termo } = req.query;
      const beneficiarios = termo
        ? await BeneficiarioModel.buscarPorTermo(termo)
        : await BeneficiarioModel.listarTodos();
      res.json(beneficiarios);
    } catch (error) {
      console.error("Erro ao listar beneficiários:", error);
      res.status(500).json({ message: "Erro ao listar beneficiários" });
    }
  }

  static async buscarPorTermo(req, res) {
    try {
      const { termo } = req.params;
      const beneficiarios = await BeneficiarioModel.buscarPorTermo(termo);
      if (beneficiarios.length === 0)
        return res.status(404).json({ message: "Beneficiário não encontrado" });
      res.json(beneficiarios);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar beneficiário" });
    }
  }

  static async cadastrar(req, res) {
    try {
      const {
        nome, cpf, rg, data_nascimento, telefone, email,
        endereco, bairro, cidade, uf, cep,
        contato_emergencia, telefone_emergencia, necessidade_especifica,
      } = req.body;

      if (!nome || !cpf || !rg || !data_nascimento || !telefone ||
          !endereco || !bairro || !cidade || !uf || !cep) {
        return res.status(400).json({ message: "Campos obrigatórios ausentes." });
      }

      // CPF: apenas dígitos, 11 caracteres
      const cpfLimpo = cpf.replace(/\D/g, "");
      if (cpfLimpo.length !== 11)
        return res.status(400).json({ message: "CPF inválido." });

      // UF em maiúsculas
      const ufUpper = uf.toUpperCase();
      if (!/^[A-Z]{2}$/.test(ufUpper))
        return res.status(400).json({ message: "UF inválida." });

      // Verifica CPF duplicado
      const existentes = await BeneficiarioModel.buscarPorTermo(cpfLimpo);
      if (existentes.length > 0)
        return res.status(400).json({ message: "CPF já cadastrado." });

      const novo = await BeneficiarioModel.cadastrar({
        nome, cpf: cpfLimpo,
        rg: rg.replace(/\D/g, ""),
        data_nascimento,
        telefone: telefone.replace(/\D/g, ""),
        email,
        endereco, bairro, cidade,
        uf: ufUpper,
        cep: cep.replace(/\D/g, ""),
        contato_emergencia, telefone_emergencia: telefone_emergencia?.replace(/\D/g, ""),
        necessidade_especifica,
      });
      res.status(201).json(novo);
    } catch (error) {
      console.error("Erro ao cadastrar beneficiário:", error);
      if (error.code === "ER_DUP_ENTRY")
        return res.status(400).json({ message: "CPF já cadastrado." });
      res.status(500).json({ message: "Erro ao cadastrar beneficiário.", detalhe: error.message });
    }
  }

  static async atualizar(req, res) {
    try {
      const { cpfAntigo } = req.params;
      const dados = req.body;
      if (dados.uf) dados.uf = dados.uf.toUpperCase();
      if (dados.cpf) dados.cpf = dados.cpf.replace(/\D/g, "");
      if (dados.rg) dados.rg = dados.rg.replace(/\D/g, "");
      if (dados.telefone) dados.telefone = dados.telefone.replace(/\D/g, "");
      if (dados.cep) dados.cep = dados.cep.replace(/\D/g, "");

      const atualizado = await BeneficiarioModel.atualizar(cpfAntigo.replace(/\D/g, ""), dados);
      res.json(atualizado);
    } catch (error) {
      console.error("Erro ao atualizar beneficiário:", error);
      res.status(500).json({ message: "Erro ao atualizar beneficiário.", detalhe: error.message });
    }
  }

  static async excluir(req, res) {
    try {
      const { cpf } = req.params;
      const resultado = await BeneficiarioModel.excluir(cpf.replace(/\D/g, ""));
      if (!resultado)
        return res.status(404).json({ message: "Beneficiário não encontrado" });
      res.json({ message: "Beneficiário excluído com sucesso" });
    } catch (error) {
      res.status(500).json({ message: "Erro ao excluir beneficiário" });
    }
  }
}

export default BeneficiarioController;
