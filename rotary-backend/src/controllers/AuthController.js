import AuthModel from "../models/AuthModel.js";
import crypto from "crypto";

function gerarToken() {
  return crypto.randomBytes(32).toString("hex");
}

class AuthController {
  /** POST /api/auth/login */
  static async login(req, res) {
    try {
      const { email, senha } = req.body;

      if (!email || !senha) {
        return res.status(400).json({ message: "E-mail e senha são obrigatórios." });
      }

      const usuario = await AuthModel.autenticar(email, senha);

      if (!usuario) {
        return res.status(401).json({ message: "E-mail ou senha incorretos." });
      }

      const token = gerarToken();

      return res.status(200).json({
        message: "Login realizado com sucesso.",
        token,
        usuario: {
          id: usuario.id,
          nome: usuario.nome,
          email: usuario.email,
          cargo: usuario.cargo,
        },
      });
    } catch (error) {
      // Mostra o erro real para facilitar o diagnóstico
      console.error("[AUTH] Erro no login:", error.message);

      let mensagem = "Erro interno no servidor.";

      if (error.code === "ER_NO_SUCH_TABLE") {
        mensagem = "Tabela 'usuarios' não encontrada. Execute o database.sql no MySQL primeiro.";
      } else if (error.code === "ER_BAD_DB_ERROR" || error.code === "ECONNREFUSED") {
        mensagem = "Banco de dados não encontrado. Verifique o arquivo .env (DB_NAME, DB_HOST, DB_USER, DB_PASSWORD).";
      } else if (error.code === "ER_ACCESS_DENIED_ERROR") {
        mensagem = "Acesso negado ao banco de dados. Verifique DB_USER e DB_PASSWORD no arquivo .env.";
      } else if (error.code === "ENOTFOUND" || error.code === "ECONNREFUSED") {
        mensagem = "Não foi possível conectar ao MySQL. Verifique se ele está rodando e se DB_HOST está correto.";
      }

      return res.status(500).json({ message: mensagem, detalhe: error.message });
    }
  }

  /** POST /api/auth/esqueci-senha */
  static async esqueciSenha(req, res) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ message: "E-mail é obrigatório." });
      }

      const existe = await AuthModel.emailExiste(email);

      if (existe) {
        console.log(`[AUTH] Recuperação de senha solicitada para: ${email}`);
      }

      return res.status(200).json({
        message: "Se este e-mail estiver cadastrado, você receberá as instruções em breve.",
      });
    } catch (error) {
      console.error("[AUTH] Erro em esqueci-senha:", error.message);
      return res.status(500).json({ message: "Erro interno no servidor.", detalhe: error.message });
    }
  }
}

export default AuthController;
