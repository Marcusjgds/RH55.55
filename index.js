/* ============================================================
   BOT DISCORD — SCP SITE 11 — Notifications de candidature
   ============================================================
   Ce bot se connecte à la même base Firestore que le site web
   et envoie un DM Discord au candidat à chaque étape :
   - candidature reçue
   - prise en charge
   - acceptée
   - refusée
============================================================ */

require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const admin = require('firebase-admin');

/* ── CONFIG FIREBASE ── */
// La clé de compte de service est fournie en variable d'environnement
// (colle le JSON complet dans FIREBASE_SERVICE_ACCOUNT sur Railway),
// ou via un fichier local serviceAccountKey.json en développement.
let serviceAccount;
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
} else {
  serviceAccount = require('./serviceAccountKey.json');
}

admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

/* ── CONFIG DISCORD ── */
const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const botStartTime = Date.now();

client.once('ready', () => {
  console.log(`[Bot] ✅ Connecté en tant que ${client.user.tag}`);
  setupCandidatureListener();
});

function setupCandidatureListener() {
  db.collection('candidatures').onSnapshot(
    snapshot => {
      snapshot.docChanges().forEach(async change => {
        const cand = { id: change.doc.id, ...change.doc.data() };
        if (!cand.discordId) return; // pas de compte Discord vérifié, impossible de DM

        const createdMs = cand.createdAt?.toMillis ? cand.createdAt.toMillis() : 0;

        if (change.type === 'added' && createdMs > botStartTime) {
          await sendDM(cand.discordId,
            `👋 Salut ${cand.prenom} !\n\nTa candidature pour le poste **${cand.posteNom}** sur SCP SITE 11 a bien été reçue. Elle va être examinée par notre équipe RH.\n\nOn revient vers toi dès que possible !`);
        }

        if (change.type === 'modified') {
          if (cand.statut === 'en_charge') {
            await sendDM(cand.discordId,
              `📋 Ta candidature pour **${cand.posteNom}** est maintenant prise en charge par notre équipe RH. On te tient au courant !`);
          }
          if (cand.statut === 'accepte') {
            await sendDM(cand.discordId,
              `✅ Bonne nouvelle ! Ta candidature pour **${cand.posteNom}** sur SCP SITE 11 a été **acceptée**. Bienvenue dans l'équipe ! 🎉`);
          }
          if (cand.statut === 'refuse') {
            await sendDM(cand.discordId,
              `❌ Ta candidature pour **${cand.posteNom}** n'a malheureusement pas été retenue cette fois-ci. Tu peux retenter ta chance dans 24h. Merci de ton intérêt pour SCP SITE 11 !`);
          }
          if (cand.statut === 'vire') {
            await sendDM(cand.discordId,
              `⛔ Tu as été retiré(e) du poste **${cand.posteNom}** sur SCP SITE 11.\n\nTu peux repostuler à ce poste dès maintenant si tu le souhaites.`);
          }
        }
      });
    },
    err => console.error('[Firestore listener] ❌', err)
  );
  console.log('[Bot] 👂 Écoute des candidatures active.');
}

async function sendDM(discordId, message) {
  try {
    const user = await client.users.fetch(discordId);
    await user.send(message);
    console.log(`[DM] ✅ Envoyé à ${discordId}`);
  } catch (err) {
    // Échoue généralement si l'utilisateur a fermé ses DM aux membres du serveur
    console.error(`[DM] ❌ Échec envoi à ${discordId} :`, err.message);
  }
}

client.login(process.env.DISCORD_TOKEN);
