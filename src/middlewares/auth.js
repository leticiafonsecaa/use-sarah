// Para rotas da API: sem login, responde 401
function exigirLogin(req, res, next) {
  if (req.session && req.session.usuarioId) {
    return next();
  }
  return res.status(401).json({ erro: 'Faça login para continuar.' });
}

// Para páginas: sem login, manda para a tela de entrada
function exigirLoginPagina(req, res, next) {
  if (req.session && req.session.usuarioId) {
    return next();
  }
  return res.redirect('/admin/login');
}

module.exports = { exigirLogin, exigirLoginPagina };