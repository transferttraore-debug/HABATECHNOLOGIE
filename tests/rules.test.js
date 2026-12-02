// Tests des règles Firestore : admin, client A, client B, technicien.
// Lancer : cd tests && npm install && npm test   (Java requis pour l'émulateur)
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { initializeTestEnvironment, assertSucceeds, assertFails } = require("@firebase/rules-unit-testing");
const { doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, collection, query, where, serverTimestamp, Timestamp, deleteField, collectionGroup, writeBatch } = require("firebase/firestore");

let env;
const ts = () => serverTimestamp();

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-habatech",
    firestore: { rules: fs.readFileSync(path.join(__dirname, "..", "firestore.rules"), "utf8"), host: "127.0.0.1", port: 8080 }
  });
});
after(async () => { await env.cleanup(); });

const admin = () => env.authenticatedContext("adminUid").firestore();
const clientA = () => env.authenticatedContext("clientA").firestore();
const clientB = () => env.authenticatedContext("clientB").firestore();
const tech = () => env.authenticatedContext("techUid").firestore();
const stranger = () => env.authenticatedContext("strangerUid").firestore(); // connecté mais sans profil
const anon = () => env.unauthenticatedContext().firestore();

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "cameras/camA"), { name: "Cam A", site: "Site A", ownerUid: "clientA", assignedTo: "techUid", status: "pending", createdBy: "adminUid" });
    await setDoc(doc(db, "cameras/camB"), { name: "Cam B", site: "Site B", ownerUid: "clientB", status: "pending", createdBy: "adminUid" });
    await setDoc(doc(db, "tickets/tA"), { ownerUid: "clientA", createdBy: "clientA", subject: "Panne", description: "x", status: "Ouvert", reference: "HT-1", assignedTo: "techUid" });
    await setDoc(doc(db, "tickets/tB"), { ownerUid: "clientB", createdBy: "clientB", subject: "Autre", description: "y", status: "Ouvert", reference: "HT-2" });
    await setDoc(doc(db, "admins/adminUid"), { name: "Admin" });
    await setDoc(doc(db, "users/clientA"), { uid: "clientA", role: "client", email: "a@x.com", name: "A", status: "Actif", mustChangePassword: true });
    await setDoc(doc(db, "users/clientB"), { uid: "clientB", role: "client", email: "b@x.com", name: "B", status: "Actif" });
    await setDoc(doc(db, "users/techUid"), { uid: "techUid", role: "technician", email: "t@x.com", name: "T", status: "Actif" });
    await setDoc(doc(db, "events/e1"), { message: "test", level: "info" });
    await setDoc(doc(db, "applications/app1"), { name: "App", url: "https://example.com", status: "pending" });
  });
});

const validTicket = (uid) => ({ ownerUid: uid, createdBy: uid, subject: "Sujet", description: "Desc", status: "Ouvert", reference: "HT-9", assetType: "Caméra", priority: "Normale", createdAt: ts() });
const validCamera = { name: "Cam", site: "Site", ownerUid: "clientA", manufacturer: "Dahua", status: "pending", createdBy: "adminUid", createdAt: ts() };

test("non connecté : tout est refusé", async () => {
  await assertFails(getDoc(doc(anon(), "cameras/camA")));
  await assertFails(getDocs(collection(anon(), "tickets")));
});

test("admin : crée une caméra valide, refuse un champ inconnu", async () => {
  await assertSucceeds(addDoc(collection(admin(), "cameras"), validCamera));
  await assertFails(addDoc(collection(admin(), "cameras"), { ...validCamera, isAdmin: true }));
});

test("client : ne voit que ses caméras et tickets", async () => {
  await assertSucceeds(getDoc(doc(clientA(), "cameras/camA")));
  await assertFails(getDoc(doc(clientA(), "cameras/camB")));
  await assertSucceeds(getDocs(query(collection(clientA(), "tickets"), where("ownerUid", "==", "clientA"))));
  await assertFails(getDocs(collection(clientA(), "tickets")));
  await assertFails(getDoc(doc(clientB(), "tickets/tA")));
});

test("client : ne peut ni créer ni modifier un équipement", async () => {
  await assertFails(addDoc(collection(clientA(), "cameras"), { ...validCamera, createdBy: "clientA" }));
  await assertFails(updateDoc(doc(clientA(), "cameras/camA"), { status: "online" }));
});

