# Depenseko

**Vos budgets, vos dépenses et vos revenus, au même endroit.**

Depenseko est une application de gestion de budget en français, développée avec
Vue 3. Elle fonctionne dans un navigateur et dispose d'un projet Android grâce à
Capacitor. Les données restent sur l'appareil : aucun serveur ni compte distant
n'est nécessaire.

## Fonctionnalités

- Création de comptes locaux et connexion par nom d'utilisateur et mot de passe.
- Création, modification et suppression de budgets.
- Budgets en ariary malgache (MGA), euro, dollar américain, livre sterling ou dollar canadien.
- Ajout, modification et suppression de dépenses et de revenus par catégorie et par date.
- Mise à jour du solde, historique des opérations et filtres.
- Tableau de bord et graphiques avec Chart.js.

## Démarrage

Prérequis : **Node.js 22 LTS**, npm et Git. Le fichier `.nvmrc` permet de sélectionner
la version de Node avec `nvm use` si nvm est installé.

```bash
git clone git@github.com:leonidsergueigr/Depenseko.git
cd Depenseko
npm ci
npm run serve
```

Ouvrez l'adresse affichée dans le terminal, généralement `http://localhost:8080`.
Créez un compte local, puis votre premier budget. Aucun fichier `.env` n'est requis.

## Commandes

| Commande | Utilité |
| --- | --- |
| `npm run serve` | Démarrer le serveur de développement |
| `npm run build` | Compiler le site dans `dist/` |
| `npm test` | Vérifier les services avec le runner natif de Node |
| `npm run check` | Exécuter les tests, la compilation et les vérifications Git |
| `npm run android:sync` | Compiler le web et synchroniser le projet Android |
| `npm run android:open` | Ouvrir le projet dans Android Studio |

Les tests couvrent les formulaires de connexion et d’inscription, utilisent SQLite
en mémoire et simulent le stockage du navigateur et le pont Capacitor. Ils ne nécessitent ni compte réel, ni appareil, ni serveur.
Le chargement isolé des modules utilise l'option expérimentale VM de Node, incluse
dans la commande de test.

## Android

Le projet natif se trouve dans `android/`. Installez **Android Studio**, le **JDK 21**
et le **SDK Android 35**. La configuration actuelle cible Android 35 et accepte
Android à partir de l'API 23.

```bash
npm ci
npm run android:sync
npm run android:open
```

Sélectionnez un émulateur ou un appareil dans Android Studio, puis lancez
l'application. La synchronisation recrée les fichiers Capacitor et copie les
ressources web. Pour compiler un APK de développement après configuration du SDK :

```bash
cd android
./gradlew assembleDebug
```

L'APK se trouve ensuite dans `android/app/build/outputs/apk/debug/`.
La compilation Android nécessite son propre environnement ; les tests de services
ne remplacent pas une validation sur appareil.

## Stockage et déploiement web

Dans le navigateur, SQL.js exécute SQLite en WebAssembly et sauvegarde la base
`depenseko_db` dans `localStorage` après chaque écriture. Le moteur WebAssembly
est inclus dans la compilation : il n'est pas téléchargé depuis un CDN.
Sur Android, le plugin Capacitor SQLite utilise une base native locale.

Les comptes sont propres à chaque navigateur ou installation et ne se
synchronisent pas entre appareils. Les mots de passe sont hachés avec un sel,
mais la base n'est pas chiffrée et la session locale ne constitue pas une
protection contre une personne ayant accès au stockage de l'appareil. La version
actuelle ne propose pas d'export ni de sauvegarde distante : effacer les données
du navigateur ou désinstaller l'application peut supprimer les budgets.

Pour déployer le site, servez le contenu de `dist/` en **HTTPS**. Le développement
sur `localhost` fonctionne aussi avec Web Crypto. Comme le routeur utilise
l'historique HTML5, configurez le serveur pour renvoyer `index.html` pour les
routes applicatives, par exemple `/dashboard` et `/budget/1`.

## Organisation

```text
android/                Projet natif Android et wrapper Gradle
public/                 Page HTML d'entrée
scripts/check.sh        Vérifications avant commit
src/
  assets/               Styles Tailwind
  router/               Routes et gardes de navigation
  services/             Authentification, SQLite, budgets et transactions
  views/                Écrans et composants du tableau de bord
tests/                  Tests des formulaires et des services web/Android
capacitor.config.json   Identité de l'application et répertoire web
vue.config.js           Configuration de compilation et ressource WebAssembly
```

Les dépendances d'exécution reposent sur Vue 3, Vue Router, Vue I18n, Capacitor 7,
SQLite, SQL.js, Chart.js, Heroicons et SweetAlert2. Vue CLI et Tailwind CSS servent
à la compilation. Le fichier `package-lock.json` fixe l'installation reproductible.
Les dépendances, sorties de compilation, paramètres locaux, archives source et
clés de signature sont exclus du dépôt.

## Licence

Distribué sous licence [MIT](LICENSE). Copyright © 2025 Léonid Gr.
