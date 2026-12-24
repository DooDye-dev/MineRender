# MineRender Studio

Site autonome (un seul `index.html`) pour visualiser des items, blocs et entités Minecraft en 3D, avec chargement de **plusieurs mods** via leurs JAR (URL HTTPS avec CORS `*`) et un **mode embed** sans interface.

## Utilisation

- Ouvre `index.html` via un hébergement statique (Neocities, GitHub Pages…).
- Section **Mods** : ajoute un ou plusieurs mods (nom + URL du JAR), puis « Charger les mods ». L'URL Create Fabric est pré-remplie (Modrinth, version exacte utilisée par Create:Astral).
- Section **Objets** : choisis Item/Block/Entity, colle un ID (`create:brass_ingot`, `create:brass_block`, `minecraft:creeper`…), puis « Ajouter ». Les cases Items/Blocs/Entités masquent chaque couche. La liste permet de supprimer un objet.
- Section **Affichage** : couleur de fond, ombre portée, autorotation + vitesse, grille, axes, pixel ratio, vues caméra (iso/face/haut).

## Mode embed

Ajoute `?embed=1` à l'URL pour masquer l'interface et n'afficher que la scène. Le bouton « Copier le lien de la scène » génère une URL avec les mods (`m`), les objets (`i`, `b`, `e`) et `embed=1`, réutilisable en iframe sur un wiki.

## Notes

- Minecraft vanilla figé en 1.18.2 (`AssetLoader.setVersion`).
- Le bundle MineRender V2 est chargé depuis unpkg.
- Le rendu WebGL nécessite un navigateur récent (`AbortSignal.any` : Chrome/Edge 116+, Firefox 124+, Safari 17.4+).