test("client : crée son ticket, mais pas de ticket forgé", async () => {
  await assertSucceeds(addDoc(collection(clientA(), "tickets"), validTicket("clientA")));
  await assertFails(addDoc(collection(clientA(), "tickets"), validTicket("clientB")));
  await assertFails(addDoc(collection(clientA(), "tickets"), { ...validTicket("clientA"), assignedTo: "techUid" }));
  await assertFails(addDoc(collection(clientA(), "tickets"), { ...validTicket("clientA"), status: "Résolu" }));
  await assertFails(updateDoc(doc(clientA(), "tickets/tA"), { status: "Fermé" }));
});

test("technicien : ne voit que ce qui lui est affecté", async () => {
  await assertSucceeds(getDoc(doc(tech(), "tickets/tA")));
  await assertFails(getDoc(doc(tech(), "tickets/tB")));
  await assertSucceeds(getDoc(doc(tech(), "cameras/camA")));
  await assertFails(getDoc(doc(tech(), "cameras/camB")));
});

test("technicien : modifie état/résolution seulement", async () => {
  await assertSucceeds(updateDoc(doc(tech(), "tickets/tA"), { status: "En cours", resolution: "ok", updatedAt: ts() }));
  await assertFails(updateDoc(doc(tech(), "tickets/tA"), { subject: "piraté" }));
  await assertFails(updateDoc(doc(tech(), "tickets/tA"), { status: "Inconnu" }));
  await assertFails(updateDoc(doc(tech(), "tickets/tB"), { status: "En cours" }));
});

test("admin : affecte et ferme un ticket, crée un ticket pour un client", async () => {
  await assertSucceeds(updateDoc(doc(admin(), "tickets/tB"), { assignedTo: "techUid", status: "En cours" }));
  await assertSucceeds(addDoc(collection(admin(), "tickets"), { ...validTicket("clientA"), createdBy: "adminUid", assignedTo: "techUid" }));
});

test("applications : admin seulement, https obligatoire", async () => {
  await assertFails(getDoc(doc(clientA(), "applications/app1")));
  await assertSucceeds(addDoc(collection(admin(), "applications"), { name: "N", url: "https://ok.com", status: "pending" }));
  await assertSucceeds(addDoc(collection(admin(), "applications"), { name: "Site client", domain: "site.example", url: "https://site.example", hostingProvider: "Vercel", hostingAccountEmail: "admin@example.com", hostingUsername: "admin-site", hostingRenewalDate: "2027-01-01", hostingCost: 120, hostingCurrency: "USD", vaultReference: "Coffre/clients/site", status: "pending" }));
  await assertFails(addDoc(collection(admin(), "applications"), { name: "Site", hostingPassword: "secret123", status: "pending" }));
  await assertFails(addDoc(collection(admin(), "applications"), { name: "Site", hostingCost: -10, status: "pending" }));
  await assertFails(addDoc(collection(admin(), "applications"), { name: "N", url: "javascript:alert(1)", status: "pending" }));
  await assertFails(addDoc(collection(admin(), "applications"), { name: "N", url: "http://insecure.com", status: "pending" }));
  await assertSucceeds(deleteDoc(doc(admin(), "applications/app1")));
});

test("compte sans profil ni admin : aucun accès", async () => {
  await assertFails(getDoc(doc(stranger(), "cameras/camA")));
  await assertFails(addDoc(collection(stranger(), "tickets"), validTicket("strangerUid")));
});

test("compte client suspendu : plus d'accès aux données", async () => {
  await env.withSecurityRulesDisabled(async (ctx) => { await updateDoc(doc(ctx.firestore(), "users/clientA"), { status: "Suspendu" }); });
  await assertFails(getDoc(doc(clientA(), "cameras/camA")));
});

test("users : lecture de son profil seulement; l'admin crée client/technicien, jamais admin", async () => {
  await assertSucceeds(getDoc(doc(clientA(), "users/clientA")));
  await assertFails(getDoc(doc(clientA(), "users/clientB")));
  await assertSucceeds(getDoc(doc(admin(), "users/clientB")));
  const profile = (role) => ({ uid: "newUid", name: "N", email: "n@x.com", phone: "", role, clientName: "", status: "Actif", mustChangePassword: true, createdBy: "adminUid", createdAt: ts() });
  await assertSucceeds(setDoc(doc(admin(), "users/newUid"), profile("client")));
  await assertFails(setDoc(doc(admin(), "users/newUid2"), { ...profile("admin"), uid: "newUid2" }));
  await assertFails(setDoc(doc(clientA(), "users/newUid3"), { ...profile("client"), uid: "newUid3" }));
});

