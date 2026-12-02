const authService = require('../services/authService');
const { responderErro } = require('../utils/respostas');

async function login(req, res) {
  try {
    const usuario = await authService.autenticar(req.body?.email, req.body?.senha);

    // Cria uma sessão nova ao entrar (protege contra "fixação de sessão")
    req.session.regenerate((erroSessao) => {
      if (erroSessao) return responderErro(res, erroSessao);
      req.session.usuarioId = usuario.id;
      return res.json({ ok: true });
    });
  } catch (erro) {
    responderErro(res, erro);
  }
}

function logout(req, res) {
  req.session.destroy(() => {
    res.clearCookie('sarah.sid');
    res.json({ ok: true });
  });
}

function sessao(req, res) {
  res.json({ logado: Boolean(req.session && req.session.usuarioId) });
}

module.exports = { login, logout, sessao };