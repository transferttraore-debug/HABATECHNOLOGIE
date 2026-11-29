const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

initializeApp();

exports.adminCreateHabatechAccount = onCall({ region: "europe-west1", enforceAppCheck: false }, async (request) => {
  if (!request.auth || request.auth.token.admin !== true) {
    throw new HttpsError("permission-denied", "Réservé à un administrateur HABATECH.");
  }
  const input = request.data || {};
  const name = String(input.name || "").trim();
  const email = String(input.email || "").trim().toLowerCase();
  const phone = String(input.phone || "").trim();
  const role = String(input.role || "");
  const clientName = String(input.clientName || "").trim();
  const temporaryPassword = String(input.temporaryPassword || "");
  if (!name || !email || !/^\S+@\S+\.\S+$/.test(email)) throw new HttpsError("invalid-argument", "Nom et adresse e-mail valides obligatoires.");
  if (!["client", "technician"].includes(role)) throw new HttpsError("invalid-argument", "Rôle non autorisé.");
  if (temporaryPassword.length < 8) throw new HttpsError("invalid-argument", "Le mot de passe initial doit contenir au moins 8 caractères.");
  let userRecord;
  try {
    userRecord = await getAuth().createUser({ email, password: temporaryPassword, displayName: name, emailVerified: false, disabled: false });
    await getAuth().setCustomUserClaims(userRecord.uid, { role });
    await getFirestore().collection("users").doc(userRecord.uid).set({
      uid: userRecord.uid, name, email, phone, role, clientName,
      status: "Actif", mustChangePassword: true,
      createdBy: request.auth.uid, createdAt: FieldValue.serverTimestamp()
    });
    await getFirestore().collection("events").add({
      source: "Administration", level: "info", message: `Création du compte ${role}: ${email}`,
      actorUid: request.auth.uid, targetUid: userRecord.uid, createdAt: FieldValue.serverTimestamp()
    });
    return { uid: userRecord.uid, email, role };
  } catch (error) {
    if (userRecord && userRecord.uid) {
      try { await getAuth().deleteUser(userRecord.uid); } catch (_) {}
    }
    if (error instanceof HttpsError) throw error;
    if (error.code === "auth/email-already-exists") throw new HttpsError("already-exists", "Cette adresse e-mail possède déjà un compte.");
    throw new HttpsError("internal", "Impossible de créer le compte. Vérifiez les journaux Firebase.");
  }
});
