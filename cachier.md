Cahier des charges – Application de gestion pour bureau de domiciliation
Version 1.0 – 2 décembre 2026 – Document de travail à valider avec le client
1. Présentation du projet
1.1 Contexte
Le client exploite un bureau de domiciliation d’entreprises. Aujourd’hui, la gestion des clients, du courrier, de la facturation et du suivi de conformité repose sur des outils dispersés (tableurs, e-mails, papier). Le prestataire, développeuse fullstack freelance (React / Node.js, micro-entreprise), conçoit et réalise une application web sur mesure qui centralise toute l’activité.
1.2 Parties prenantes
Rôle
Description
Client / maître d’ouvrage
Gérant du bureau de domiciliation. Responsable de traitement au sens du RGPD. Valide les spécifications, le barème de risque et la recette.
Prestataire / maître d’œuvre
Développeuse freelance. Conçoit, développe, déploie et maintient l’application. Sous-traitante RGPD.
Utilisateurs finaux
Gérant, collaborateurs du bureau, et à terme les clients domiciliés (espace client).
1.3 Objectifs
• Gérer toute l’activité, du traitement du dossier client jusqu’au paiement, dans un seul outil.
• Tracer chaque courrier reçu, de l’enregistrement à la remise au client.
• Automatiser la facturation récurrente et le suivi des impayés.
• Évaluer et suivre le niveau de risque de chaque client via un score paramétrable, avec alertes et historique.
• Gagner du temps, réduire les oublis (renouvellements, relances) et sécuriser la conformité.
1.4 Indicateurs de réussite
• 100 % des clients, contrats et courriers saisis dans l’application à la fin de la recette.
• Temps de traitement d’un courrier (réception → notification client) inférieur à 2 minutes.
• Facturation récurrente générée sans intervention manuelle.
• Aucun renouvellement de contrat ni pièce expirée non détecté par l’outil.
2. Périmètre
2.1 Modules
1.  Clients et contrats
2.  Suivi des dossiers
3.  Courrier
4.  Facturation et paiement
5.  Suivi du risque
6.  Socle technique (comptes, rôles, tableau de bord, mise en ligne, tests)
2.2 Inclus
• Conception, développement, tests et mise en ligne des six modules ci-dessus (ou de l’étape choisie, voir section 8).
• Interface web responsive (ordinateur, tablette, mobile).
• Intégration du prestataire de paiement (Stripe ou prélèvement SEPA).
• Documentation d’utilisation succincte et une session de prise en main (2 h maximum).
• Reprise des données existantes sous forme d’import (CSV/Excel) fourni par le client dans un format convenu.
• Garantie de correction des anomalies pendant 30 jours après la mise en production.
2.3 Exclus (sauf avenant)
• Application mobile native (iOS / Android).
• Numérisation physique du courrier (le scan est fait par le personnel, l’application stocke et diffuse les fichiers).
• Envoi postal automatisé (affranchissement, intégration La Poste ou transporteur) : l’application enregistre la demande de réexpédition, sans l’exécuter.
• Déclaration automatique à Tracfin ou à toute autorité : l’application ne transmet rien à l’extérieur.
• Comptabilité complète, déclarations de TVA, export vers un logiciel comptable spécifique (un export CSV standard est prévu).
• Signature électronique qualifiée de contrats (une signature simple ou un dépôt de contrat signé est prévu ; un service tiers peut être ajouté en option).
• Reconnaissance automatique du contenu des courriers (OCR avancé) et vérification automatique d’identité (KYC tiers).
• Rédaction des documents juridiques (contrats de domiciliation, CGV du client) et conseil juridique.
• Évolutions non décrites dans ce document : elles font l’objet d’un devis séparé.
3. Utilisateurs et rôles
Rôle
Droits principaux
Gérant (administrateur)
Accès à tout : paramétrage, barème de risque, utilisateurs, facturation, tableau de bord, journal d’audit. Valide les décisions de vigilance.
Collaborateur
Gestion des clients, dossiers, courrier et relances. Pas d’accès au paramétrage du barème ni à la gestion des comptes. Accès facturation en lecture ou écriture selon réglage.
Client domicilié (espace client, étape ultérieure ou option)
Consulte son courrier numérisé, ses factures, ses contrats et dépose ses pièces. Ne voit que ses propres données.
Prestataire (support)
Accès technique restreint et tracé, uniquement pour la maintenance, sur demande du client.
4. Spécifications fonctionnelles
4.1 Module 1 – Clients et contrats
Objectif : disposer d’une fiche complète et à jour pour chaque client et chaque contrat de domiciliation.
Fonctionnalités
• Fiche client : personne morale (raison sociale, forme juridique, SIREN/SIRET, adresse du siège, activité, représentant légal, bénéficiaires effectifs) ou personne physique (micro-entrepreneur, association).
• Coordonnées de contact multiples (e-mail, téléphone, adresse de réexpédition).
• Contrat de domiciliation : date de début, durée, tarif, périodicité, conditions particulières, statut (actif, en préavis, résilié, suspendu).
• Gestion des pièces justificatives : dépôt de fichiers (pièce d’identité, justificatif de domicile, Kbis, statuts, attestation, etc.), type de pièce, date de dépôt, date d’expiration, statut (reçue, validée, refusée, expirée).
• Dates de renouvellement : alertes automatiques (par exemple à J-60, J-30, J-7) vers le gérant et, si souhaité, vers le client.
• Recherche et filtres (nom, SIREN, statut, échéance, niveau de risque) et export CSV.
• Historique des modifications d’une fiche (qui, quand, quoi).
• Import initial des clients existants via fichier CSV.
Règles de gestion
• Un client peut avoir plusieurs contrats (successifs ou simultanés).
• Un contrat ne peut être « actif » que si les pièces obligatoires sont au statut « validée » (règle paramétrable par le gérant).
• Les pièces sont conservées selon une durée configurable ; l’archivage et la suppression suivent la politique de conservation (section 7).
4.2 Module 2 – Suivi des dossiers
Objectif : suivre chaque dossier (nouvelle domiciliation, renouvellement, résiliation, changement de situation) étape par étape.
Fonctionnalités
• Modèles de dossiers avec étapes prédéfinies (par exemple : demande reçue → pièces demandées → pièces reçues → vérification → contrat envoyé → contrat signé → paiement reçu → activation).
• Statuts d’avancement visibles en liste et en vue Kanban.
• Tâches assignables à un collaborateur, avec échéance, priorité et commentaires.
• Relances automatiques ou semi-automatiques (e-mail) pour pièces manquantes, contrats non signés, paiements en attente, avec modèles de messages modifiables et historique des envois.
• Journal d’activité par dossier.
• Rappels dans l’application et par e-mail pour les tâches en retard.
Règles de gestion
• Le passage à certaines étapes peut être bloqué tant que les pré-requis ne sont pas remplis (par exemple, activation impossible sans pièces validées).
• Les modèles d’étapes sont modifiables par le gérant.
4.3 Module 3 – Courrier
Objectif : tracer chaque courrier, de sa réception à sa remise ou son envoi.
Fonctionnalités
• Enregistrement rapide d’un courrier : destinataire (client), expéditeur, type (lettre, recommandé, colis), date de réception, photo ou scan de l’enveloppe et, selon l’option choisie par le client, du contenu.
• Dépôt du scan (PDF, image) et stockage sécurisé.
• Notification automatique du client par e-mail (et SMS en option), avec lien sécurisé vers l’espace client si activé. Aucun contenu confidentiel n’est placé dans le corps de l’e-mail.
• Choix du client ou du collaborateur : mise à disposition numérique, retrait sur place, réexpédition (adresse, mode d’envoi, coût éventuel refacturé).
• Statuts : reçu, notifié, en attente de retrait, réexpédié, retiré, archivé, détruit.
• Preuve de retrait : date, personne ayant retiré, signature ou case de confirmation.
• Gestion des recommandés : suivi des avis de passage et des délais de garde.
• Recherche par client, date, expéditeur, statut ; vue « courriers à traiter » pour la journée.
• Facturation des frais de réexpédition ou de scan intégrable au module 4.
Règles de gestion
• Un courrier ne peut être rattaché qu’à un client ayant un contrat actif ou en préavis ; sinon, il est placé dans une file « courrier non attribué » à traiter.
• Les courriers d’un client suspendu pour impayé suivent une règle paramétrable (blocage de la réexpédition par exemple).
• Conservation et destruction des courriers selon des délais paramétrables.
4.4 Module 4 – Facturation et paiement
Objectif : automatiser la facturation des abonnements et le suivi des encaissements.
Fonctionnalités
• Catalogue de prestations (domiciliation mensuelle ou annuelle, réexpédition, scan, frais de dossier, dépôt de garantie, etc.).
• Abonnements récurrents rattachés aux contrats (mensuel, trimestriel, annuel).
• Génération automatique des factures (PDF numéroté, mentions légales, TVA selon le régime du client) et envoi par e-mail.
• Paiement en ligne par carte via Stripe et/ou prélèvement SEPA (mandat, prélèvements récurrents). Le choix définitif du prestataire de paiement est arrêté au lancement du projet ; les deux ne sont pas obligatoirement livrés ensemble.
• Enregistrement manuel des paiements hors ligne (virement, chèque, espèces).
• Suivi des impayés : échéances en retard, rejets de prélèvement, tableau des créances, relances automatiques graduées (rappel, mise en demeure amiable), règles de suspension configurables.
• Avoirs et remboursements.
• Rapprochement simple factures / paiements ; exports CSV pour le comptable.
• Possibilité de facturer la compensation : lignes de facture « mois de domiciliation offerts » ou compensation entre prestataire et client (voir section 9).
Règles de gestion
• La numérotation des factures est continue et chronologique, sans suppression : toute correction passe par un avoir.
• Les données de carte bancaire ne sont jamais stockées par l’application (délégation complète à Stripe).
• Un impayé au-delà d’un seuil configurable alimente le score de risque (module 5).
4.5 Module 5 – Suivi du risque
Objectif : donner au gérant une vision claire et traçable du niveau de risque de chaque client, comme aide à la décision.
Score et niveaux
• Score de 0 à 100 par client (plus le score est élevé, plus le risque est important).
• Quatre niveaux, avec seuils par défaut modifiables par le gérant :
    ◦ 🟢 Vert : 0 à 29
    ◦ 🟡 Jaune : 30 à 59
    ◦ 🟠 Orange : 60 à 79
    ◦ 🔴 Rouge : 80 à 100
