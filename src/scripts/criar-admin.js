// Cria (ou redefine) o acesso da administradora.
// Rode com: npm run criar-admin
const readline = require('readline/promises');
const { stdin: input, stdout: output } = require('process');
const authService = require('../services/authService');
const { ErroDeValidacao } = require('../utils/erros');

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    const email = await rl.question('E-mail da administradora: ');
    const senha = await rl.question('Senha (de 8 a 72 caracteres): ');
    await authService.definirAdmin(email, senha);
    console.log('Pronto! Acesso da administradora salvo com sucesso.');
  } catch (erro) {
    if (erro instanceof ErroDeValidacao) {
      console.log('Não foi possível salvar:', erro.message);
    } else {
      throw erro;
    }
  } finally {
    rl.close();
  }
}

main();