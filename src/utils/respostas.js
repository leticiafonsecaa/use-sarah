const {
  ErroDeValidacao,
  ErroNaoEncontrado,
  ErroDeAutenticacao,
} = require('./erros');

// Transforma cada tipo de erro na resposta HTTP certa
function responderErro(res, erro) {
  if (erro instanceof ErroDeValidacao) {
    return res.status(400).json({ erro: erro.message });
  }
  if (erro instanceof ErroNaoEncontrado) {
    return res.status(404).json({ erro: erro.message });
  }
  if (erro instanceof ErroDeAutenticacao) {
    return res.status(401).json({ erro: erro.message });
  }

  // Erro inesperado: o detalhe fica só no terminal
  console.error('Erro inesperado:', erro);
  return res.status(500).json({ erro: 'Ocorreu um erro inesperado. Tente novamente.' });
}

module.exports = { responderErro };