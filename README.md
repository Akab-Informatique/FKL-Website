# FKL Constructions – site web

Site statique en HTML/CSS/JS, sans dépendance. Il faut seulement Node.js pour le générer.

```powershell
node build.js
```

```powershell
node serve.js
```

Puis ouvrir http://localhost:8080.

| Dossier / fichier | Contenu |
|---|---|
| `src/` | styles, scripts, liste des photos, configuration des formulaires |
| `build.js` | contenu et gabarits des pages |
| `design/photos/` | photos originales |
| `site/` | le site généré, à publier tel quel (ne pas modifier à la main) |

## À faire avant la mise en ligne

1. **Photos** : voir `PHOTOS-MANQUANTES.md`. Elles doivent être redimensionnées et compressées (environ 1600 px de large) avant d’être ajoutées.
2. **Formulaires** : inscrire les adresses de réception dans `src/config.js`. Sans elles, rien n’est envoyé et le visiteur en est averti. Le service qui reçoit doit revalider les champs et les fichiers et filtrer les pourriels.
3. **Hébergement** : à choisir, avec la date de bascule de fklconstructions.com.
4. **Avis Google** : « 5,0 – 15 avis » est écrit en dur.
5. **Loi 25** : prévoir une politique de confidentialité liée aux formulaires.
