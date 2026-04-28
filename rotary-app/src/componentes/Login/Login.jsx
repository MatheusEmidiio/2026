import { useState } from "react";
import "./Login.css";

function Login({ onLoginSuccess }) {
  const [tela, setTela] = useState("login");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [emailRecuperacao, setEmailRecuperacao] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagemSucesso, setMensagemSucesso] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setErro("");

    if (!email || !senha) {
      setErro("Preencha o e-mail e a senha.");
      return;
    }

    setCarregando(true);
    try {
      let response;
      try {
        response = await fetch("http://localhost:3000/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, senha }),
        });
      } catch {
        setErro(
          "❌ Não foi possível conectar ao servidor.\n\n" +
          "Verifique se o backend está rodando:\n" +
          "→ cd rotary-backend\n" +
          "→ Crie o arquivo .env (copie o .env.example)\n" +
          "→ npm install && npm start"
        );
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        // Mostra mensagem do servidor + detalhe técnico se disponível
        const msg = data.message || "E-mail ou senha incorretos.";
        const detalhe = data.detalhe ? `\n\nDetalhe técnico: ${data.detalhe}` : "";
        throw new Error(msg + detalhe);
      }

      localStorage.setItem("rotary_token", data.token);
      localStorage.setItem("rotary_usuario", JSON.stringify(data.usuario));

      if (onLoginSuccess) onLoginSuccess(data.usuario);
    } catch (err) {
      setErro(err.message || "Erro desconhecido.");
    } finally {
      setCarregando(false);
    }
  };

  const handleEsqueciSenha = async (e) => {
    e.preventDefault();
    setErro("");
    setMensagemSucesso("");

    if (!emailRecuperacao) {
      setErro("Informe seu e-mail para recuperação.");
      return;
    }

    setCarregando(true);
    try {
      let response;
      try {
        response = await fetch("http://localhost:3000/api/auth/esqueci-senha", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: emailRecuperacao }),
        });
      } catch {
        setErro("❌ Não foi possível conectar ao servidor. Verifique se o backend está rodando.");
        return;
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erro ao solicitar recuperação.");

      setMensagemSucesso("Se este e-mail estiver cadastrado, você receberá as instruções em breve.");
      setEmailRecuperacao("");
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">🎡</div>
          <h2 className="login-titulo">RotaryAssist</h2>
          <p className="login-subtitulo">
            {tela === "login" ? "Faça login para continuar" : "Recuperação de senha"}
          </p>
        </div>

        {tela === "login" && (
          <form className="login-form" onSubmit={handleLogin} noValidate>
            <div className="login-campo">
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                className="login-input"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                disabled={carregando}
              />
            </div>

            <div className="login-campo">
              <label htmlFor="senha">Senha</label>
              <div className="login-input-senha">
                <input
                  id="senha"
                  type={mostrarSenha ? "text" : "password"}
                  className="login-input"
                  placeholder="••••••••"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  autoComplete="current-password"
                  disabled={carregando}
                />
                <button
                  type="button"
                  className="btn-mostrar-senha"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  tabIndex={-1}
                >
                  {mostrarSenha ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {erro && <div className="login-erro">{erro}</div>}

            <button type="submit" className="btn-login" disabled={carregando}>
              {carregando ? "Entrando..." : "Entrar"}
            </button>

            <button
              type="button"
              className="btn-esqueci"
              onClick={() => { setTela("esqueci"); setErro(""); }}
              disabled={carregando}
            >
              Esqueci minha senha
            </button>

            <div className="login-dica">
              <strong>Credenciais de teste:</strong><br />
              📧 admin@rotary.com &nbsp;|&nbsp; 🔑 rotary123
            </div>
          </form>
        )}

        {tela === "esqueci" && (
          <form className="login-form" onSubmit={handleEsqueciSenha} noValidate>
            <p className="login-instrucao">
              Informe o e-mail cadastrado. Enviaremos as instruções para redefinir sua senha.
            </p>

            <div className="login-campo">
              <label htmlFor="emailRecuperacao">E-mail cadastrado</label>
              <input
                id="emailRecuperacao"
                type="email"
                className="login-input"
                placeholder="seu@email.com"
                value={emailRecuperacao}
                onChange={(e) => setEmailRecuperacao(e.target.value)}
                autoComplete="email"
                disabled={carregando}
              />
            </div>

            {erro && <div className="login-erro">{erro}</div>}
            {mensagemSucesso && <div className="login-sucesso">{mensagemSucesso}</div>}

            <button type="submit" className="btn-login" disabled={carregando}>
              {carregando ? "Enviando..." : "Enviar instruções"}
            </button>

            <button
              type="button"
              className="btn-esqueci"
              onClick={() => { setTela("login"); setErro(""); setMensagemSucesso(""); }}
              disabled={carregando}
            >
              ← Voltar para o login
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Login;
