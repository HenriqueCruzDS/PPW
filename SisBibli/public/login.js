import { signInWithEmailAndPassword, signInWithPopup } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { auth, provedorGoogle } from './firebase-cliente.js';

const form = document.querySelector('#form-login');
const botaoGoogle = document.querySelector('#google');
const mensagem = document.querySelector('#mensagem');

form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const email = form.email.value.trim();
    const senha = form.senha.value;

    try {
        await signInWithEmailAndPassword(auth, email, senha);
        window.location.href = 'index.html';
    } catch (erro) {
        console.error(erro.code);
        mensagem.textContent = 'E-mail ou senha inválidos';
    }
});

botaoGoogle.addEventListener('click', async () => {
    try {
        await signInWithPopup(auth, provedorGoogle);
        window.location.href = 'index.html';
    } catch (erro) {
        if (erro.code === 'auth/popup-closed-by-user') return;
        console.error(erro.code);
        mensagem.textContent = 'Não foi possível entrar com Google';
    }
});