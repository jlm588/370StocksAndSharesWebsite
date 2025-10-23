import os
import random
from flask import Flask, render_template, Blueprint, jsonify
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)

api = Blueprint('api', __name__)

@api.route('/financial_tip')
def financial_tip():
    gemini_api_key = os.getenv("GEMINI_API_KEY") or "AIzaSyAPwQkYqvhggwdy6GJkaGsSjaHEBpmDTgg"
    
    if not gemini_api_key:
        return jsonify({
            "error": "Gemini API key not found",
            "tip": "Track your expenses weekly to spot unnecessary spending.",
            "category": "Financial Basics"
        }), 500

    genai.configure(api_key=gemini_api_key)

    # Choose a random financial category
    categories = [
        "Budgeting", "Saving", "Investing", "Debt Management",
        "Retirement Planning", "Credit Management", "Tax Planning",
        "Financial Goals", "Emergency Funds"
    ]
    category = random.choice(categories)
    
    # Include the category in the prompt
    prompt = (
        f"Give me a short financial literacy tip for Canadians about {category}. "
        f"Keep it under 2 sentences and in the style of a fortune cookie."
    )

    try:
        model = genai.GenerativeModel("gemini-2.5-flash-lite")
        response = model.generate_content(prompt)
        tip = response.text.strip() if response and response.text else None

        if not tip:
            raise ValueError("No content returned from Gemini.")

        return jsonify({"tip": tip, "category": category})

    except Exception as e:
        fallback_tips = [
            "Save 10% of every dollar you earn to build financial discipline.",
            "Avoid impulse purchases by waiting 24 hours before buying non-essentials.",
            "Create a monthly budget and review it regularly to stay on track.",
            "Start investing early—time in the market matters more than timing the market.",
            "Pay off credit cards in full each month to avoid interest."
        ]
        return jsonify({
            "tip": random.choice(fallback_tips),
            "category": "Financial Basics",
            "note": f"Fallback tip used because Gemini API failed: {str(e)}"
        }), 500

app.register_blueprint(api, url_prefix='/api')

@app.route('/')
@app.route('/home')
def home():
    return render_template('index.html', app_name='First Web App')

@app.route('/budget')
def budget():
    return render_template('budget.html')

@app.route('/quiz')
def quiz():
    return render_template('quiz.html')

@app.route('/achievements')
def achievements():
    return render_template('achievements.html')

@app.route('/login')
def login():
    return render_template('login.html')

@app.route('/simulation')
def simulation():
    return render_template('simulation.html')

@app.route('/transaction_history')
def transaction_history():
    return render_template('transaction_history.html')

if __name__ == "__main__":
    app.run(debug=True, port=5001)
