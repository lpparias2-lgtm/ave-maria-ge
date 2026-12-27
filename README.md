# Ave Maria'ge

<img src="public/ave-mariage.svg" width="300" alt="Ave Maria'ge">

Les couples peuvent choisir une formation. Le répertoire présente des exemples à titre indicatif. Le site prépare un e-mail ou permet un appel. Le responsable crée ensuite une fiche dans **Gestion → Nouvelle demande** après avoir recueilli l’accord du couple. Le site ne transmet aucun message automatiquement.

## Développement

Utiliser Node.js 24 et npm. Exécuter la migration locale uniquement sur une base vide.

```sh
npm run install:ci
npm run build
npx wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_demandes.sql
npm run dev
```

Ouvrir http://127.0.0.1:5173/. Sans jeton Cloudflare Access valide, la gestion reste fermée et toutes les opérations de l’API sont refusées. Tests hors ligne avec une identité fictive, une paire de clés éphémère et une base en mémoire.

```sh
node --test tests/demandes.test.mjs
node node_modules/typescript/bin/tsc --noEmit
```

## Préparer Cloudflare Workers

1. Choisir le domaine du Worker. Dans Cloudflare Zero Trust → Access → Applications, créer **une application auto-hébergée** avec plusieurs chemins sur ce même domaine. Protéger `/gestion`, `/gestion/*`, `/api` et `/api/*`. Utiliser une seule règle Allow restreinte à l’adresse du propriétaire. Ne pas configurer de contournement. Relever le domaine d’équipe et l’AUD de cette application. Éviter la mise en cache des chemins privés.
2. S’authentifier avec `npx wrangler login`. Créer la base avec `npx wrangler d1 create ave-mariage` sans modifier la configuration source. Pour une base existante, réutiliser son identifiant et vérifier son schéma.
3. Définir la variable de compilation `D1_DATABASE_ID` dans le terminal ou les paramètres de compilation Cloudflare. Sous PowerShell, utiliser `$env:D1_DATABASE_ID = "identifiant-de-la-base"`. Ne pas déployer avec l’identifiant local composé de zéros.
4. Construire, initialiser la base distante vide une seule fois puis vérifier le paquet.

```sh
npm run build
npx wrangler d1 execute DB --remote --config dist/server/wrangler.json --file drizzle/0000_demandes.sql
npx wrangler deploy --dry-run --config dist/server/wrangler.json
```

5. Publier le Worker avec `npx wrangler deploy --config dist/server/wrangler.json`. Les adresses workers.dev et les URL de prévisualisation sont désactivées. Configurer les variables suivantes dans les paramètres du Worker avant de rattacher le domaine personnalisé protégé. Conserver les valeurs hors du dépôt.

| Variable serveur | Valeur |
| --- | --- |
| OWNER_EMAIL | Adresse privée du propriétaire autorisé, en secret |
| ACCESS_ISSUER | Origine HTTPS du domaine d’équipe, sans barre finale, de la forme https://equipe.cloudflareaccess.com |
| ACCESS_AUD | Audience de l’application Access commune aux deux chemins |
| PUBLIC_PROFILE | Chaîne JSON avec les seuls contenus destinés à être publiés, décrits ci-dessous |

Le serveur vérifie la signature avec les clés publiques Cloudflare, l’émetteur, l’audience, la validité temporelle, le type et l’identité. Le contrôle est effectué pour chaque opération. [Documentation Cloudflare](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/).

## Informations publiques

Saisir le JSON directement dans Cloudflare. Remplacer les exemples et omettre les champs indisponibles. Ne jamais y placer de secret. Les contenus de cette variable sont visibles par tous les visiteurs.

```json
{
  "email": "contact@example.org",
  "phone": "+00000000000",
  "firstName": "Prénom",
  "publisher": "Identité, forme juridique, adresse, immatriculation, capital et TVA selon le statut",
  "director": "Responsable de publication",
  "host": "Raison sociale, adresse et téléphone de l’hébergeur",
  "retention": "Durée validée et point de départ",
  "portrait": {"url":"https://example.org/portrait.jpg","credit":"Auteur","alt":"Portrait"},
  "hero": {"url":"https://example.org/nef.jpg","credit":"Auteur","alt":"Chœur dans la nef"},
  "formations": [
    {"url":"https://example.org/orgue.jpg","credit":"Auteur","alt":"Orgue"},
    {"url":"https://example.org/choeur.jpg","credit":"Auteur","alt":"Chœur"},
    {"url":"https://example.org/violon.jpg","credit":"Auteur","alt":"Violon"}
  ],
  "partners": [{"name":"Photographe","url":"https://example.org/"}]
}
```

Les photos doivent être autorisées et hébergées hors GitHub en HTTPS. Les trois photos de formations sont ordonnées comme sur la page. Les crédits figurent dans le pied de page et sous le portrait. Les illustrations générées restent en place sans photos de remplacement. Un profil invalide désactive son affichage. Vérifier les liens et crédits après chaque changement.

## Avant lancement

- Confirmer les mentions de l’éditeur selon son statut, les modalités d’effacement et la durée de conservation. La proposition par défaut est de douze mois après le dernier échange ou la prestation. Organiser la suppression manuelle des fiches et e-mails arrivés à échéance. Aucune purge automatique.
- Vérifier en navigation privée que la page publique reste accessible et que les chemins privés exigent Access. Avec le compte propriétaire, tester la création et la suppression d’une fiche fictive. Vérifier l’adresse et le contenu du brouillon d’e-mail.
- Le jour du lancement uniquement, retirer la directive robots dans `app/layout.tsx` et reconstruire. Laisser celle de `app/gestion/page.tsx` en place.

Les licences des polices figurent dans [public/fonts](public/fonts).