test("users : le client peut seulement lever mustChangePassword, pas changer son rôle", async () => {
  await assertSucceeds(updateDoc(doc(clientA(), "users/clientA"), { mustChangePassword: false, passwordChangedAt: ts() }));
  await assertFails(updateDoc(doc(clientA(), "users/clientA"), { role: "technician" }));
  await assertFails(updateDoc(doc(clientA(), "users/clientA"), { status: "Actif", mustChangePassword: false }));
});

test("admins : personne ne peut s'ajouter comme administrateur", async () => {
  await assertFails(setDoc(doc(clientA(), "admins/clientA"), { name: "pirate" }));
  await assertFails(setDoc(doc(admin(), "admins/other"), { name: "x" }));
  await assertFails(getDoc(doc(clientA(), "admins/adminUid")));
  await assertSucceeds(getDoc(doc(admin(), "admins/adminUid")));
});

test("events : admin lit et ajoute, personne ne modifie", async () => {
  await assertSucceeds(getDoc(doc(admin(), "events/e1")));
  await assertSucceeds(addDoc(collection(admin(), "events"), { source: "Administration", level: "info", message: "ok", createdAt: ts() }));
  await assertFails(updateDoc(doc(admin(), "events/e1"), { message: "x" }));
  await assertFails(getDoc(doc(clientA(), "events/e1")));
  await assertFails(addDoc(collection(clientA(), "events"), { source: "x", level: "info", message: "x", createdAt: ts() }));
});


test("factures : champs autorisés et montants contrôlés", async () => {
  const valid = { reference: "HT-F-1", clientName: "Client", clientPhone: "+224600000000", description: "Maintenance", amount: 100000, paidAmount: 0, status: "En attente", dueDate: "2026-12-15", createdAt: ts(), createdBy: "adminUid" };
  await assertSucceeds(addDoc(collection(admin(), "invoices"), valid));
  await assertFails(addDoc(collection(admin(), "invoices"), { ...valid, password: "secret" }));
  await assertFails(addDoc(collection(admin(), "invoices"), { ...valid, paidAmount: 100001 }));
  await assertFails(addDoc(collection(admin(), "invoices"), { ...valid, amount: -1 }));
});

test("interventions : liste blanche et champs validés", async () => {
  const valid = { title: "Installation caméra", site: "Site A", technicianName: "Technicien", scheduledAt: "2026-12-05T10:00", priority: "Normale", status: "Planifiée", details: "Contrôle", createdAt: ts(), createdBy: "adminUid" };
  await assertSucceeds(addDoc(collection(admin(), "interventions"), valid));
  await assertFails(addDoc(collection(admin(), "interventions"), { ...valid, accessToken: "secret" }));
  await assertFails(addDoc(collection(admin(), "interventions"), { ...valid, priority: "Extrême" }));
});

test("journal : événements typés, non modifiables et non supprimables", async () => {
  await assertSucceeds(addDoc(collection(admin(), "events"), { source: "Administration", level: "info", message: "Action test", actorUid: "adminUid", createdAt: ts() }));
  await assertFails(addDoc(collection(admin(), "events"), { source: "Admin", level: "danger", message: "x", createdAt: ts() }));
  await assertFails(addDoc(collection(admin(), "events"), { source: "Admin", level: "info", message: "x", createdAt: ts(), secret: "no" }));
  await assertFails(deleteDoc(doc(admin(), "events/e1")));
});


// ---- V3.30 : statut des équipements ----
const validStarlink = { site: "Site S", ownerUid: "clientA", kitSerial: "KIT1", status: "pending", createdBy: "adminUid", createdAt: ts() };
const seedStarlink = async (extra = {}) => env.withSecurityRulesDisabled(async (ctx) => {
  await setDoc(doc(ctx.firestore(), "starlink_sites/sl1"), { site: "Site S", ownerUid: "clientA", assignedTo: "techUid", kitSerial: "KIT1", status: "pending", createdBy: "adminUid", ...extra });
});
const override = (over = {}) => ({ state: "online", reason: "Confirmé par téléphone", setBy: "adminUid", setAt: serverTimestamp(), expiresAt: Timestamp.fromMillis(Date.now() + 3600 * 1000), ...over });

