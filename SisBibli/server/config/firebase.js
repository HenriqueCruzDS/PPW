const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');
const serviceAccount = require('../../../serviceAccountKey.json');

const adminApp = initializeApp({
    credential: cert(serviceAccount),
});

const auth = getAuth(adminApp);
const db = getFirestore(adminApp);

module.exports = { auth, db } ;