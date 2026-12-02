import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { auth } from './firebase-cliente.js';
import { chamarApi } from './api.js';

const formulario = document.querySelector('#formulario');
const cancelar = document.querySelector('#cancelar');
const lista = document.querySelector('#lista');
const mensagem = document.querySelector('#mensagem');

function mostrarErro(erro) {
    mensagem.textContent = erro.message;
}

function formatarData(iso) {
    return iso ? new Date(iso).toLocaleDateString('pt-BR') : '-';
}

function limparFormulario() {
    formulario.reset();
    formulario.codigo.value = '';
    formulario.livroId.disabled = false;
}

function preencherFormulario(emprestimo) {
    formulario.codigo.value = emprestimo.id;
    formulario.nomeLeitor.value = emprestimo.nomeLeitor;
    formulario.livroId.value = emprestimo.livro ? emprestimo.livro.id : '';
    formulario.livroId.disabled = true;
}

function preencherOpcoesLivros(livros) {
    formulario.livroId.innerHTML = '<option value="">Selecione um livro</option>';
    for (const livro of livros) {
        const opcao = document.createElement('option');
        opcao.value = livro.id;
        opcao.textContent = livro.disponivel ? livro.titulo : `${livro.titulo} (emprestado)`;
        opcao.disabled = !livro.disponivel;
        formulario.livroId.appendChild(opcao);
    }
}

async function carregar() {
    const [emprestimos, livros] = await Promise.all([
        chamarApi('/emprestimos'),
        chamarApi('/livros'),
    ]);

    preencherOpcoesLivros(livros);
    lista.innerHTML = '';

    for (const emprestimo of emprestimos) {
        const linha = document.createElement('tr');
        linha.innerHTML = `
            <td class="leitor"></td>
            <td class="livro"></td>
            <td class="autor"></td>
            <td class="emprestimo"></td>
            <td class="devolucao"></td>
            <td>
                <button type="button" data-acao="editar" data-id="${emprestimo.id}">Editar</button>
                ${emprestimo.dataDevolucao ? '' : `<button type="button" data-acao="devolver" data-id="${emprestimo.id}">Devolver</button>`}
                <button type="button" data-acao="excluir" data-id="${emprestimo.id}">Excluir</button>
            </td>`;
        linha.querySelector('.leitor').textContent = emprestimo.nomeLeitor;
        linha.querySelector('.livro').textContent = emprestimo.livro ? emprestimo.livro.titulo : 'Livro removido';
        linha.querySelector('.autor').textContent = emprestimo.autor ? emprestimo.autor.nome : '-';
        linha.querySelector('.emprestimo').textContent = formatarData(emprestimo.dataEmprestimo);
        linha.querySelector('.devolucao').textContent = formatarData(emprestimo.dataDevolucao);
        lista.appendChild(linha);
    }
}

formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const codigo = formulario.codigo.value;
    const nomeLeitor = formulario.nomeLeitor.value;

    try {
        if (codigo) {
            await chamarApi(`/emprestimos/${codigo}`, { metodo: 'PUT', corpo: { nomeLeitor } });
        } else {
            await chamarApi('/emprestimos', {
                metodo: 'POST',
                corpo: { nomeLeitor, livroId: formulario.livroId.value },
            });
        }
        limparFormulario();
        mensagem.textContent = 'Empréstimo salvo';
        await carregar();
    } catch (erro) {
        mostrarErro(erro);
    }
});

cancelar.addEventListener('click', () => {
    limparFormulario();
    mensagem.textContent = '';
});

lista.addEventListener('click', async (evento) => {
    const botao = evento.target.closest('button');
    if (!botao) return;

    const id = botao.dataset.id;
    try {
        if (botao.dataset.acao === 'editar') {
            preencherFormulario(await chamarApi(`/emprestimos/${id}`));
        } else if (botao.dataset.acao === 'devolver') {
            const resposta = await chamarApi(`/emprestimos/${id}/devolucao`, { metodo: 'POST' });
            mensagem.textContent = resposta.mensagem;
            await carregar();
        } else if (botao.dataset.acao === 'excluir' && confirm('Excluir este empréstimo?')) {
            await chamarApi(`/emprestimos/${id}`, { metodo: 'DELETE' });
            mensagem.textContent = 'Empréstimo excluído';
            await carregar();
        }
    } catch (erro) {
        mostrarErro(erro);
    }
});

onAuthStateChanged(auth, (usuario) => {
    if (!usuario) {
        window.location.href = 'login.html';
        return;
    }
    carregar().catch(mostrarErro);
});