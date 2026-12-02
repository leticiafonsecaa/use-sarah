const produtoService = require('../services/produtoService');
const { responderErro } = require('../utils/respostas');

function listar(req, res) {
  try {
    res.json(produtoService.listarTodos());
  } catch (erro) {
    responderErro(res, erro);
  }
}

function criar(req, res) {
  try {
    // Pegamos só os campos permitidos: qualquer outro campo enviado é ignorado
    const { nome, descricao, preco, categoria } = req.body ?? {};
    const id = produtoService.cadastrar({ nome, descricao, preco, categoria });
    res.status(201).json({ id });
  } catch (erro) {
    responderErro(res, erro);
  }
}

function editar(req, res) {
  try {
    const { nome, descricao, preco, categoria } = req.body ?? {};
    produtoService.editar(req.params.id, { nome, descricao, preco, categoria });
    res.json({ ok: true });
  } catch (erro) {
    responderErro(res, erro);
  }
}

function alterarVisibilidade(req, res) {
  try {
    produtoService.alterarVisibilidade(req.params.id, req.body?.visivel);
    res.json({ ok: true });
  } catch (erro) {
    responderErro(res, erro);
  }
}

function excluir(req, res) {
  try {
    produtoService.excluir(req.params.id);
    res.json({ ok: true });
  } catch (erro) {
    responderErro(res, erro);
  }
}

module.exports = { listar, criar, editar, alterarVisibilidade, excluir };