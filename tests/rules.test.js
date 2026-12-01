// Tests des règles Firestore : admin, client A, client B, technicien.
// Lancer : cd tests && npm install && npm test   (Java requis pour l'émulateur)
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { initializeTestEnvironment, assertSucceeds, assertFails } = require("@firebase/rules-unit-testing");
const { doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, collection, query, where, serverTimestamp } = require("firebase/firestore");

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
