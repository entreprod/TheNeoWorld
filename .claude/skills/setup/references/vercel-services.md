# Référence — Déploiement Vercel « Services » (monorepo front + back)

À charger **uniquement** quand le repo a plusieurs services à déployer ensemble
(ex. un `frontend/` et un `backend/`, chacun son `package.json`). Sinon, le
déploiement Vercel classique (un seul build) suffit — ne pas lire ce fichier.

## 1. Quand Vercel bascule sur « Services »
À l'import, si Vercel détecte plusieurs dossiers déployables, il choisit le
préréglage **Services** et **exige un `vercel.json`** avec la clé
`experimentalServices`. Tant qu'elle manque, le bouton **Deploy** reste bloqué
(bandeau « vercel.json required to deploy projects with multiple services »).

## 2. vercel.json — la forme qui marche
```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "experimentalServices": {
    "frontend": {
      "root": "frontend",
      "routePrefix": "/",
      "framework": "create-react-app"
    },
    "backend": {
      "entrypoint": "backend/server.js",
      "routePrefix": "/api"
    }
  }
}
```
⚠️ **Chaque service DOIT déclarer `framework` OU `entrypoint`** (ou `builder`/
`runtime` + `entrypoint`). Sinon le build échoue :
`Error: Service "backend" must specify "framework", "entrypoint", ...`.
L'UI Vercel auto-détecte le framework, mais le `vercel.json` **committé** doit, lui,
être explicite.

## 3. `routePrefix` est RETIRÉ avant le service
Le `routePrefix` est **strippé** avant d'atteindre le service : un backend monté sur
`/api` reçoit `/restaurants`, pas `/api/restaurants`. Deux conséquences :
- Garder le **frontend inchangé** (il appelle `/api/*`) → mettre `routePrefix: "/api"`
  pour le backend, et **PAS** le `/_/backend` auto-suggéré par Vercel (qui ferait
  tomber les appels `/api/*` sur le frontend → HTML au lieu de JSON).
- Monter les routes du backend **aux deux endroits** (parité dev/prod) :
  ```js
  const api = express.Router();
  api.get('/restaurants', /* ... */);   // etc. — routes SANS le préfixe /api
  app.use('/api', api);  // dev : le proxy CRA envoie /api/* vers ce serveur
  app.use('/',    api);  // prod Services : le préfixe /api est retiré -> /*
  ```

## 4. Pièges fréquents
- **CRA** : définir **`CI=false`** côté Vercel (sinon un *warning* ESLint casse le build).
- **Secrets (JWT…)** : en **env Vercel**, jamais committés.
- **Branche** : Vercel importe une branche précise (souvent `main`) — le `vercel.json`
  doit être **sur cette branche**, pas seulement sur une branche de feature.
- **Express comme service** : exporter l'app et/ou `app.listen(process.env.PORT)`.
- **1re mise en ligne = manuelle** (import `vercel.com/new`) ; ensuite redeploy auto au push.

## 5. Alternative plus simple (à privilégier si possible)
Si le backend peut tenir en **fonctions serverless** (dossier `api/*.js`), choisir le
préréglage **Other** + un seul `vercel.json` (build du front + dossier `api/`) : pas de
mode Services, config plus simple à maintenir.
