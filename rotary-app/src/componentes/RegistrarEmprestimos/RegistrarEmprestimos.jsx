import { useState, useEffect } from "react";
import "../shared/App.css";
import EmprestimosService from "../../services/EmprestimosService.js";
import EquipamentosService from "../../services/EquipamentosService.js";
import BeneficiariosService from "../../services/BeneficiariosService.js";
import MembrosService from "../../services/MembrosService.js";
import FormRegistrarEmprestimos from "./FormRegistrarEmprestimos.jsx";
import FormTabelaEmprestimos from "./FormTabelaEmprestimos.jsx";

function RegistrarEmprestimos() {
  const [emprestimos, setEmprestimos]     = useState([]);
  const [equipamentos, setEquipamentos]   = useState([]);
  const [beneficiarios, setBeneficiarios] = useState([]);
  const [membros, setMembros]             = useState([]);
  const [formData, setFormData] = useState({
    equipamento_id: "",
    beneficiario_cpf: "",
    membro_cpf: "",
    data_emprestimo: "",
    data_prevista_devolucao: "",
    observacoes: "",
  });
  const [filtro, setFiltro]   = useState("");
  const [erros, setErros]     = useState({});
  const [carregando, setCarregando] = useState(false);

  const carregarDados = async () => {
    setCarregando(true);
    try {
      const [emp, equip, benef, memb] = await Promise.allSettled([
        EmprestimosService.listarTodos(),
        EquipamentosService.listarTodos(),
        BeneficiariosService.listarTodos(),
        MembrosService.listarTodos(),
      ]);
      if (emp.status   === "fulfilled") setEmprestimos(emp.value);
      if (equip.status === "fulfilled") setEquipamentos(equip.value.filter(e => e.status === "DISPONIVEL" || !e.status));
      if (benef.status === "fulfilled") setBeneficiarios(benef.value);
      if (memb.status  === "fulfilled") setMembros(memb.value);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => { carregarDados(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validarFormulario()) return;
    setCarregando(true);
    try {
      await EmprestimosService.cadastrar(formData);
      alert("Empréstimo registrado com sucesso!");
      await carregarDados();
      handleCancelar();
    } catch (error) {
      alert(`Erro: ${error.message}`);
    } finally {
      setCarregando(false);
    }
  };

  const handleInputChange = (campo, valor) => setFormData(prev => ({ ...prev, [campo]: valor }));

  const validarFormulario = () => {
    const novosErros = {};
    if (!formData.equipamento_id)          novosErros.equipamento_id = "Equipamento é obrigatório";
    if (!formData.beneficiario_cpf)        novosErros.beneficiario_cpf = "Beneficiário é obrigatório";
    if (!formData.data_emprestimo)         novosErros.data_emprestimo = "Data do empréstimo é obrigatória";
    if (!formData.data_prevista_devolucao) novosErros.data_prevista_devolucao = "Data de devolução é obrigatória";
    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  };

  const handleCancelar = () => {
    setFormData({ equipamento_id: "", beneficiario_cpf: "", membro_cpf: "",
      data_emprestimo: "", data_prevista_devolucao: "", observacoes: "" });
    setErros({});
  };

  return (
    <div className="prototype-screen active">
      <div className="screen-frame">
        <div className="screen-header"><h3>Registrar Empréstimos</h3></div>
        <div className="screen-content">
          {carregando ? (
            <div className="text-center p-4"><p>Carregando...</p></div>
          ) : (
            <FormRegistrarEmprestimos
              formData={formData}
              onFormChange={handleInputChange}
              onSubmit={handleSubmit}
              erros={erros}
              onCancelar={handleCancelar}
              equipamentos={equipamentos}
              beneficiarios={beneficiarios}
              membros={membros}
            />
          )}
        </div>
      </div>
      <br />
      <div className="screen-frame">
        <div className="screen-header"><h3>Empréstimos Registrados</h3></div>
        <FormTabelaEmprestimos
          emprestimos={emprestimos}
          filtro={filtro}
          onFiltroChange={setFiltro}
        />
      </div>
    </div>
  );
}

export default RegistrarEmprestimos;
