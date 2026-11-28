// Exécuter localement avec un compte de service Firebase Admin SDK.
// Ne jamais publier le fichier JSON de clé de service.
// Usage: GOOGLE_APPLICATION_CREDENTIALS="./service-account.json" node scripts/set-admin-claim.js admin@habatech.example
const { initializeApp, applicationDefault } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
(async () => {
  const email = process.argv[2];
  if (!email) throw new Error("Usage: node scripts/set-admin-claim.js admin@email.com");
  initializeApp({ credential: applicationDefault() });
  const user = await getAuth().getUserByEmail(email);
  await getAuth().setCustomUserClaims(user.uid, { ...(user.customClaims || {}), admin: true });
  console.log(`Rôle administrateur accordé à ${email} (${user.uid}). Déconnectez/reconnectez le compte pour actualiser le jeton.`);
})().catch(error => { console.error(error); process.exit(1); });