Barème
• Le barème est une liste de critères, chacun avec un nombre de points et, si besoin, une pondération. Exemples de critères (liste initiale à valider avec le gérant) : pays ou secteur d’activité sensible, structure juridique complexe, bénéficiaire effectif non identifié ou non vérifié, personne politiquement exposée, pièces manquantes ou expirées, retards ou rejets de paiement, courrier atypique ou volumineux, changement fréquent de dirigeant, signalement interne.
• Le gérant peut ajouter, modifier, désactiver des critères et changer les points et les seuils, sans intervention du prestataire.
• Chaque version du barème est datée et conservée ; chaque score indique la version utilisée.
Fonctionnalités
• Calcul automatique du score à partir des données de l’application (pièces, paiements, courrier…) et de critères saisis manuellement par un collaborateur.
• Recalcul automatique lors d’un événement (nouveau paiement en retard, pièce expirée, etc.) et recalcul global à la demande.
• Alertes (dans l’application et par e-mail au gérant) lors d’un changement de niveau, en particulier vers orange ou rouge.
• Historique du score par client : date, ancien et nouveau score, critères ayant changé, utilisateur à l’origine d’un ajustement manuel.
• Ajustement manuel possible avec motif obligatoire, tracé dans l’historique.
• Notes de vigilance et décisions du gérant (maintien, renforcement des contrôles, demande de pièces, fin de relation), avec date et auteur.
• Vue d’ensemble : répartition des clients par niveau, liste des clients orange et rouge, évolution dans le temps.
Limites et responsabilités
• Le score est une aide à la décision. Aucune décision (refus, suspension, résiliation, signalement) n’est prise automatiquement par l’application : elle est toujours prise et validée par une personne.
• Le client (gérant) reste seul responsable du contenu du barème, des décisions de vigilance et des éventuels signalements à Tracfin. L’application ne déclare rien à Tracfin ni à aucune autorité.
• Le barème initial est validé par écrit par le client avant la mise en production.
4.6 Module 6 – Socle technique
Comptes et rôles
• Authentification par e-mail et mot de passe robuste, authentification à deux facteurs (obligatoire pour le gérant et les collaborateurs), réinitialisation sécurisée du mot de passe.
• Gestion des utilisateurs et des rôles (section 3), désactivation d’un compte sans suppression de l’historique.
• Journal d’audit : connexions, consultations de pièces sensibles, modifications, exports, changements de barème.
Tableau de bord
• Indicateurs clés : nombre de clients actifs, contrats arrivant à échéance, courriers à traiter, dossiers en retard, chiffre d’affaires du mois, impayés, répartition des niveaux de risque.
• Liste des tâches et alertes prioritaires du jour.
• Filtres par période.
Mise en ligne et exploitation
• Environnements séparés : développement, recette (staging), production.
• Déploiement automatisé, sauvegardes quotidiennes chiffrées, supervision de base et alertes d’indisponibilité.
• Nom de domaine, certificat HTTPS, messagerie transactionnelle (envoi des e-mails).
Tests
• Tests unitaires et d’intégration sur la logique critique (facturation, calcul du score, droits d’accès).
• Quelques tests de bout en bout sur les parcours principaux.
• Recette par le client sur l’environnement de staging.
5. Parcours type
1.  Un prospect demande une domiciliation ; un dossier est créé (module 2) et la fiche client est ouverte (module 1).
2.  Les pièces sont déposées, vérifiées et validées ; le score de risque initial est calculé (module 5).
3.  Le contrat est envoyé puis signé ; l’abonnement est créé et le premier paiement encaissé (module 4).
4.  Le contrat devient actif ; le client peut recevoir du courrier.
5.  Chaque courrier est enregistré et scanné, le client est notifié et choisit retrait, scan ou réexpédition (module 3).
6.  Chaque mois, les factures sont émises et les paiements suivis ; un impayé déclenche des relances et fait évoluer le score.
7.  Avant l’échéance, une alerte de renouvellement est envoyée ; le gérant suit l’ensemble via le tableau de bord.
6. Spécifications techniques
6.1 Architecture proposée
Couche
Choix proposé
Frontend
React (TypeScript), bibliothèque de composants UI, gestion d’état et de requêtes (par exemple React Query), interface responsive
Backend
Node.js (TypeScript) avec une API REST (Express ou Fastify), validation des entrées, architecture modulaire par domaine
Base de données
PostgreSQL, migrations versionnées
Stockage de fichiers
Stockage objet chiffré (compatible S3), hébergé dans l’Union européenne, accès par liens signés à durée limitée
Paiement
Stripe (carte, SEPA) ; une alternative de type GoCardless peut être étudiée pour le SEPA
E-mails
Service transactionnel (par exemple Brevo, Postmark ou Mailjet)
Tâches planifiées
File de tâches (par exemple BullMQ ou cron) pour relances, alertes, facturation récurrente, recalcul du score
Génération de PDF
Factures et documents générés côté serveur
Hébergement
Hébergeur européen (France de préférence) : conteneurs ou PaaS, base managée, sauvegardes automatiques
Qualité
Dépôt Git, intégration et déploiement continus, tests automatisés, revue de code, journalisation
La stack est modifiable sur demande motivée du client, sans impact sur le périmètre fonctionnel.
6.2 Modèle de données (grandes entités)
Utilisateur, Rôle, Client, Contact, Contrat, Pièce justificative, Dossier, Étape, Tâche, Relance, Courrier, Demande de réexpédition, Prestation, Abonnement, Facture, Ligne de facture, Paiement, Barème de risque (versionné), Critère, Score de risque, Événement de risque (historique), Alerte, Journal d’audit.
6.3 Intégrations
• Stripe ou SEPA : paiements, webhooks pour mettre à jour les statuts de paiement en temps réel.
• Service d’envoi d’e-mails (et SMS en option).
• Export CSV pour la comptabilité.
7. Exigences non fonctionnelles
7.1 Sécurité
• Connexion HTTPS exclusivement ; chiffrement des données au repos (base et fichiers) et en transit.
• Mots de passe hachés (algorithme moderne type Argon2 ou bcrypt), authentification à deux facteurs, verrouillage après tentatives échouées.
• Contrôle d’accès par rôle sur chaque route et chaque donnée ; cloisonnement strict des données entre clients dans l’espace client.
• Protection contre les failles courantes (injections, XSS, CSRF), limitation de débit, mise à jour régulière des dépendances.
• Sauvegardes quotidiennes chiffrées, conservées au moins 30 jours, restauration testée avant la mise en production.
• Journal d’audit consultable par le gérant.
7.2 Protection des données (RGPD)
• Le client est responsable de traitement de ses données clients ; le prestataire agit en sous-traitante (article 28 du RGPD) et signe un accord de sous-traitance (DPA) avec le client.
• Données traitées : identité, coordonnées, pièces d’identité, documents d’entreprise, courrier, données de facturation, notes de vigilance. Certaines données sont sensibles par nature (pièces d’identité, contenu de courrier) et exigent des mesures renforcées.
• Hébergement dans l’Union européenne ; liste des sous-traitants ultérieurs (hébergeur, Stripe, service d’e-mails) annexée à l’accord.
• Durées de conservation paramétrables et purge ou archivage automatique ; obligations légales de conservation (comptabilité, lutte contre le blanchiment) prises en compte.
• Fonctions d’extraction et de suppression des données d’une personne sur demande ; notification au client en cas de violation de données dans les meilleurs délais.
• Le score de risque n’est pas une décision automatisée : une intervention humaine est toujours requise. Le client est invité à vérifier l’information des personnes concernées dans ses propres documents contractuels.
• Le registre des traitements et l’analyse d’impact éventuelle restent de la responsabilité du client ; le prestataire fournit les informations techniques nécessaires.
7.3 Performance et disponibilité
• Pages courantes affichées en moins de 2 secondes dans des conditions normales.
• Dimensionnement initial : quelques dizaines d’utilisateurs internes et quelques centaines à quelques milliers de clients domiciliés.
• Disponibilité visée de 99 % hors maintenance planifiée (objectif de moyens, sans engagement contractuel de niveau de service renforcé).
7.4 Ergonomie et compatibilité
• Interface simple, en français, adaptée à un usage quotidien ; interface bilingue en option.
• Compatibilité avec les deux dernières versions des navigateurs courants (Chrome, Firefox, Safari, Edge).
• Accessibilité de base (contrastes, navigation clavier, libellés), sans engagement de conformité RGAA complète.
8. Planning et chiffrage
8.1 Estimation par module (en jours)
Lot
Estimation
Socle technique : comptes, rôles, audit, environnements
4 à 6 j
Module 1 – Clients et contrats
4 à 6 j
Module 3 – Courrier
4 à 7 j
Module 4 – Facturation et paiement
5 à 8 j
Module 2 – Suivi des dossiers
3 à 5 j
Module 5 – Suivi du risque
4 à 6 j
Tableau de bord
2 à 3 j
Tests, recette, mise en ligne, documentation, formation
4 à 6 j
Total version complète
30 à 47 j
Tarif journalier appliqué : 200 à 250 € HT (tarif préférentiel). Version complète : environ 6 000 à 9 500 € HT.
8.2 Deux options de livraison
Option A – Version complète : tous les modules, en une seule livraison, 30 à 47 jours.
Option B – En deux étapes
• Étape 1 (priorité métier) : socle technique minimal, clients et contrats, courrier, facturation et paiement. Montant visé : environ 3 000 € HT.
• Étape 2 (option) : suivi des dossiers, suivi du risque, tableau de bord complet, tests et recette finaux.
Point d’attention : l’estimation détaillée ci-dessus donne 17 à 27 jours pour l’étape 1, soit environ 3 400 à 6 750 € au tarif indiqué. Un montant de 3 000 € correspond à environ 12 à 15 jours : il suppose donc un périmètre d’étape 1 réduit (paiement manuel ou une seule méthode de paiement, courrier sans réexpédition gérée, rôles simplifiés, tableau de bord minimal). Le périmètre exact de l’étape 1 doit être figé avec le client avant signature, ou le montant ajusté.
8.3 Planning indicatif (version complète)
Phase
Durée indicative
Livrable
Cadrage et validation des spécifications, maquettes, barème de risque
1 à 2 semaines
Maquettes validées, barème initial signé
Développement du socle, clients et contrats
2 à 3 semaines
Version de démonstration
Courrier, facturation et paiement
3 à 4 semaines
Livraison de l’étape 1 en recette
Dossiers, risque, tableau de bord
3 à 4 semaines
Livraison de l’étape 2 en recette
Recette, corrections, mise en production, formation
1 à 2 semaines
Application en production
Le planning réel dépend de la disponibilité du prestataire (activité en parallèle) et de la réactivité du client pour les validations et la fourniture des données.
9. Conditions commerciales et contractuelles
9.1 Paiement
• Acompte de 30 à 40 % à la signature du devis.
• Solde par jalons (livraison de l’étape ou de la recette) ou à la livraison finale, selon l’accord.
• Facturation en euros hors taxes ; TVA applicable selon le régime du prestataire (franchise en base ou assujettissement).
9.2 Compensation par mois de domiciliation
Une partie du prix peut être compensée par des mois de domiciliation offerts au prestataire, elle-même domiciliée chez le client. Dans ce cas :
• Chaque partie émet sa propre facture à l’autre (prestation de développement d’un côté, domiciliation de l’autre) ; les montants sont ensuite compensés.
• La compensation est mentionnée par écrit (montant, nombre de mois, période) dans le devis ou un avenant.
• Le chiffre d’affaires du prestataire est déclaré en totalité, y compris la part compensée.
• Le prestataire vérifie le traitement fiscal et comptable (TVA, déclarations) avec son comptable ou l’URSSAF.
9.3 Maintenance, support et hébergement
• Forfait mensuel de 100 à 300 € selon le niveau de service choisi, comprenant : hébergement et sauvegardes, mises à jour de sécurité, correction des anomalies, supervision de base et un volume de support défini (par exemple X heures par mois, à fixer au contrat).
• Délai de prise en compte d’une anomalie bloquante : à définir (par exemple 1 jour ouvré) ; les anomalies mineures sont traitées sous 5 jours ouvrés ; support par e-mail en jours ouvrés.
• Les évolutions fonctionnelles ne sont pas comprises dans le forfait ; elles sont chiffrées séparément (tarif journalier identique à celui du projet).
• Durée d’engagement, préavis de résiliation et conditions de restitution des données à définir au contrat.
9.4 Propriété du code et des livrables
À trancher et à écrire explicitement avant signature. Deux options courantes :
• Cession au client des droits d’exploitation du code spécifique, après paiement intégral, le prestataire conservant ses briques génériques réutilisables et les bibliothèques open source (soumises à leurs licences propres).
• Licence d’utilisation accordée au client (exclusive ou non, durée, étendue), le prestataire restant propriétaire du code.
Quelle que soit l’option, prévoir : remise du code source et de la documentation, accès au dépôt, clause de réversibilité (données exportables dans un format ouvert) et liste des composants tiers.
9.5 Responsabilités
• Le prestataire est tenu d’une obligation de moyens ; sa responsabilité est plafonnée au montant payé au titre du projet (clause à valider).
• Le client reste responsable de la conformité réglementaire de son activité de domiciliation (agrément, registre, obligations de vigilance), du contenu du barème de risque, des décisions de vigilance et de tout signalement à Tracfin. L’application est un outil d’aide, pas un service de conseil juridique.
• Le client fournit en temps utile les contenus, données et validations nécessaires ; tout retard décale le planning d’autant.
9.6 Documents contractuels à signer
1.  Devis et conditions générales de prestation (périmètre inclus et exclu).
2.  Contrat de maintenance et de support.
3.  Clause ou contrat de propriété intellectuelle (section 9.4).
4.  Accord de sous-traitance RGPD (DPA), avec la liste des sous-traitants ultérieurs et les mesures de sécurité.
5.  Annexe « Barème de risque » validée et signée par le client.
6.  Avenant de compensation (si applicable).
10. Gestion de projet
• Méthode itérative : démonstrations régulières (toutes les 1 à 2 semaines) sur l’environnement de recette.
• Interlocuteur unique côté client pour les validations.
• Suivi des demandes de modification : toute demande hors périmètre est chiffrée avant réalisation.
• Outils : dépôt Git, tableau de suivi des tâches, point hebdomadaire court.
11. Recette et critères d’acceptation
La recette est réalisée par le client sur l’environnement de staging, sur la base d’un cahier de tests convenu.
Module
Critères d’acceptation (exemples)
Clients et contrats
Création d’un client et d’un contrat, dépôt et validation de pièces, alerte de renouvellement reçue à la date prévue, import CSV réussi.
Dossiers
Dossier créé depuis un modèle, étapes et tâches assignées, relance envoyée et tracée.
Courrier
Courrier enregistré avec scan, notification reçue par le client, passage aux statuts retrait ou réexpédition avec preuve.
Facturation
Abonnement génère automatiquement les factures aux bonnes dates, paiement Stripe ou SEPA rapproché automatiquement, impayé détecté et relancé.
Risque
Score calculé selon le barème, changement de seuil déclenche l’alerte, historique complet, barème modifiable par le gérant sans développeur.
Socle
Rôles respectés (un collaborateur ne voit pas le barème), double authentification active, sauvegarde restaurée avec succès, journal d’audit lisible.
Global
Aucune anomalie bloquante ou majeure ouverte ; anomalies mineures listées et planifiées ; documentation et formation livrées.
La recette est réputée acceptée si aucune réserve bloquante n’est formulée sous 10 jours ouvrés après la livraison, ou après correction des réserves. La mise en production et le solde suivent l’acceptation.
12. Livrables
• Application déployée en production et en recette.
• Code source et dépôt Git (selon les conditions de la section 9.4).
• Documentation : guide d’utilisation, guide d’administration, documentation technique succincte (architecture, déploiement, variables de configuration).
• Maquettes validées.
• Rapport de tests et cahier de recette.
• Annexes contractuelles signées (section 9.6).
13. Risques et points à valider
Risque ou point ouvert
Mesure
Périmètre de l’étape 1 incompatible avec 3 000 €
Figer le périmètre réduit ou ajuster le montant (voir section 8.2).
Barème de risque flou ou changeant
Atelier de validation en début de projet ; barème modifiable par le gérant ; version initiale signée.
Conformité du client (agrément, vigilance, Tracfin)
Rappel écrit de la répartition des responsabilités ; conseil d’un juriste ou d’un expert-comptable pour le client.
Données sensibles (pièces d’identité, courrier)
Hébergement UE, chiffrement, accès tracés, DPA signé.
Rapport de proximité (client = proche)
Tout formaliser par écrit : devis, contrat, PI, RGPD, compensation.
Dépendance à un seul prestataire
Documentation, code livré, clause de réversibilité.
Qualité des données à importer
Format d’import validé, nettoyage par le client avant migration.
Questions à trancher avant signature
1.  Option A (complète) ou option B (deux étapes) ? Contenu exact de l’étape 1 ?
2.  Stripe, SEPA, ou les deux ?
3.  Espace client en ligne inclus, optionnel ou exclu ?
4.  Propriété du code : cession ou licence ?
5.  Niveau de maintenance retenu (100, 200 ou 300 €/mois) et contenu précis ?
6.  Montant et durée de la compensation en mois de domiciliation ?
7.  Critères et seuils initiaux du barème de risque ?
8.  Durées de conservation des pièces et du courrier ?
Fin du document.