import { useState, useEffect } from "react";
import "../shared/App.css";
import BaixaPatrimonioService from "../../services/BaixaPatrimonioService.js";
import EquipamentosService from "../../services/EquipamentosService.js";
import MotivosBaixaService from "../../services/MotivosBaixaService.js";
import MembrosService from "../../services/MembrosService.js";

function BaixaPatrimonio() {
  const [baixas, setBaixas] = useState([]);
  const [equipamentos, setEquipamentos] = useState([]);
  const [motivos, setMotivos] = useState([]);
  const [membros, setMembros] = useState([]);
  const [form, setForm] = useState({ equipamento_id:"", motivo_id:"", membro_cpf:"", data_baixa:"", observacao:"" });
  const [carregando, setCarregando] = useState(false);

  const carregar = async () => {
    setCarregando(true);
    const [b, eq, mot, mem] = await Promise.allSettled([
      BaixaPatrimonioService.listarTodos(), EquipamentosService.listarTodos(),
      MotivosBaixaService.listarTodos(), MembrosService.listarTodos()
    ]);
    if (b.status==="fulfilled") setBaixas(b.value);
    if (eq.status==="fulfilled") setEquipamentos(eq.value.filter(e => e.status !== "BAIXADO"));
    if (mot.status==="fulfilled") setMotivos(mot.value);
    if (mem.status==="fulfilled") setMembros(mem.value);
    setCarregando(false);
  };
  useEffect(() => { carregar(); }, []);

  const set = (c, v) => setForm(p => ({...p, [c]: v}));
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.equipamento_id || !form.motivo_id || !form.data_baixa) return alert("Preencha os campos obrigatórios.");
    setCarregando(true);
    try {
      await BaixaPatrimonioService.registrar({ ...form, equipamento_id: Number(form.equipamento_id), motivo_id: Number(form.motivo_id) });
      alert("Baixa de patrimônio registrada!");
      setForm({ equipamento_id:"", motivo_id:"", membro_cpf:"", data_baixa:"", observacao:"" });
      carregar();
    } catch (err) { alert(`Erro: ${err.message}`); }
    finally { setCarregando(false); }
  };

  return (
    <div className="prototype-screen active">
      <div className="screen-frame">
        <div className="screen-header"><h3>📉 Baixa de Patrimônio</h3></div>
        <div className="screen-content" style={{padding:"20px"}}>
          {motivos.length === 0 && <div className="login-dica">⚠️ Cadastre motivos de baixa na aba <strong>Motivos de Baixa</strong> antes de registrar.</div>}
          <form onSubmit={handleSubmit} style={{marginTop:"16px"}}>
            <div className="form-row">
              <div className="form-group">
                <label>Equipamento: *</label>
                <select className="form-control" value={form.equipamento_id} onChange={e=>set("equipamento_id",e.target.value)}>
                  <option value="">Selecione o equipamento</option>
                  {equipamentos.map(eq=><option key={eq.id} value={eq.id}>{eq.nome} — {eq.patrimonio || "sem patrimônio"}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Motivo: *</label>
                <select className="form-control" value={form.motivo_id} onChange={e=>set("motivo_id",e.target.value)}>
                  <option value="">Selecione o motivo</option>
                  {motivos.map(m=><option key={m.id} value={m.id}>{m.nome}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Membro Responsável:</label>
                <select className="form-control" value={form.membro_cpf} onChange={e=>set("membro_cpf",e.target.value)}>
                  <option value="">Selecione (opcional)</option>
                  {membros.map(m=><option key={m.cpf} value={m.cpf}>{m.nome}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Data da Baixa: *</label>
                <input type="date" className="form-control" value={form.data_baixa} onChange={e=>set("data_baixa",e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Observação:</label>
                <textarea className="form-control" rows={3} value={form.observacao} onChange={e=>set("observacao",e.target.value)} placeholder="Detalhes sobre a baixa..." />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-danger" disabled={carregando}>Registrar Baixa</button>
            </div>
          </form>
        </div>
      </div>
      <br/>
      <div className="screen-frame">
        <div className="screen-header"><h3>Baixas Registradas</h3></div>
        <div style={{padding:"16px"}}>
          <table className="table table-striped">
            <thead><tr><th>Equipamento</th><th>Patrimônio</th><th>Motivo</th><th>Data</th><th>Observação</th></tr></thead>
            <tbody>
              {baixas.length===0 ? <tr><td colSpan={5} style={{textAlign:"center"}}>Nenhuma baixa registrada.</td></tr>
               : baixas.map(b=>(
                <tr key={b.id}><td>{b.equipamento}</td><td>{b.patrimonio||"-"}</td><td>{b.motivo_nome}</td><td>{b.data_baixa?.split("T")[0]}</td><td>{b.observacao||"-"}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
export default BaixaPatrimonio;
