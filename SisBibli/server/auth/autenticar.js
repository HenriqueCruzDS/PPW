const { auth } = require('../config/firebase');

async function autenticar(req, res, next) {
    const header = req.headers.authorization || '';
    const [tipo, token] = header.split(' ');

    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ erro: 'Token não informado'});
    }

    let decodificado;
    try {
        decodificado = await auth.verifyIdToken(token);
    } catch (erro) {
        return res.status(401).json({ erro: 'Token inválido ou expirado' });
    }

    req.usuario = { uid: decodificado.uid, email: decodificado.email };

    next();
}

module.exports = autenticar;