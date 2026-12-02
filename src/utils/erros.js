// Dado enviado não respeita uma regra de negócio
class ErroDeValidacao extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'ErroDeValidacao';
  }
}

// Algo procurado não existe (ex.: produto com id inexistente)
class ErroNaoEncontrado extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'ErroNaoEncontrado';
  }
}

// Login incorreto
class ErroDeAutenticacao extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'ErroDeAutenticacao';
  }
}

module.exports = { ErroDeValidacao, ErroNaoEncontrado, ErroDeAutenticacao };