test("statut : création d'équipement uniquement en état pending", async () => {
  await assertSucceeds(addDoc(collection(admin(), "starlink_sites"), validStarlink));
  await assertFails(addDoc(collection(admin(), "starlink_sites"), { ...validStarlink, status: "online" }));
  await assertFails(addDoc(collection(admin(), "cameras"), { ...validCamera, status: "online" }));
});

test("statut : l'admin ne peut pas écrire les champs de télémétrie", async () => {
  await seedStarlink();
  for (const patch of [
    { status: "online" },
    { telemetryVerified: true },
    { statusSource: "trusted_gateway" },
    { lastHeartbeatAt: serverTimestamp() },
    { reportedState: "online" },
    { metrics: { latencyMs: 20 } },
  ]) await assertFails(updateDoc(doc(admin(), "starlink_sites/sl1"), { ...patch, updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(admin(), "cameras/camA"), { status: "online", updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(admin(), "cameras/camA"), { telemetryVerified: true }));
});

test("statut : l'admin peut modifier les champs descriptifs d'un document propre", async () => {
  await seedStarlink();
  await assertSucceeds(updateDoc(doc(admin(), "starlink_sites/sl1"), { site: "Nouveau nom", updatedAt: serverTimestamp() }));
  await assertSucceeds(updateDoc(doc(admin(), "cameras/camA"), { location: "Conakry", updatedAt: serverTimestamp() }));
});

test("statut : déclaration manuelle valide, avec motif et durée bornée", async () => {
  await seedStarlink();
  const ref = () => doc(admin(), "starlink_sites/sl1");
  await assertSucceeds(updateDoc(ref(), { manualOverride: override(), updatedAt: serverTimestamp() }));
  await assertSucceeds(updateDoc(ref(), { manualOverride: deleteField(), updatedAt: serverTimestamp() }));
});

test("statut : déclaration manuelle invalide refusée", async () => {
  await seedStarlink();
  const ref = () => doc(admin(), "starlink_sites/sl1");
  const bad = (o) => assertFails(updateDoc(ref(), { manualOverride: o, updatedAt: serverTimestamp() }));
  await bad(override({ reason: "" }));
  await bad(override({ reason: "ab" }));
  await bad(override({ state: "unknown" }));
  await bad(override({ setBy: "autreUid" }));
  await bad(override({ setAt: Timestamp.fromMillis(Date.now() - 86400000) }));
  await bad(override({ expiresAt: Timestamp.fromMillis(Date.now() - 1000) }));
  await bad(override({ expiresAt: Timestamp.fromMillis(Date.now() + 72 * 3600 * 1000) }));
  await bad({ ...override(), extra: true });
});

test("statut : client, technicien et inconnu ne peuvent rien écrire sur les équipements", async () => {
  await seedStarlink();
  for (const db of [clientA(), tech(), stranger(), anon()]) {
    await assertFails(updateDoc(doc(db, "starlink_sites/sl1"), { manualOverride: override({ setBy: "x" }) }));
    await assertFails(updateDoc(doc(db, "starlink_sites/sl1"), { status: "online" }));
  }
});

test("statut : une déclaration expirée n'empêche pas une modification ultérieure", async () => {
  await seedStarlink({ manualOverride: { state: "online", reason: "ancien", setBy: "adminUid", setAt: Timestamp.fromMillis(Date.now() - 7200000), expiresAt: Timestamp.fromMillis(Date.now() - 3600000) } });
  await assertSucceeds(updateDoc(doc(admin(), "starlink_sites/sl1"), { location: "Kindia", updatedAt: serverTimestamp() }));
});


// ---- V3.31 : champs internes, device_status, gateways ----
const seedStatus = async (id, extra = {}) => env.withSecurityRulesDisabled(async (ctx) => {
  await setDoc(doc(ctx.firestore(), "device_status/" + id), { assetType: "starlink", ownerUid: "clientA", assignedTo: "techUid", reportedState: "online", source: "trusted_gateway", receivedAt: Timestamp.now(), gatewayId: "gw1", ...extra });
});
const routing = (o = {}) => ({ assetType: "starlink", ownerUid: "clientA", accessUpdatedAt: serverTimestamp(), ...o });

test("champs internes : création d'équipement refusée si un champ interne est dans le document principal", async () => {
  await assertFails(addDoc(collection(admin(), "cameras"), { ...validCamera, connectionHost: "10.0.0.5" }));
  await assertFails(addDoc(collection(admin(), "cameras"), { ...validCamera, gatewayId: "gw1" }));
  await assertFails(addDoc(collection(admin(), "starlink_sites"), { ...validStarlink, credentialVaultRef: "vault://x" }));
  await assertFails(addDoc(collection(admin(), "starlink_sites"), { ...validStarlink, starlinkAccountEmail: "a@b.c" }));
});

test("champs internes : private/config lisible et écrivable par l'admin seulement", async () => {
  await seedStarlink();
  const ref = (db) => doc(db, "starlink_sites/sl1/private/config");
  await assertSucceeds(setDoc(ref(admin()), { starlinkAccountEmail: "a@b.c", credentialVaultRef: "vault://x", updatedAt: serverTimestamp() }));
  await assertSucceeds(getDoc(ref(admin())));
  for (const db of [clientA(), tech(), stranger(), anon()]) {
    await assertFails(getDoc(ref(db)));
    await assertFails(setDoc(ref(db), { credentialVaultRef: "x" }));
  }
  await assertSucceeds(setDoc(doc(admin(), "cameras/camA/private/config"), { connectionHost: "cam.example.com", connectionPort: 8000, connectionMethod: "ONVIF via connecteur", updatedAt: serverTimestamp() }));
});

test("champs internes : private/config valide ses champs", async () => {
  await seedStarlink();
  const ref = () => doc(admin(), "starlink_sites/sl1/private/config");
  await assertFails(setDoc(ref(), { password: "secret" }));
  await assertFails(setDoc(ref(), { accessMode: "Inconnu" }));
  await assertFails(setDoc(ref(), { credentialVaultRef: "x".repeat(201) }));
  await assertFails(setDoc(doc(admin(), "starlink_sites/sl1/private/autre"), { gatewayId: "gw1" }));
  await assertFails(setDoc(doc(admin(), "cameras/camA/private/config"), { connectionPort: 99999 }));
  await assertFails(setDoc(doc(admin(), "cameras/camA/private/config"), { password: "secret" }));
});

test("champs internes : lecture groupée réservée à l'admin", async () => {
  await seedStarlink();
  await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), "starlink_sites/sl1/private/config"), { gatewayId: "gw1" }); });
  await assertSucceeds(getDocs(collectionGroup(admin(), "private")));
  await assertFails(getDocs(collectionGroup(clientA(), "private")));
  await assertFails(getDocs(collectionGroup(tech(), "private")));
});

