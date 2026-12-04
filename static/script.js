// Endpoint backend (ubah jika dideploy ke server lain)
const API_BASE = '';  // kosong = same origin

const inputText = document.getElementById('input-text');
const btnAnalyze = document.getElementById('btn-analyze');
const btnTokenize = document.getElementById('btn-tokenize');
const btnClear = document.getElementById('btn-clear');

const loading = document.getElementById('loading');
const resultBox = document.getElementById('result');
const tokenBox = document.getElementById('token-result');
const errorBox = document.getElementById('error-box');
const errorMessage = document.getElementById('error-message');

const sentimentBadge = document.getElementById('sentiment-badge');
const confidenceScore = document.getElementById('confidence-score');
const confidenceBar = document.getElementById('confidence-bar');
const tokenList = document.getElementById('token-list');


function resetUI() {
    loading.classList.add('hidden');
    resultBox.classList.add('hidden');
    tokenBox.classList.add('hidden');
    errorBox.classList.add('hidden');
}


function showError(msg) {
    resetUI();
    errorMessage.textContent = '⚠️ ' + msg;
    errorBox.classList.remove('hidden');
}


async function analyzeSentiment() {
    const teks = inputText.value.trim();
    if (!teks) {
        showError('Silakan masukkan teks ulasan terlebih dahulu.');
        return;
    }

    resetUI();
    loading.classList.remove('hidden');

    try {
        const res = await fetch(API_BASE + '/api/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: teks })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Terjadi kesalahan');

        // Tampilkan hasil
        sentimentBadge.textContent = data.sentiment;
        sentimentBadge.className = 'sentiment-badge';

        const kelas = data.sentiment.toLowerCase();
        if (kelas === 'positif') sentimentBadge.classList.add('badge-positif');
        else if (kelas === 'negatif') sentimentBadge.classList.add('badge-negatif');
        else sentimentBadge.classList.add('badge-netral');

        confidenceScore.textContent = (data.confidence * 100).toFixed(2) + '%';
        confidenceBar.style.width = (data.confidence * 100) + '%';
        
        // UPDATE WARNA PROGRESS BAR (Versi Modern Neon / Glow)
        if (data.sentiment === 'Positif') {
            confidenceBar.style.backgroundColor = '#10b981'; // Emerald
            confidenceBar.style.color = '#10b981'; // Untuk efek box-shadow
        } else if (data.sentiment === 'Negatif') {
            confidenceBar.style.backgroundColor = '#ef4444'; // Red
            confidenceBar.style.color = '#ef4444';
        } else {
            confidenceBar.style.backgroundColor = '#9ca3af'; // Gray
            confidenceBar.style.color = '#9ca3af';
        }

        loading.classList.add('hidden');
        resultBox.classList.remove('hidden');

    } catch (err) {
        showError(err.message);
    }
}


async function showTokens() {
    const teks = inputText.value.trim();
    if (!teks) {
        showError('Silakan masukkan teks terlebih dahulu.');
        return;
    }

    resetUI();
    loading.classList.remove('hidden');

    try {
        const res = await fetch(API_BASE + '/api/tokenize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: teks })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Terjadi kesalahan');

        tokenList.innerHTML = '';
        data.tokens.forEach(tok => {
            const span = document.createElement('span');
            span.className = 'token' + (tok.startsWith('##') ? ' subword' : '');
            span.textContent = tok;
            tokenList.appendChild(span);
        });

        loading.classList.add('hidden');
        tokenBox.classList.remove('hidden');

    } catch (err) {
        showError(err.message);
    }
}


function clearAll() {
    inputText.value = '';
    resetUI();
}


// Event listeners
btnAnalyze.addEventListener('click', analyzeSentiment);
btnTokenize.addEventListener('click', showTokens);
btnClear.addEventListener('click', clearAll);

// Ctrl+Enter untuk analisis cepat
inputText.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        analyzeSentiment();
    }
});