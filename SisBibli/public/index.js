import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { auth } from './firebase-cliente.js';

const info = document.querySelector('#usuario');
const botaoSair = document.querySelector('#sair');

onAuthStateChanged(auth, (usuario) => {
    if (!usuario) {
        window.location.href = 'login.html';
        return;
    }
    info.textContent = `Logado como ${usuario.email}`;
});

botaoSair.addEventListener('click', async () => {
    await signOut(auth);
    window.location.href = 'login.html';
});