test("champs internes : un champ interne ne peut pas être (ré)écrit dans le document principal", async () => {
  await seedStarlink();
  await assertFails(updateDoc(doc(admin(), "starlink_sites/sl1"), { credentialVaultRef: "vault://x", updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(admin(), "cameras/camA"), { connectionHost: "10.0.0.5", updatedAt: serverTimestamp() }));
});

test("migration : un document ancien doit être nettoyé ; le lot de migration est accepté", async () => {
  await seedStarlink({ credentialVaultRef: "vault://x", starlinkAccountEmail: "a@b.c", statusSource: "trusted_gateway", telemetryVerified: true, lastHeartbeatAt: Timestamp.now() });
  await assertFails(updateDoc(doc(admin(), "starlink_sites/sl1"), { site: "Autre", updatedAt: serverTimestamp() }));
  const batch = writeBatch(admin());
  batch.set(doc(admin(), "starlink_sites/sl1/private/config"), { credentialVaultRef: "vault://x", starlinkAccountEmail: "a@b.c", updatedAt: serverTimestamp(), migratedAt: serverTimestamp() }, { merge: true });
  batch.update(doc(admin(), "starlink_sites/sl1"), { credentialVaultRef: deleteField(), starlinkAccountEmail: deleteField(), statusSource: deleteField(), telemetryVerified: deleteField(), lastHeartbeatAt: deleteField(), updatedAt: serverTimestamp() });
  batch.set(doc(admin(), "device_status/starlink_sl1"), routing({ assignedTo: "techUid" }), { merge: true });
  await assertSucceeds(batch.commit());
  await assertSucceeds(updateDoc(doc(admin(), "starlink_sites/sl1"), { site: "Autre", updatedAt: serverTimestamp() }));
});

test("device_status : lecture selon propriétaire, technicien affecté et admin", async () => {
  await seedStatus("starlink_sl1");
  await assertSucceeds(getDoc(doc(admin(), "device_status/starlink_sl1")));
  await assertSucceeds(getDoc(doc(clientA(), "device_status/starlink_sl1")));
  await assertSucceeds(getDoc(doc(tech(), "device_status/starlink_sl1")));
  await assertFails(getDoc(doc(clientB(), "device_status/starlink_sl1")));
  await assertFails(getDoc(doc(stranger(), "device_status/starlink_sl1")));
  await assertFails(getDoc(doc(anon(), "device_status/starlink_sl1")));
  await assertSucceeds(getDocs(query(collection(clientA(), "device_status"), where("ownerUid", "==", "clientA"))));
  await assertFails(getDocs(collection(clientA(), "device_status")));
  await assertSucceeds(getDocs(query(collection(tech(), "device_status"), where("assignedTo", "==", "techUid"))));
});

test("device_status : aucun client ne peut écrire un état mesuré, pas même l'admin", async () => {
  const forged = { reportedState: "online", source: "trusted_gateway", receivedAt: serverTimestamp(), metrics: { latencyMs: 1 } };
  for (const db of [admin(), clientA(), tech(), stranger(), anon()]) {
    await assertFails(setDoc(doc(db, "device_status/starlink_forge"), { ...routing(), ...forged }));
    await assertFails(setDoc(doc(db, "device_status/starlink_forge2"), { ...forged }));
  }
  await seedStatus("starlink_sl1", { reportedState: "offline" });
  await assertFails(updateDoc(doc(admin(), "device_status/starlink_sl1"), { reportedState: "online", accessUpdatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(admin(), "device_status/starlink_sl1"), { receivedAt: serverTimestamp(), accessUpdatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(clientA(), "device_status/starlink_sl1"), { ownerUid: "clientA" }));
});

test("device_status : l'admin gère uniquement le routage d'accès (souche sans état)", async () => {
  await assertSucceeds(setDoc(doc(admin(), "device_status/starlink_new"), routing(), { merge: true }));
  await assertSucceeds(setDoc(doc(admin(), "device_status/camera_new"), routing({ assetType: "camera", assignedTo: "techUid" }), { merge: true }));
  await assertFails(setDoc(doc(admin(), "device_status/autre_new"), routing()));
  await assertFails(setDoc(doc(admin(), "device_status/starlink_bad"), routing({ assetType: "router" })));
  await assertFails(setDoc(doc(admin(), "device_status/starlink_bad2"), routing({ ownerUid: 42 })));
  await seedStatus("starlink_sl1");
  await assertSucceeds(setDoc(doc(admin(), "device_status/starlink_sl1"), { assetType: "starlink", ownerUid: "clientB", accessUpdatedAt: serverTimestamp() }, { merge: true }));
  await assertSucceeds(deleteDoc(doc(admin(), "device_status/starlink_sl1")));
});

test("gateways : métadonnées lisibles par l'admin, jamais modifiables ; secrets inaccessibles", async () => {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), "gateways/gw1"), { siteIds: ["sl1"], label: "Site S" });
    await setDoc(doc(ctx.firestore(), "gateway_secrets/gw1"), { keyHash: "abc" });
  });
  await assertSucceeds(getDoc(doc(admin(), "gateways/gw1")));
  await assertFails(getDoc(doc(clientA(), "gateways/gw1")));
  await assertFails(setDoc(doc(admin(), "gateways/gw2"), { siteIds: [] }));
  await assertFails(updateDoc(doc(admin(), "gateways/gw1"), { label: "x" }));
  await assertFails(getDoc(doc(admin(), "gateway_secrets/gw1")));
  await assertFails(setDoc(doc(admin(), "gateway_secrets/gw2"), { keyHash: "x" }));
});

test("inventaire informatique et réseau : admin uniquement, champs contrôlés", async () => {
  const validAsset = {
    name: "Routeur principal", category: "Routeur", manufacturer: "MikroTik",
    model: "RB5009", assetTag: "HT-IT-001", serial: "SN-001",
    site: "Agence principale", quantity: 1, condition: "Bon", status: "En service",
    purchaseCost: 2500000, notes: "Équipement du cœur réseau",
    createdBy: "adminUid", createdAt: ts()
  };
  await assertSucceeds(addDoc(collection(admin(), "it_assets"), validAsset));
  await assertFails(addDoc(collection(clientA(), "it_assets"), validAsset));
  await assertFails(getDocs(collection(clientA(), "it_assets")));
  await assertFails(addDoc(collection(admin(), "it_assets"), { ...validAsset, wifiPassword: "secret" }));
  await assertFails(addDoc(collection(admin(), "it_assets"), { ...validAsset, quantity: 0 }));
});
