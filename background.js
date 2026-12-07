// Création du menu contextuel
chrome.runtime.onInstalled.addListener(() => {
    try {
        chrome.contextMenus.create({
            id: 'correctText',
            title: 'Corriger le texte',
            contexts: ['selection']
        });
    } catch (error) {
        console.error('Erreur lors de la création du menu:', error);
    }
});

// API LanguageTool pour la correction
const LANGUAGETOOL_API = 'https://api.languagetool.org/v2/check';

// Fonction pour préserver la casse d'origine
function preserveCase(original, replacement) {
    if (original === original.toUpperCase()) return replacement.toUpperCase();
    if (original === original.toLowerCase()) return replacement.toLowerCase();
    if (original[0] === original[0].toUpperCase()) {
        return replacement.charAt(0).toUpperCase() + replacement.slice(1).toLowerCase();
    }
    return replacement.toLowerCase();
}

// Fonction de correction de texte
async function correctText(text) {
    try {
        const response = await fetch(LANGUAGETOOL_API, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `text=${encodeURIComponent(text)}&language=fr&enabledOnly=false&level=picky`
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        let correctedText = text;

        // Pas de règle de remplacement locale : toutes les corrections
        // proviennent des suggestions de l'API LanguageTool.
        if (data.matches && data.matches.length > 0) {
            const matches = data.matches.sort((a, b) => b.offset - a.offset);

            for (const match of matches) {
                if (match.replacements && match.replacements.length > 0) {
                    const originalPart = correctedText.substring(match.offset, match.offset + match.length);
                    const replacement = match.replacements[0].value;
                    const preservedCaseReplacement = preserveCase(originalPart, replacement);

                    correctedText = correctedText.substring(0, match.offset) +
                                  preservedCaseReplacement +
                                  correctedText.substring(match.offset + match.length);
                }
            }

            // Correction de la ponctuation française
            correctedText = correctedText
                .replace(/\s*([.,;:!?])/g, '$1')
                .replace(/([.,;:!?])(?=[^\s])/g, '$1 ')
                .replace(/\s+([!?])/g, ' $1');
        }

        return correctedText;
    } catch (error) {
        console.error('Erreur lors de la correction:', error);
        return null;
    }
}

// Action du menu contextuel : correction du texte sélectionné
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    if (info.menuItemId !== 'correctText' || !tab || !tab.id) return;

    const text = (info.selectionText || '').trim();
    if (!text) return;

    const correctedText = await correctText(text);
    if (!correctedText || correctedText === text) return;

    try {
        // Injection à la demande du script de remplacement, limité à l'onglet actif
        await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content.js']
        });
        await chrome.tabs.sendMessage(tab.id, {
            action: 'replaceText',
            originalText: text,
            correctedText: correctedText
        });
    } catch (error) {
        console.error('Erreur lors du remplacement du texte:', error);
    }
});
