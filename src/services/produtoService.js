const produtoModel = require('../models/produtoModel');
const { ErroDeValidacao, ErroNaoEncontrado } = require('../utils/erros');

const CATEGORIAS = ['signature', 'essence'];
const LIMITE_VITRINE = 8;
const PRECO_MAXIMO = 100000; // em reais

// Aceita 89.9, "89.90" ou "89,90" e devolve 8990 (centavos)
function converterPrecoParaCentavos(valor) {
  const numero =
    typeof valor === 'string' ? Number(valor.trim().replace(',', '.')) : valor;

  if (!Number.isFinite(numero) || numero <= 0) {
    throw new ErroDeValidacao('O preço deve ser maior que zero.');
  }
  if (numero > PRECO_MAXIMO) {
    throw new ErroDeValidacao('O preço informado é alto demais. Confira o valor.');
  }
  return Math.round(numero * 100);
}

// Regras que valem tanto para cadastrar quanto para editar
function validarDados(dados) {
  const nome = String(dados.nome ?? '').trim();
  if (nome.length < 2 || nome.length > 100) {
    throw new ErroDeValidacao('O nome deve ter entre 2 e 100 caracteres.');
  }

  const descricao = String(dados.descricao ?? '').trim();
  if (descricao.length > 500) {
    throw new ErroDeValidacao('A descrição pode ter no máximo 500 caracteres.');
  }

  if (!CATEGORIAS.includes(dados.categoria)) {
    throw new ErroDeValidacao('Escolha uma categoria válida: signature ou essence.');
  }

  const precoCentavos = converterPrecoParaCentavos(dados.preco);

  return { nome, descricao, categoria: dados.categoria, precoCentavos };
}

// Confere se o id é um número válido e se o produto existe
function garantirProdutoExistente(id) {
  const idNumero = Number(id);
  if (!Number.isInteger(idNumero) || idNumero <= 0) {
    throw new ErroDeValidacao('Produto inválido.');
  }
  if (!produtoModel.buscarPorId(idNumero)) {
    throw new ErroNaoEncontrado('Produto não encontrado.');
  }
  return idNumero;
}

function cadastrar(dados) {
  const validados = validarDados(dados);

  return produtoModel.criar({
    ...validados,
    imagem: dados.imagem ?? null,
    visivel: dados.visivel === false ? 0 : 1,
  });
}

function editar(id, dados) {
  const idNumero = garantirProdutoExistente(id);
  const validados = validarDados(dados);
  produtoModel.atualizar(idNumero, validados);
}

function alterarVisibilidade(id, visivel) {
  const idNumero = garantirProdutoExistente(id);
  if (typeof visivel !== 'boolean') {
    throw new ErroDeValidacao('Valor de visibilidade inválido.');
  }
  produtoModel.atualizarVisibilidade(idNumero, visivel ? 1 : 0);
}

function excluir(id) {
  const idNumero = garantirProdutoExistente(id);
  produtoModel.excluir(idNumero);
}

// Produtos que aparecem na página inicial
function listarVitrine() {
  return produtoModel.listarVisiveis(LIMITE_VITRINE);
}

// Todos os produtos para o painel (inclui ocultos)
function listarTodos() {
  return produtoModel
    .listarTodos()
    .map((produto) => ({ ...produto, visivel: Boolean(produto.visivel) }));
}

module.exports = {
  cadastrar,
  editar,
  alterarVisibilidade,
  excluir,
  listarVitrine,
  listarTodos,
};