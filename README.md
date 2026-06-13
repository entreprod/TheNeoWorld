<div align="center">

# ClassAI

**L'annuaire de l'intelligence artificielle.**

*Tout l'écosystème, classé au même endroit. 2026.*

—

`status: en construction` · `v2`

</div>

---

## Aperçu

ClassAI réunit, au même endroit, ce qui compte dans l'IA — grands modèles, outils,
actualités et vocabulaire. Rapide, interactif, sans dépendance ni build. Quatre thèmes,
un site multi-pages dont les données sont externalisées en JSON.

```
index.html          →  accueil (hub) — hero + accès aux 4 rubriques
modeles.html        →  les grands modèles + IA vs Agent
outils.html         →  l'annuaire des outils (recherche · filtres · tri)
actualites.html     →  les actualités (carrousel)
lexique.html        →  le vocabulaire de l'IA
assets/theme.css    →  design system partagé (4 thèmes)
assets/site.js      →  thème · nav · curseur · scroll-reveal
assets/annuaire.js  →  chargement des données + rendu
data/*.json         →  données (modeles · outils · actualites · lexique)
theme/gallery.html  →  galerie des 4 thèmes
theme/previews/     →  aperçus des thèmes (images)
```

## Lancer

```bash
# un serveur statique est requis (le fetch des JSON ne marche pas en file://)
python -m http.server 4599
# puis ouvrir http://localhost:4599/
```

## Mettre à jour les données

Tout le contenu vit dans `data/*.json` — éditer un fichier suffit, aucune page à toucher.

---

<div align="center">
<sub>© 2026 ClassAI — Tous droits réservés.</sub>
</div>
