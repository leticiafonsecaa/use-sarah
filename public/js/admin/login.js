const formulario = document.getElementById('form-login');
const mensagem = document.getElementById('mensagem');

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mensagem.textContent = '';
  mensagem.classList.remove('admin-mensagem--erro');

  const botao = formulario.querySelector('button');
  botao.disabled = true;

  try {
    const resposta = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: document.getElementById('email').value,
        senha: document.getElementById('senha').value,
      }),
    });

    const dados = await resposta.json();
    if (!resposta.ok) {
      throw new Error(dados.erro || 'Não foi possível entrar.');
    }

    window.location.href = '/admin';
  } catch (erro) {
    mensagem.textContent =
      erro instanceof TypeError ? 'Sem conexão com o servidor.' : erro.message;
    mensagem.classList.add('admin-mensagem--erro');
    botao.disabled = false;
  }
});