import { createUserWithEmailAndPassword, signInWithPopup } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { auth, provedorGoogle } from './firebase-cliente.js';

const form = document.querySelector('#form-cadastro');
const botaoGoogle = document.querySelector('#google');
const mensagem = document.querySelector('#mensagem');

const mensagens = {
    'auth/email-already-in-use': 'Este e-mail já está cadastrado',
    'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres',
    'auth/invalid-email': 'E-mail inválido',
};

form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const email = form.email.value.trim();
    const senha = form.senha.value;

    try {
        await createUserWithEmailAndPassword(auth, email, senha);
        window.location.href = 'index.html';
    } catch (erro) {
        console.error(erro.code);
        mensagem.textContent = mensagens[erro.code] || 'Não foi possível criar a conta';
    }
});

botaoGoogle.addEventListener('click', async () => {
    try {
        await signInWithPopup(auth, provedorGoogle);
        window.location.href = 'index.html';
    } catch (erro) {
        if (erro.code === 'auth/popup-closed-by-user') return;
        console.error(erro.code);
        mensagem.textContent = 'Não foi possível cadastrar com Google';
    }
});