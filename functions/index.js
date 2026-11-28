const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

initializeApp();

exports.adminCreateHabatechAccount = onCall(
  { region: "europe-west1", enforceAppCheck: false },
  async (request) => {
    if (!request.auth || request.auth.token.admin !== true) {
      throw new HttpsError("permission-denied", "Réservé à un administrateur HABATECH.");
    }

    const input = request.data || {};
    const name = String(input.name || "").trim().slice(0, 120);
    const email = String(input.email || "").trim().toLowerCase();
    const phone = String(input.phone || "").trim().slice(0, 40);
    const role = String(input.role || "");
    const clientName = String(input.clientName || "").trim().slice(0, 120);
    const temporaryPassword = String(input.temporaryPassword || "");

    if (!name || !/^\S+@\S+\.\S+$/.test(email) || email.length > 254) {
      throw new HttpsError("invalid-argument", "Nom et adresse e-mail valides obligatoires.");
    }
    if (!["client", "technician"].includes(role)) {
      throw new HttpsError("invalid-argument", "Rôle non autorisé.");
    }
    if (temporaryPassword.length < 8 || temporaryPassword.length > 128) {
      throw new HttpsError("invalid-argument", "Le mot de passe initial doit contenir entre 8 et 128 caractères.");
    }

    const auth = getAuth();
    const db = getFirestore();
    let userRecord = null;
    try {
      userRecord = await auth.createUser({
        email, password: temporaryPassword, displayName: name,
        emailVerified: false, disabled: false
      });
      await auth.setCustomUserClaims(userRecord.uid, { role });
      await db.collection("users").doc(userRecord.uid).set({
        uid: userRecord.uid, name, email, phone, role, clientName,
        status: "Actif", mustChangePassword: true,
        createdBy: request.auth.uid, createdAt: FieldValue.serverTimestamp()
      });
      await db.collection("events").add({
        source: "Administration", level: "info",
        message: `Création du compte ${role}: ${email}`,
        actorUid: request.auth.uid, targetUid: userRecord.uid,
        createdAt: FieldValue.serverTimestamp()
      });
      return { uid: userRecord.uid, email, role };
    } catch (error) {
      if (userRecord?.uid) {
        await Promise.allSettled([
          db.collection("users").doc(userRecord.uid).delete(),
          auth.deleteUser(userRecord.uid)
        ]);
      }
      if (error instanceof HttpsError) throw error;
      if (error.code === "auth/email-already-exists") {
        throw new HttpsError("already-exists", "Cette adresse e-mail possède déjà un compte.");
      }
      console.error("adminCreateHabatechAccount failed:", error);
      throw new HttpsError("internal", "Impossible de créer le compte. Vérifiez les journaux Firebase.");
    }
  }
);


exports.completeHabatechPasswordChange = onCall(
  { region: "europe-west1", enforceAppCheck: false },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Connexion requise.");
    }
    await getFirestore().collection("users").doc(request.auth.uid).set({
      mustChangePassword: false,
      passwordChangedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    return { success: true };
  }
);
