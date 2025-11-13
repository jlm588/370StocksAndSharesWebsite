import os
import random
from flask import Flask, render_template, Blueprint, jsonify
from flask_cors import CORS
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables from .env file
# load_dotenv()  # Commented out due to parsing error

import sys
import os

# Add the parent directory to the Python path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from flask import Flask, render_template, request, url_for, redirect
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash



# Initialize Flask app
app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///db.sqlite"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SECRET_KEY"] = "supersecretkey"

# Enable CORS for all routes
CORS(app)

# Initialize database and login manager
db = SQLAlchemy(app)
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = "login"

# User model
class Users(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(250), unique=True, nullable=False)
    password = db.Column(db.String(250), nullable=False)

# Create database
with app.app_context():
    db.create_all()

# Load user for Flask-Login
@login_manager.user_loader
def load_user(user_id):
    return Users.query.get(int(user_id))


# Quiz Data
QUIZZES = {
    1: {
        "id": 1,
        "title": "Stock Market Basics",
        "difficulty": "1/5",
        "questions": [
            {
                "id": 1,
                "question": "What is a stock?",
                "answers": ["A bond", "Ownership in a company", "A loan", "A savings account"],
                "correct": 1
            },
            {
                "id": 2,
                "question": "What is a dividend?",
                "answers": ["A tax on stocks", "A payment to shareholders", "A stock split", "A broker fee"],
                "correct": 1
            },
            {
                "id": 3,
                "question": "What does IPO stand for?",
                "answers": ["Initial Public Offering", "Internet Protocol Organization", "Investment Portfolio Option", "Internal Price Output"],
                "correct": 0
            }
        ]
    },
    2: {
        "id": 2,
        "title": "Personal Finance Basics",
        "difficulty": "1/5",
        "questions": [
            {
                "id": 1,
                "question": "What should you do first with your money?",
                "answers": ["Invest it all", "Budget it", "Spend it", "Hide it"],
                "correct": 1
            },
            {
                "id": 2,
                "question": "What is an emergency fund?",
                "answers": ["Money for vacations", "Money for urgent expenses", "Money for shopping", "Money for loans"],
                "correct": 1
            }
        ]
    },
    3: {
        "id": 3,
        "title": "Basic Banking Concepts",
        "difficulty": "1/5",
        "questions": [
            {
                "id": 1,
                "question": "What is interest?",
                "answers": ["A loan fee", "Money earned on savings", "A bank penalty", "A type of stock"],
                "correct": 1
            },
            {
                "id": 2,
                "question": "What is a credit score?",
                "answers": ["Your bank account balance", "A measure of creditworthiness", "Your investment portfolio", "Your savings rate"],
                "correct": 1
            }
        ]
    },
    4: {
        "id": 4,
        "title": "Intermediate Investing Strategies",
        "difficulty": "3/5",
        "questions": [
            {
                "id": 1,
                "question": "What is diversification?",
                "answers": ["Putting all money in one stock", "Spreading investments across different assets", "Trading frequently", "Following market trends"],
                "correct": 1
            },
            {
                "id": 2,
                "question": "What is a bear market?",
                "answers": ["A rising market", "A falling market", "A stable market", "A volatile market"],
                "correct": 1
            }
        ]
    },
    5: {
        "id": 5,
        "title": "Middle Tier Financial Concepts",
        "difficulty": "3/5",
        "questions": [
            {
                "id": 1,
                "question": "What is a derivative?",
                "answers": ["A type of stock", "A financial contract based on underlying asset", "A savings account", "A loan product"],
                "correct": 1
            },
            {
                "id": 2,
                "question": "What is technical analysis?",
                "answers": ["Analyzing company fundamentals", "Analyzing price charts and patterns", "Reading news articles", "Following CEO advice"],
                "correct": 1
            }
        ]
    },
    6: {
        "id": 6,
        "title": "Personal Finance Continued",
        "difficulty": "3/5",
        "questions": [
            {
                "id": 1,
                "question": "What is compound interest?",
                "answers": ["Simple addition of interest", "Interest earning interest over time", "A type of loan", "A bank fee"],
                "correct": 1
            },
            {
                "id": 2,
                "question": "What is asset allocation?",
                "answers": ["Selling assets", "Dividing investments among asset classes", "Buying stocks", "Trading currencies"],
                "correct": 1
            }
        ]
    }
}


api = Blueprint('api', __name__)

@api.route('/financial_tip')
def financial_tip():
    gemini_api_key = os.getenv("GEMINI_API_KEY") or "AIzaSyAPwQkYqvhggwdy6GJkaGsSjaHEBpmDTgg"
    
    if not gemini_api_key:
        return jsonify({
            "error": "Gemini API key not found",
            "tip": "Track your expenses weekly to spot unnecessary spending.",
            "category": "Financial Basics"
        })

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
        })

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

@app.route('/questions/<int:quiz_id>')
def questions(quiz_id):
    quiz = QUIZZES.get(quiz_id)
    if quiz:
        return render_template('questions.html', quiz=quiz, questions=quiz['questions'])
    else:
        return render_template('quiz.html', error="Quiz not found")

@app.route('/achievements')
def achievements():
    return render_template('achievements.html')

# Login route
@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("email")
        password = request.form.get("password")

        user = Users.query.filter_by(username=username).first()

        if user and check_password_hash(user.password, password):
            login_user(user)
            return redirect(url_for("home"))
        else:
            return render_template("login.html", error="Invalid username or password")

    return render_template("login.html")

# Register route
@app.route('/register', methods=["GET", "POST"])
def register():
    if request.method == "POST":
        username = request.form.get("username")
        password = request.form.get("password")

        if Users.query.filter_by(username=username).first():
            return render_template("sign_up.html", error="Username already taken!")

        hashed_password = generate_password_hash(password, method="pbkdf2:sha256")

        new_user = Users(username=username, password=hashed_password)
        db.session.add(new_user)
        db.session.commit()

        return redirect(url_for("login"))
    
    return render_template("register.html")

@app.route('/simulation')
def simulation():
    return render_template('simulation.html')

@app.route('/transaction_history')
def transaction_history():
    return render_template('transaction_history.html')

if __name__ == "__main__":
    app.run(debug=True, port=5001)
