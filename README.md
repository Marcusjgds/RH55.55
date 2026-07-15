# SCP SITE 11 — Bot de notifications de candidature

Ce bot Discord envoie automatiquement un message privé (DM) au candidat à chaque
étape de sa candidature sur le portail de recrutement SCP SITE 11 : réception,
prise en charge, acceptation, refus.

## 1. Créer le bot Discord

1. Va sur https://discord.com/developers/applications
2. Ouvre l'application que tu as déjà créée pour la connexion Discord du site
   (ou crée-en une nouvelle si tu préfères un bot séparé).
3. Menu de gauche → **Bot** → si aucun bot n'existe encore, clique **Add Bot**.
4. Clique **Reset Token** → copie le token qui s'affiche (tu ne le reverras
   qu'une seule fois). C'est ta valeur `DISCORD_TOKEN`.
5. Toujours dans l'onglet Bot, laisse les "Privileged Gateway Intents"
   désactivés (le bot n'en a pas besoin ici).

## 2. Inviter le bot sur ton serveur Discord

1. Menu de gauche → **OAuth2** → **URL Generator**.
2. Coche la case **bot** dans "Scopes".
3. Dans "Bot Permissions", tu peux ne rien cocher (le bot n'a besoin
   d'aucune permission particulière, il envoie juste des DM).
4. Copie l'URL générée en bas, colle-la dans ton navigateur, choisis ton
   serveur SCP SITE 11 et autorise.

⚠️ Important : le bot doit être présent sur le **même serveur Discord** que
tes candidats pour pouvoir leur envoyer un DM.

## 3. Récupérer la clé Firebase

1. Va sur https://console.firebase.google.com → projet **site-11-58f78**
2. ⚙️ (roue crantée) → **Paramètres du projet** → onglet **Comptes de service**
3. Clique **Générer une nouvelle clé privée** → un fichier `.json` se télécharge
4. Ouvre ce fichier avec le Bloc-notes, copie tout son contenu

## 4. Déployer sur Railway

1. Crée un nouveau repo GitHub (par exemple `site11-bot`) et mets-y tous les
   fichiers de ce dossier (package.json, index.js, .gitignore).
   **Ne mets JAMAIS le fichier serviceAccountKey.json sur GitHub.**
2. Sur Railway : **New Project** → **Deploy from GitHub repo** → sélectionne
   ce nouveau repo.
3. Une fois le service créé, va dans l'onglet **Variables** et ajoute :
   - `DISCORD_TOKEN` = le token copié à l'étape 1
   - `FIREBASE_SERVICE_ACCOUNT` = colle tout le contenu du fichier JSON de
     l'étape 3 (Railway accepte les valeurs multi-lignes/JSON directement)
4. Railway va installer les dépendances (`npm install`) et lancer le bot
   (`npm start`) automatiquement.
5. Dans les logs Railway, tu dois voir :
   ```
   [Bot] ✅ Connecté en tant que TonBot#1234
   [Bot] 👂 Écoute des candidatures active.
   ```

## 5. Tester

Va sur le site, envoie une candidature test (avec ton propre compte Discord
connecté). Tu dois recevoir un DM du bot dans les secondes qui suivent.

## Limite à connaître

Si un candidat a désactivé les "messages privés des membres du serveur"
dans ses paramètres de confidentialité Discord, l'envoi échouera
silencieusement (juste une ligne dans les logs Railway). C'est une
restriction Discord, impossible à contourner.
