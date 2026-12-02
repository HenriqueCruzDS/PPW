import { auth } from './firebase-cliente.js';

export async function chamarApi(caminho, { metodo = 'GET', corpo } = {}) {
    const usuario = auth.currentUser;
    if (!usuario) {
        window.location.href = 'login.html';
        throw new Error('Sessão expirada, faça login novamente');
    }

    const token = await usuario.getIdToken();
    const resposta = await fetch(`/api${caminho}`, {
        method: metodo,
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: corpo ? JSON.stringify(corpo) : undefined,
    });

    if (resposta.status === 204) return null;

    const dados = await resposta.json();
    if (!resposta.ok) throw new Error(dados.erro || 'Erro na requisição');
    return dados;
}