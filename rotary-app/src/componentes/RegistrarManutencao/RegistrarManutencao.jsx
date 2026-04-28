import { useState, useEffect } from "react";
import "../shared/App.css";
import ManutencaoService from "../../services/ManutencaoService.js";
import EquipamentosService from "../../services/EquipamentosService.js";
import MembrosService from "../../services/MembrosService.js";

function RegistrarManutencao() {
  const [manutencoes, setManutencoes] = useState([]);
  const [equipamentos, setEquipamentos] = useState([]);
  const [membros, setMembros] = useState([]);
  const [form, setForm] = useState({ equipamento_id:"", membro_cpf:"", data_entrada:"", descricao:"", prestador:"" });
  const [saidaId, setSaidaId] = useState(null);
  const [formSaida, setFormSaida] = useState({ data_saida:"", custo:"", observacoes:"" });
  const [carregando, setCarregando] = useState(false);

  const carregar = async () => {
    setCarregando(true);
    const [man, eq, mem] = await Promise.allSettled([
      ManutencaoService.listarTodos(), EquipamentosService.listarTodos(), MembrosService.listarTodos()
    ]);
    if (man.status==="fulfilled") setManutencoes(man.value);
    if (eq.status==="fulfilled") setEquipamentos(eq.value.filter(e=>e.status!=="BAIXADO"));
    if (mem.status==="fulfilled") setMembros(mem.value);
    setCarregando(false);
  };
  useEffect(() => { carregar(); }, []);

  const set = (c, v) => setForm(p => ({...p, [c]: v}));
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.equipamento_id || !form.data_entrada || !form.descricao) return alert("Preencha os campos obrigatórios.");
    setCarregando(true);
    try {
      await ManutencaoService.registrar({ ...form, equipamento_id: Number(form.equipamento_id) });
      alert("Manutenção registrada!"); setForm({ equipamento_id:"", membro_cpf:"", data_entrada:"", descricao:"", prestador:"" }); carregar();
    } catch (err) { alert(`Erro: ${err.message}`); }
    finally { setCarregando(false); }
  };

  const handleSaida = async (e) => {
    e.preventDefault();
    if (!formSaida.data_saida) return alert("Informe a data de saída.");
    setCarregando(true);
    try {
      await ManutencaoService.registrarSaida(saidaId, formSaida);
      alert("Saída de manutenção registrada!"); setSaidaId(null); setFormSaida({ data_saida:"", custo:"", observacoes:"" }); carregar();
    } catch (err) { alert(`Erro: ${err.message}`); }
    finally { setCarregando(false); }
  };

  return (
    <div className="prototype-screen active">
      <div className="screen-frame">
        <div className="screen-header"><h3>🔧 Registrar Manutenção</h3></div>
        <div className="screen-content" style={{padding:"20px"}}>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Equipamento: *</label>
                <select className="form-control" value={form.equipamento_id} onChange={e=>set("equipamento_id",e.target.value)}>
                  <option value="">Selecione</option>
                  {equipamentos.map(eq=><option key={eq.id} value={eq.id}>{eq.nome} — {eq.patrimonio||"s/ patrimônio"} [{eq.status}]</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Membro Responsável:</label>
                <select className="form-control" value={form.membro_cpf} onChange={e=>set("membro_cpf",e.target.value)}>
                  <option value="">Selecione (opcional)</option>
                  {membros.map(m=><option key={m.cpf} value={m.cpf}>{m.nome}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Data de Entrada: *</label>
                <input type="date" className="form-control" value={form.data_entrada} onChange={e=>set("data_entrada",e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Descrição do Problema: *</label>
                <textarea className="form-control" rows={3} value={form.descricao} onChange={e=>set("descricao",e.target.value)} placeholder="Descreva o problema do equipamento..." />
              </div>
              <div className="form-group">
                <label>Prestador de Serviço:</label>
                <input className="form-control" value={form.prestador} onChange={e=>set("prestador",e.target.value)} placeholder="Nome da empresa ou técnico" />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-warning" disabled={carregando}>Registrar Entrada na Manutenção</button>
            </div>
          </form>
        </div>
      </div>
      <br/>
      <div className="screen-frame">
        <div className="screen-header"><h3>Manutenções em Andamento</h3></div>
        <div style={{padding:"16px"}}>
          <table className="table table-striped">
            <thead><tr><th>Equipamento</th><th>Problema</th><th>Prestador</th><th>Entrada</th><th>Status</th><th>Ação</th></tr></thead>
            <tbody>
              {manutencoes.length===0 ? <tr><td colSpan={6} style={{textAlign:"center"}}>Nenhuma manutenção.</td></tr>
               : manutencoes.map(m=>(
                <tr key={m.id}>
                  <td>{m.equipamento}</td><td>{m.descricao}</td><td>{m.prestador||"-"}</td>
                  <td>{m.data_entrada?.split("T")[0]}</td>
                  <td><span className={`badge ${m.status==="CONCLUIDA"?"bg-success":"bg-warning text-dark"}`}>{m.status}</span></td>
                  <td>
                    {m.status==="ABERTA" && <button className="btn btn-sm btn-success" onClick={()=>{setSaidaId(m.id);setFormSaida({data_saida:"",custo:"",observacoes:""})}}>✅ Saída</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {saidaId && (
            <form onSubmit={handleSaida} style={{marginTop:"16px",background:"#f8f9fa",padding:"16px",borderRadius:"8px"}}>
              <h6>Registrar Saída da Manutenção</h6>
              <div className="form-row" style={{marginTop:"12px"}}>
                <div className="form-group"><label>Data de Saída: *</label><input type="date" className="form-control" value={formSaida.data_saida} onChange={e=>setFormSaida(p=>({...p,data_saida:e.target.value}))} /></div>
                <div className="form-group"><label>Custo (R$):</label><input type="number" step="0.01" className="form-control" value={formSaida.custo} onChange={e=>setFormSaida(p=>({...p,custo:e.target.value}))} placeholder="0.00" /></div>
                <div className="form-group"><label>Observações:</label><input className="form-control" value={formSaida.observacoes} onChange={e=>setFormSaida(p=>({...p,observacoes:e.target.value}))} /></div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary me-2" onClick={()=>setSaidaId(null)}>Cancelar</button>
                <button type="submit" className="btn btn-success" disabled={carregando}>Confirmar Saída</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
export default RegistrarManutencao;
