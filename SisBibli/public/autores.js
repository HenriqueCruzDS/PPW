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

function preencherFormulario(autor) {
    formulario.codigo.value = autor.id;
    formulario.nome.value = autor.nome;
    formulario.nacionalidade.value = autor.nacionalidade || '';
}

async function carregar() {
    const autores = await chamarApi('/autores');
    lista.innerHTML = '';

    for (const autor of autores) {
        const linha = document.createElement('tr');
        linha.innerHTML = `
            <td class="nome"></td>
            <td class="nacionalidade"></td>
            <td>
                <button type="button" data-acao="editar" data-id="${autor.id}">Editar</button>
                <button type="button" data-acao="excluir" data-id="${autor.id}">Excluir</button>
            </td>`;
        linha.querySelector('.nome').textContent = autor.nome;
        linha.querySelector('.nacionalidade').textContent = autor.nacionalidade || '';
        lista.appendChild(linha);
    }
}

formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const codigo = formulario.codigo.value;
    const corpo = {
        nome: formulario.nome.value,
        nacionalidade: formulario.nacionalidade.value,
    };

    try {
        if (codigo) {
            await chamarApi(`/autores/${codigo}`, { metodo: 'PUT', corpo });
        } else {
            await chamarApi('/autores', { metodo: 'POST', corpo });
        }
        limparFormulario();
        mensagem.textContent = 'Autor salvo';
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
            preencherFormulario(await chamarApi(`/autores/${id}`));
        } else if (botao.dataset.acao === 'excluir' && confirm('Excluir este autor?')) {
            try {
                await chamarApi(`/autores/${id}`, { metodo: 'DELETE' });
            } catch (erro) {
                alert(erro.message);
                return;
            }
            mensagem.textContent = 'Autor excluído';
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