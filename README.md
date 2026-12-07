# Correcteur Intelligent (extension-correction)

Extension Chrome de correction orthographique : sélectionnez du texte sur une page, faites un clic droit puis « Corriger le texte » — le texte sélectionné est remplacé par la version corrigée directement dans la page. Une popup permet aussi de corriger un texte saisi à la main.

La correction s'appuie sur l'API publique [LanguageTool](https://languagetool.org) (français, niveau `picky`).

## Installation

1. Ouvrez `chrome://extensions`
2. Activez le **mode développeur** (coin haut droit)
3. Cliquez sur **Charger l'extension non empaquetée** et sélectionnez le dossier du dépôt
4. L'icône apparaît dans la barre d'outils ; le menu contextuel « Corriger le texte » est actif sur toute sélection

## Fonctionnement

- `background.js` (service worker) : menu contextuel, appel à l'API LanguageTool et injection du script de remplacement dans l'onglet actif
- `content.js` : mémorisation de la sélection et remplacement du texte dans la page
- `popup.html` / `popup.js` : correcteur de saisie manuelle dans la popup

## Permissions demandées

| Permission | Raison |
|---|---|
| `contextMenus` | Ajouter l'entrée « Corriger le texte » au menu clic droit |
| `activeTab` | Lire la sélection et remplacer le texte dans l'onglet courant, uniquement après action de l'utilisateur |
| `scripting` | Injecter `content.js` dans l'onglet actif au moment du clic (aucun script injecté automatiquement) |

Aucun contenu de page n'est envoyé ailleurs qu'à l'API LanguageTool pour la correction ; aucune donnée n'est stockée.

## Licence

MIT — voir [LICENSE](LICENSE).
