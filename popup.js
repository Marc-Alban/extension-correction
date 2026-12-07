document.addEventListener('DOMContentLoaded', () => {
    const textInput = document.getElementById('textInput');
    const correctButton = document.getElementById('correctButton');
    const resultDiv = document.getElementById('result');
    const emptyState = document.getElementById('emptyState');

    function showResult(message, state) {
        resultDiv.textContent = message;
        resultDiv.className = 'result' + (state ? ' ' + state : '');
        resultDiv.style.display = 'block';
        emptyState.style.display = 'none';
    }

    correctButton.addEventListener('click', async () => {
        const text = textInput.value.trim();
        if (!text) {
            showResult('Veuillez saisir un texte à corriger.', 'error');
            return;
        }

        correctButton.disabled = true;
        showResult('Correction en cours…');

        try {
            const response = await fetch('https://api.languagetool.org/v2/check', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: `text=${encodeURIComponent(text)}&language=fr&enabledOnly=false`
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            let correctedText = text;

            if (data.matches && data.matches.length > 0) {
                const matches = data.matches.sort((a, b) => b.offset - a.offset);
                for (const match of matches) {
                    if (match.replacements && match.replacements.length > 0) {
                        const replacement = match.replacements[0].value;
                        correctedText = correctedText.substring(0, match.offset) +
                                      replacement +
                                      correctedText.substring(match.offset + match.length);
                    }
                }
            }

            if (correctedText === text) {
                showResult('Aucune correction nécessaire : votre texte semble correct.', 'ok');
            } else {
                showResult(correctedText, 'ok');
            }
        } catch (error) {
            console.error('Erreur lors de la correction:', error);
            showResult('Erreur lors de la correction. Veuillez réessayer.', 'error');
        } finally {
            correctButton.disabled = false;
        }
    });
});
