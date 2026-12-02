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

function limparFormulario() {
    formulario.reset();
    formulario.codigo.value = '';
}

function preencherFormulario(livro) {
    formulario.codigo.value = livro.id;
    formulario.titulo.value = livro.titulo;
    formulario.anoPublicacao.value = livro.anoPublicacao;
    formulario.autorId.value = livro.autorId;
}

function preencherOpcoesAutores(autores) {
    formulario.autorId.innerHTML = '<option value="">Selecione um autor</option>';
    for (const autor of autores) {
        const opcao = document.createElement('option');
        opcao.value = autor.id;
        opcao.textContent = autor.nome;
        formulario.autorId.appendChild(opcao);
    }
}

async function carregar() {
    const [livros, autores] = await Promise.all([
        chamarApi('/livros'),
        chamarApi('/autores'),
    ]);

    const nomesAutores = Object.fromEntries(autores.map((autor) => [autor.id, autor.nome]));
    preencherOpcoesAutores(autores);
    lista.innerHTML = '';

    for (const livro of livros) {
        const linha = document.createElement('tr');
        linha.innerHTML = `
            <td class="titulo"></td>
            <td class="ano"></td>
            <td class="autor"></td>
            <td class="disponivel"></td>
            <td>
                <button type="button" data-acao="editar" data-id="${livro.id}">Editar</button>
                <button type="button" data-acao="excluir" data-id="${livro.id}">Excluir</button>
            </td>`;
        linha.querySelector('.titulo').textContent = livro.titulo;
        linha.querySelector('.ano').textContent = livro.anoPublicacao;
        linha.querySelector('.autor').textContent = nomesAutores[livro.autorId] || 'Autor não encontrado';
        linha.querySelector('.disponivel').textContent = livro.disponivel ? 'Sim' : 'Não (emprestado)';
        lista.appendChild(linha);
    }
}

formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const codigo = formulario.codigo.value;
    const corpo = {
        titulo: formulario.titulo.value,
        anoPublicacao: Number(formulario.anoPublicacao.value),
        autorId: formulario.autorId.value,
    };

    try {
        if (codigo) {
            await chamarApi(`/livros/${codigo}`, { metodo: 'PUT', corpo });
        } else {
            await chamarApi('/livros', { metodo: 'POST', corpo });
        }
        limparFormulario();
        mensagem.textContent = 'Livro salvo';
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
            preencherFormulario(await chamarApi(`/livros/${id}`));
        } else if (botao.dataset.acao === 'excluir' && confirm('Excluir este livro?')) {
            try {
                await chamarApi(`/livros/${id}`, { metodo: 'DELETE' });
            } catch (erro) {
                alert(erro.message);
                return;
            }
            mensagem.textContent = 'Livro excluído';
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