# Ave Maria'ge

<img src="public/ave-mariage.svg" width="300" alt="Ave Maria'ge">

Accompagnement musical pour les mariages à l’église. Les fiancés découvrent les formations, choisissent des pièces et envoient une demande de devis. Le responsable contacte lui-même les artistes et assure le suivi dans son espace de gestion.

## Démarrage local

Prévoyez Git, Node.js 24 et npm. Dans un terminal, exécutez ces commandes pour préparer le projet et créer une base locale vide.

```sh
git clone https://github.com/lpparias2-lgtm/ave-maria-ge.git
cd ave-maria-ge
npm run install:ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_demandes.sql
npm run dev
```

Ouvrez [la page d’accueil locale](http://127.0.0.1:5173/). La commande de création de la table `demandes` s’exécute une seule fois par base vide. Pour reprendre le développement, lancez simplement `npm run dev`.

## Repères

| Élément | Emplacement |
| --- | --- |
| Accueil, formations, répertoire et questions | [app/site.tsx](app/site.tsx) |
| Styles et affichage mobile | [app/globals.css](app/globals.css) |
| Formulaire de demande | [app/enquiry.tsx](app/enquiry.tsx) |
| Formations et statuts | [lib/mariages.ts](lib/mariages.ts) |
| Espace de gestion | [app/gestion](app/gestion) |
| API et schéma de la base | [app/api/demandes](app/api/demandes) et [drizzle](drizzle) |
| Logo, photographies, polices et prélude | [public](public) |

## Vérifications

```sh
node --test tests/demandes.test.mjs
node node_modules/typescript/bin/tsc --noEmit
npm run build
```

Le test utilise une base SQLite en mémoire et des identités fictives. Il vérifie la réception des demandes, le refus des accès non autorisés, les doublons, les modifications et la suppression.

## Hébergement et confidentialité

L’application utilise React, Vinext et Cloudflare Workers avec une base D1 liée sous le nom `DB`. Le formulaire et l’espace de gestion nécessitent un serveur. Ce dépôt contient les sources et une migration SQL pour une base vide. Les demandes, les notes, le carnet d’adresses et les secrets restent hors du dépôt.

L’accès à `/gestion` est réservé au propriétaire authentifié. En local, l’accès reste fermé par défaut. L’hébergement d’origine fournit l’identité vérifiée et la variable serveur `OWNER_EMAIL`. L’exemple de configuration est volontairement vide. Pour un hébergement autonome, configurez une authentification de confiance côté serveur avant d’activer l’administration. Ne faites jamais confiance à des en-têtes d’identité envoyés directement par le navigateur.

Les photographies d’illustration et le prélude pour orgue ont été générés par IA. Les licences de Cormorant Garamond et DM Sans figurent dans [public/fonts](public/fonts).
