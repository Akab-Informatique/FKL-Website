# FKL Constructions – site web

Site statique en HTML/CSS/JS, sans dépendance. Il faut seulement [Node.js](https://nodejs.org) et, pour publier, Git.

## Gérer le site

Double-cliquer sur `Gerer-le-site.cmd`, ou :

```powershell
node admin.js
```

Puis ouvrir http://127.0.0.1:8095.

- **Modifier** les textes, les coordonnées, les postes, les avis, etc.
- **Photos** : remplacer, ajouter, retirer ou réordonner. Les grandes photos sont réduites à 2000 px.
- **Enregistrer** reconstruit le site sur cet ordinateur. « Voir le site » montre le résultat.
- **Publier sur GitHub** fait le commit et l’envoi de `content/` et `site/`. Le dépôt est public.

La page de gestion n’a pas de mot de passe : elle répond seulement à cet ordinateur et ne doit pas être mise en ligne. Les 30 dernières versions du contenu sont gardées dans `content/backups/`.

## Sans la page de gestion

```powershell
node build.js
```

```powershell
node serve.js
```

Puis ouvrir http://localhost:8080.

| Dossier / fichier | Contenu |
|---|---|
| `content/` | textes (`content.json`) et photos |
| `src/` | styles et scripts |
| `build.js` | gabarits des pages |
| `admin.js`, `admin/` | page de gestion |
| `site/` | le site généré, à publier tel quel (ne pas modifier à la main) |

## À faire avant la mise en ligne

1. **Formulaires** : inscrire les adresses de réception (page de gestion, « Envoi des formulaires »). Sans elles, rien n’est envoyé et le visiteur en est averti. Le service qui reçoit doit revalider les champs et les fichiers et filtrer les pourriels.
2. **Hébergement** : à choisir, avec la date de bascule de fklconstructions.com.
3. **Avis Google** : la note et le nombre d’avis se mettent à jour à la main.
4. **Loi 25** : prévoir une politique de confidentialité liée aux formulaires.

## Mise en ligne avec Docker (serveur)

Première installation :

```bash
git clone https://github.com/Akab-Informatique/FKL-Website.git
cd FKL-Website
docker compose up -d --build
```

Le site répond sur `http://ADRESSE_DU_SERVEUR:8080` (autre port : `WEB_PORT=8090 docker compose up -d --build`).

Avec un nom de domaine et HTTPS (ports 80 et 443 libres, DNS pointé vers le serveur) :

```bash
echo "DOMAIN=exemple.com" > .env
docker compose -f compose.yaml -f compose.https.yaml up -d --build
```

Mise à jour après « Publier sur GitHub » (ajouter les deux `-f` si HTTPS est utilisé) :

```bash
git pull
docker compose up -d --build
```

L’image ne contient que le site public, pas la page de gestion.
