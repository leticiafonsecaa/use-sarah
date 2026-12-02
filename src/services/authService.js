const bcrypt = require('bcryptjs');
const usuarioModel = require('../models/usuarioModel');
const { ErroDeValidacao, ErroDeAutenticacao } = require('../utils/erros');

const CUSTO_HASH = 12; // quanto mais alto, mais difícil para um invasor testar senhas
const SENHA_MINIMA = 8;
const SENHA_MAXIMA = 72; // limite do bcrypt

// Hash "de mentira" usado quando o e-mail não existe, para o tempo de
// resposta ser parecido nos dois casos (evita descobrir e-mails válidos)
const HASH_FALSO = bcrypt.hashSync('senha-falsa-para-igualar-o-tempo', CUSTO_HASH);

function normalizarEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

// Cria ou atualiza o acesso da administradora
async function definirAdmin(email, senha) {
  const emailLimpo = normalizarEmail(email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
    throw new ErroDeValidacao('Informe um e-mail válido.');
  }
  if (typeof senha !== 'string' || senha.length < SENHA_MINIMA || senha.length > SENHA_MAXIMA) {
    throw new ErroDeValidacao(
      `A senha deve ter entre ${SENHA_MINIMA} e ${SENHA_MAXIMA} caracteres.`
    );
  }

  const hash = await bcrypt.hash(senha, CUSTO_HASH);
  return usuarioModel.salvarAdmin(emailLimpo, hash);
}

// Confere e-mail e senha. Se estiver tudo certo, devolve os dados da usuária
async function autenticar(email, senha) {
  const usuario = usuarioModel.buscarPorEmail(normalizarEmail(email));
  const hash = usuario ? usuario.senhaHash : HASH_FALSO;
  const senhaCorreta = await bcrypt.compare(String(senha ?? ''), hash);

  if (!usuario || !senhaCorreta) {
    throw new ErroDeAutenticacao('E-mail ou senha incorretos.');
  }
  return { id: usuario.id, email: usuario.email };
}

module.exports = { definirAdmin, autenticar };