# Gestio — Application de gestion de bureau de domiciliation

Prototype web interactif complet conçu pour un bureau de domiciliation d'entreprises (React 19, TypeScript, Vite, Tailwind CSS v4).

## Fonctionnalités principales

- **Authentification** : connexion par e-mail ou nom d'utilisateur, inscription, mot de passe oublié, gestion des sessions actives et verrouillage anti-intrusion.
- **Clients & Contrats** : fiches clients complètes, contrats de domiciliation, pièces justificatives (KYC), import/export CSV.
- **Courrier** : réception, notifications, scans PDF, remises en main propre avec justificatif, réexpéditions postales et file *À attribuer*.
- **Dossiers & Tâches** : suivi par étapes (vue liste et Kanban), blocage métier si pièces obligatoires manquantes, tâches et commentaires.
- **Facturation & Paiements** : abonnements récurrents, factures PDF imprimables, avoirs, relances, catalogue tarifaire et encaissements.
- **Suivi du risque** : calcul dynamique du score (0 à 100), niveaux Vert / Jaune / Orange / Rouge, historique et barème versionné réservé au gérant.
- **Espace client isolé** : portail dédié au client domicilié (courrier, contrats, factures, pièces).
- **Responsive & Notifications Push** : barre de navigation mobile, modales bottom-sheet, Service Worker et alertes bureau.

## Lancer le projet en local

```bash
npm install
npm run dev
```

## Build de production

```bash
npm run build
```
