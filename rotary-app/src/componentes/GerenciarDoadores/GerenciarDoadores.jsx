import { useState, useEffect } from "react";
import "../shared/App.css";
import DoadorService from "../../services/DoadorService.js";

function GerenciarDoadores() {
  const [doadores, setDoadores] = useState([]);
  const [form, setForm] = useState({ nome:"", tipo_pessoa:"PF", cpf:"", cnpj:"", telefone:"", email:"", endereco:"", cidade:"", uf:"", cep:"" });
  const [editando, setEditando] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [filtro, setFiltro] = useState("");

  const carregar = async () => { setCarregando(true); setDoadores(await DoadorService.listarTodos()); setCarregando(false); };
  useEffect(() => { carregar(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nome) return alert("Nome é obrigatório.");
    setCarregando(true);
    try {
      if (editando) { await DoadorService.atualizar(editando.id, form); alert("Doador atualizado!"); }
      else { await DoadorService.cadastrar(form); alert("Doador cadastrado!"); }
      await carregar(); cancelar();
    } catch (err) { alert(`Erro: ${err.message}`); }
    finally { setCarregando(false); }
  };

  const cancelar = () => { setForm({ nome:"", tipo_pessoa:"PF", cpf:"", cnpj:"", telefone:"", email:"", endereco:"", cidade:"", uf:"", cep:"" }); setEditando(null); };
  const editar = (d) => { setForm({...d}); setEditando(d); window.scrollTo(0,0); };
  const excluir = async (id) => { if (!confirm("Excluir doador?")) return; await DoadorService.excluir(id); carregar(); };
  const set = (c, v) => setForm(p => ({...p, [c]: v}));
  const filtrados = doadores.filter(d => d.nome?.toLowerCase().includes(filtro.toLowerCase()) || d.cpf?.includes(filtro) || d.cnpj?.includes(filtro));

  return (
    <div className="prototype-screen active">
      <div className="screen-frame">
        <div className="screen-header"><h3>👤 Gerenciar Doadores</h3></div>
        <div className="screen-content" style={{padding:"20px"}}>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Nome: *</label>
                <input className="form-control" value={form.nome} onChange={e=>set("nome",e.target.value)} placeholder="Nome completo" />
              </div>
              <div className="form-group">
                <label>Tipo:</label>
                <select className="form-control" value={form.tipo_pessoa} onChange={e=>set("tipo_pessoa",e.target.value)}>
                  <option value="PF">Pessoa Física</option>
                  <option value="PJ">Pessoa Jurídica</option>
                </select>
              </div>
              {form.tipo_pessoa === "PF"
                ? <div className="form-group"><label>CPF:</label><input className="form-control" value={form.cpf} onChange={e=>set("cpf",e.target.value)} placeholder="000.000.000-00" /></div>
                : <div className="form-group"><label>CNPJ:</label><input className="form-control" value={form.cnpj} onChange={e=>set("cnpj",e.target.value)} placeholder="00.000.000/0000-00" /></div>
              }
            </div>
            <div className="form-row">
              <div className="form-group"><label>Telefone:</label><input className="form-control" value={form.telefone} onChange={e=>set("telefone",e.target.value)} placeholder="(00) 00000-0000" /></div>
              <div className="form-group"><label>E-mail:</label><input className="form-control" type="email" value={form.email} onChange={e=>set("email",e.target.value)} placeholder="email@exemplo.com" /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Endereço:</label><input className="form-control" value={form.endereco} onChange={e=>set("endereco",e.target.value)} placeholder="Rua, número" /></div>
              <div className="form-group"><label>Cidade:</label><input className="form-control" value={form.cidade} onChange={e=>set("cidade",e.target.value)} /></div>
              <div className="form-group"><label>UF:</label><input className="form-control" value={form.uf} onChange={e=>set("uf",e.target.value.toUpperCase())} maxLength={2} /></div>
              <div className="form-group"><label>CEP:</label><input className="form-control" value={form.cep} onChange={e=>set("cep",e.target.value)} /></div>
            </div>
            <div className="form-actions">
              {editando && <button type="button" className="btn btn-secondary me-2" onClick={cancelar}>Cancelar</button>}
              <button type="submit" className="btn btn-primary" disabled={carregando}>{editando ? "Salvar Alterações" : "Cadastrar Doador"}</button>
            </div>
          </form>
        </div>
      </div>
      <br/>
      <div className="screen-frame">
        <div className="screen-header"><h3>Doadores Cadastrados</h3></div>
        <div style={{padding:"16px"}}>
          <input className="form-control mb-3" placeholder="Buscar doador..." value={filtro} onChange={e=>setFiltro(e.target.value)} />
          <table className="table table-striped">
            <thead><tr><th>Nome</th><th>Tipo</th><th>CPF/CNPJ</th><th>Telefone</th><th>Cidade/UF</th><th>Ações</th></tr></thead>
            <tbody>
              {filtrados.length === 0 ? <tr><td colSpan={6} style={{textAlign:"center"}}>Nenhum doador cadastrado.</td></tr>
               : filtrados.map(d => (
                <tr key={d.id}>
                  <td>{d.nome}</td>
                  <td>{d.tipo_pessoa}</td>
                  <td>{d.cpf || d.cnpj || "-"}</td>
                  <td>{d.telefone || "-"}</td>
                  <td>{d.cidade}{d.uf ? `/${d.uf}` : ""}</td>
                  <td>
                    <button className="btn btn-sm btn-warning me-1" onClick={()=>editar(d)}>✏️</button>
                    <button className="btn btn-sm btn-danger" onClick={()=>excluir(d.id)}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
export default GerenciarDoadores;
