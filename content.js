// Vérifie si le script est déjà chargé
if (!window.correctorScriptLoaded) {
    window.correctorScriptLoaded = true;

    // Variable pour stocker la dernière sélection
    let lastSelection = null;

    // Écoute la sélection de texte
    document.addEventListener('mouseup', function() {
        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            lastSelection = {
                text: selection.toString().trim(),
                range: selection.getRangeAt(0).cloneRange()
            };
        }
    });

    // Écoute les messages du background script
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'replaceText' && lastSelection) {
            try {
                // Vérifie que le texte sélectionné correspond au texte à corriger
                if (lastSelection.text === request.originalText) {
                    // Crée un nouveau nœud de texte avec le texte corrigé
                    const newText = document.createTextNode(request.correctedText);

                    // Remplace le texte sélectionné par le texte corrigé
                    const range = lastSelection.range;
                    range.deleteContents();
                    range.insertNode(newText);

                    // Réinitialise la sélection
                    window.getSelection().removeAllRanges();
                    lastSelection = null;

                    sendResponse({ success: true });
                }
            } catch (error) {
                console.error('Erreur lors du remplacement du texte:', error);
                sendResponse({ success: false, error: error.message });
            }
        }
        return true;
    });
}
