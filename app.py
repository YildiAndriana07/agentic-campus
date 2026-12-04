from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from transformers import AutoTokenizer, AutoModelForSequenceClassification, pipeline
import os

app = Flask(__name__)
CORS(app)

# Load model dan tokenizer (sama seperti di notebook)
print("Loading model...")
model_name = "mdhugol/indonesia-bert-sentiment-classification"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForSequenceClassification.from_pretrained(model_name)

# Buat pipeline
pipe = pipeline("text-classification", model=model, tokenizer=tokenizer)

# Pemetaan label (sesuai notebook)
label_map = {
    'LABEL_0': 'Positif',
    'LABEL_1': 'Netral',
    'LABEL_2': 'Negatif'
}

print("Model siap digunakan!")


@app.route('/')
def home():
    return render_template('index.html')


@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        teks = data.get('text', '').strip()

        if not teks:
            return jsonify({'error': 'Teks tidak boleh kosong'}), 400

        # Batasi panjang teks (opsional, sesuai max token model)
        if len(teks) > 512:
            teks = teks[:512]

        # Prediksi
        hasil = pipe(teks)
        raw_label = hasil[0]['label']
        skor = hasil[0]['score']

        label_terjemahan = label_map.get(raw_label, raw_label)

        return jsonify({
            'sentiment': label_terjemahan,
            'confidence': round(skor, 4),
            'text': teks
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/tokenize', methods=['POST'])
def tokenize():
    """Endpoint tambahan: tokenisasi WordPiece (fitur dari notebook)"""
    try:
        data = request.get_json()
        teks = data.get('text', '').strip()

        if not teks:
            return jsonify({'error': 'Teks tidak boleh kosong'}), 400

        tokens = tokenizer.tokenize(teks)
        return jsonify({'tokens': tokens})

    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)