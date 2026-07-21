import os
import sys
import logging

if os.environ.get("FLASK_ENV") == "production":
    sys.stdout = open(os.devnull, 'w')
    logging.getLogger('werkzeug').disabled = True

# --- NAYI LINE ADD KI HAI (Emoji Crash Fix ke liye) ---
try: sys.stdout.reconfigure(encoding='utf-8')
except: pass
# ------------------------------------------------------

from flask import Flask, request, jsonify
from flask_cors import CORS 
from huggingface_hub import InferenceClient 
from transformers import pipeline 
from deep_translator import GoogleTranslator
from pymongo import MongoClient
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import pandas as pd
from dotenv import load_dotenv


from groq import Groq 


load_dotenv()

app = Flask(__name__)
CORS(app) 

try:
    client = MongoClient(
        os.getenv("MONGODB_URI"),
        tlsAllowInvalidCertificates=True,
        connectTimeoutMS=30000
    )
    db = client['test'] 
except Exception as e:
    print(f"❌ MongoDB Connection Error: {e}")


print("Loading Sentiment Analyzer (DistilBERT)...")
sentiment_pipeline = pipeline("sentiment-analysis", model="distilbert-base-uncased-finetuned-sst-2-english")

print("Setting up Gemma 3 27B (Hugging Face) for Summary...")
hf_client = InferenceClient(api_key=os.getenv("HF_API_KEY"))

# --- GROQ CLIENT INITIALIZATION ADD KI HAI ---
print("Setting up Llama 3.3 70B (Groq) for Summary...")
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))
# ---------------------------------------------

def translate_to_english(text):
    try:
        t_str = str(text)
        if len(t_str) < 3 or t_str.isnumeric(): return t_str
        return GoogleTranslator(source='auto', target='en').translate(t_str)
    except:
        return str(text)

def generate_gemma_summary(reviews_list):
    if not reviews_list: return "No reviews available."
    try:
        combined = "\n- ".join(reviews_list[:30])
        prompt = f"Read these reviews and write a professional 3-4 line summary paragraph: {combined}"
        
        # --- PURANA HUGGING FACE (GEMMA) CODE (Commented out, NOT DELETED) ---
        # response = hf_client.chat.completions.create(
        #     model="google/gemma-3-27b-it",
        #     messages=[{"role": "user", "content": prompt}],
        #     max_tokens=200
        # )
        # return response.choices[0].message.content.strip()
        # ---------------------------------------------------------------------

        # --- NAYA GROQ CODE ADD KIA HAI ---
        response = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=200
        )
        return response.choices[0].message.content.strip()
        # ----------------------------------

    except Exception as e:
        print(f"⚠️ Gemma/Groq Summary Error: {e}")
        return "AI summary is currently being generated. Check back in a moment."

@app.route('/analyze', methods=['POST'])
@app.route('/analyze-reviews', methods=['POST'])
@app.route('/analyze-live', methods=['POST']) 
def handle_analysis():
    try:
        data = request.json or {}
        reviews = data.get('reviews', [])
        
        if not reviews:
            return jsonify({"success": False, "message": "No reviews found"}), 400

        # --- NAYI LINE ADD KI HAI (Time limit crash se bachne ke liye sirf 15 reviews) ---
        reviews = reviews[:15]
        # ---------------------------------------------------------------------------------

        translated_reviews = []
        pos_count = 0
        
        for r in reviews:
            # 1. Translate
            eng_text = translate_to_english(r)
            translated_reviews.append(eng_text)
            
            
            try:
                result = sentiment_pipeline(eng_text[:512])[0]
                if result['label'] == 'POSITIVE':
                    pos_count += 1
            except Exception as api_err:
                print(f"⚠️ Sentiment Local Pipeline Failed for one review: {api_err}")
                continue 

        overall_score = round((pos_count / len(reviews)) * 100) if reviews else 0
        ai_paragraph = generate_gemma_summary(translated_reviews)

        return jsonify({
            "success": True,
            "summary": {
                "overall_score": overall_score,  
                "summary_text": ai_paragraph,    
                "total_reviews": len(reviews)
            }
        })

    except Exception as e:
        print(f"🔥 Flask Global Error: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route('/api/recommend', methods=['POST'])
@app.route('/api/for-your', methods=['POST'])
def recommend():
    try:
        data = request.json or {}
        p_id = data.get('productId')
        if not p_id: return jsonify({"success": False, "message": "productId missing"}), 400
        
        products = list(db.products.find({}, {"_id": 1, "title": 1, "category": 1}))
        if not products: return jsonify({"success": True, "recommendations": []})
        
        df = pd.DataFrame(products)
        df['clean_cat'] = df['category'].apply(lambda x: " ".join(str(i) for i in x) if isinstance(x, list) else str(x))
        df['features'] = df['title'].fillna('') + " " + df['clean_cat']
        
        tfidf = TfidfVectorizer(stop_words='english')
        tfidf_matrix = tfidf.fit_transform(df['features'])
        cosine_sim = cosine_similarity(tfidf_matrix, tfidf_matrix)
        
        matched = df.index[df['_id'].astype(str) == str(p_id)]
        if len(matched) == 0: return jsonify({"success": True, "recommendations": []})
        
        idx = matched[0]
        sim_scores = sorted(list(enumerate(cosine_sim[idx])), key=lambda x: x[1], reverse=True)
        recs = [str(df['_id'].iloc[i[0]]) for i in sim_scores[1:] if i[1] > 0.05][:10] 
        
        return jsonify({"success": True, "recommendations": recs})
    except Exception as e:
        print(f"❌ Recommend Route Error: {str(e)}")
        return jsonify({"success": False, "error": str(e), "recommendations": []}), 500

# --- NAYI LINE ADD KI HAI (HTML ki jagah hamesha JSON Error bhejne ke liye) ---
@app.errorhandler(Exception)
def handle_exception(e):
    return jsonify({"success": False, "error": str(e), "message": "Global Flask Error Caught"}), 500
# ------------------------------------------------------------------------------

if __name__ == '__main__':
    print("✨ Hybrid Backend is Live on PORT 5000!")
    print("✨ Hybrid Backend is Live! (Local Sentiment + Groq/HF Summary)")
    
   
    
    app.run(host='0.0.0.0', port=5000, debug=True)