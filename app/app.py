import os
import random
import uuid
from datetime import datetime
from flask import Flask, render_template, Blueprint, jsonify
from flask_cors import CORS
import google.generativeai as genai
from dotenv import load_dotenv

from massive import RESTClient
from plotly import graph_objects as go
import pandas as pd
from datetime import date, timedelta
from flask import render_template, request
API_KEY = '8040VV40Wx3WLptxkKZlai_DJ2wpezu0'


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

# Account model
class Account(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    userID = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    accountName = db.Column(db.String(250), nullable=False)
    balance = db.Column(db.Float, default=0.0, nullable=False)
    lastUpdated = db.Column(db.DateTime, default=db.func.current_timestamp(), onupdate=db.func.current_timestamp())

    # Relationship to Users
    user = db.relationship('Users', backref='accounts')

# Expenses model (includes both expenses and income)
class Expenses(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    expenseID = db.Column(db.String(250), unique=True, nullable=False)
    userID = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    accountID = db.Column(db.Integer, db.ForeignKey('account.id'), nullable=False)
    description = db.Column(db.String(500), nullable=True)
    amount = db.Column(db.Float, nullable=False)
    dateProcessed = db.Column(db.DateTime, default=db.func.current_timestamp())

    # Relationships
    user = db.relationship('Users', backref='expenses')
    account = db.relationship('Account', backref='expenses')

# Goals model
class Goals(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    userID = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    goalID = db.Column(db.String(250), unique=True, nullable=False)
    goalName = db.Column(db.String(250), nullable=False)
    goalDescription = db.Column(db.String(500), nullable=True)
    target = db.Column(db.Float, nullable=False)
    progress = db.Column(db.Float, default=0.0, nullable=False)

    # Relationship to Users
    user = db.relationship('Users', backref='goals')

# Create database
with app.app_context():
    db.create_all()

# Load user for Flask-Login
@login_manager.user_loader
def load_user(user_id):
    return Users.query.get(int(user_id))


api = Blueprint('api', __name__)

# Budget API Endpoints

# Helper function to get or create default account
def get_or_create_default_account(user_id):
    """Get or create a default account for a user"""
    default_account = Account.query.filter_by(userID=user_id, accountName='Default Account').first()
    if not default_account:
        default_account = Account(
            userID=user_id,
            accountName='Default Account',
            balance=0.0
        )
        db.session.add(default_account)
        db.session.commit()
    return default_account

# Account endpoints
@api.route('/accounts', methods=['GET'])
@login_required
def get_accounts():
    accounts = Account.query.filter_by(userID=current_user.id).all()
    return jsonify([{
        'id': acc.id,
        'accountName': acc.accountName,
        'balance': acc.balance,
        'lastUpdated': acc.lastUpdated.isoformat() if acc.lastUpdated else None
    } for acc in accounts])

@api.route('/accounts', methods=['POST'])
@login_required
def create_account():
    data = request.get_json()
    new_account = Account(
        userID=current_user.id,
        accountName=data.get('accountName'),
        balance=data.get('balance', 0.0)
    )
    db.session.add(new_account)
    db.session.commit()
    return jsonify({'message': 'Account created successfully', 'id': new_account.id}), 201

# Expenses endpoints
@api.route('/expenses', methods=['GET'])
@login_required
def get_expenses():
    expenses = Expenses.query.filter_by(userID=current_user.id).order_by(Expenses.dateProcessed.desc()).all()
    return jsonify([{
        'id': exp.id,
        'expenseID': exp.expenseID,
        'accountName': exp.account.accountName if exp.account else 'Unknown',
        'accountID': exp.accountID,
        'description': exp.description,
        'amount': exp.amount,
        'dateProcessed': exp.dateProcessed.isoformat() if exp.dateProcessed else None
    } for exp in expenses])

@api.route('/expenses', methods=['POST'])
@login_required
def create_expense():
    data = request.get_json()

    # Get account ID (or use default account)
    account_id = data.get('accountID')
    if not account_id:
        default_account = get_or_create_default_account(current_user.id)
        account_id = default_account.id

    # Generate unique expenseID
    expense_id = str(uuid.uuid4())
    amount = float(data.get('amount', 0))

    new_expense = Expenses(
        expenseID=expense_id,
        userID=current_user.id,
        accountID=account_id,
        description=data.get('description'),
        amount=amount,
        dateProcessed=datetime.fromisoformat(data.get('dateProcessed')) if data.get('dateProcessed') else datetime.now()
    )
    db.session.add(new_expense)

    # Update account balance
    account = Account.query.get(account_id)
    if account:
        account.balance += amount
        account.lastUpdated = datetime.now()

    db.session.commit()

    return jsonify({'message': 'Expense created successfully', 'expenseID': expense_id}), 201

@api.route('/expenses/bulk', methods=['POST'])
@login_required
def create_expenses_bulk():
    data = request.get_json()
    transactions = data.get('transactions', [])
    account_id = data.get('accountID')

    # Get or create default account if no account specified
    if not account_id:
        default_account = get_or_create_default_account(current_user.id)
        account_id = default_account.id

    created_count = 0
    total_amount = 0.0

    for tx in transactions:
        expense_id = str(uuid.uuid4())
        try:
            date_processed = datetime.strptime(tx.get('Date', ''), '%Y-%m-%d') if tx.get('Date') else datetime.now()
        except ValueError:
            date_processed = datetime.now()

        amount = float(tx.get('Amount', 0))
        new_expense = Expenses(
            expenseID=expense_id,
            userID=current_user.id,
            accountID=account_id,
            description=tx.get('Name') or tx.get('Description', ''),
            amount=amount,
            dateProcessed=date_processed
        )
        db.session.add(new_expense)
        total_amount += amount
        created_count += 1

    # Update account balance
    account = Account.query.get(account_id)
    if account:
        account.balance += total_amount
        account.lastUpdated = datetime.now()

    db.session.commit()
    return jsonify({
        'message': f'{created_count} expenses created successfully',
        'accountName': account.accountName if account else 'Unknown',
        'newBalance': account.balance if account else 0
    }), 201

# Goals endpoints
@api.route('/goals', methods=['GET'])
@login_required
def get_goals():
    goals = Goals.query.filter_by(userID=current_user.id).all()
    return jsonify([{
        'id': goal.id,
        'goalID': goal.goalID,
        'goalName': goal.goalName,
        'goalDescription': goal.goalDescription,
        'target': goal.target,
        'progress': goal.progress
    } for goal in goals])

@api.route('/goals', methods=['POST'])
@login_required
def create_goal():
    data = request.get_json()

    # Generate unique goalID
    goal_id = str(uuid.uuid4())

    new_goal = Goals(
        goalID=goal_id,
        userID=current_user.id,
        goalName=data.get('goalName'),
        goalDescription=data.get('goalDescription', ''),
        target=data.get('target'),
        progress=data.get('progress', 0.0)
    )
    db.session.add(new_goal)
    db.session.commit()

    return jsonify({'message': 'Goal created successfully', 'goalID': goal_id}), 201

@api.route('/goals/<goal_id>', methods=['PATCH'])
@login_required
def update_goal(goal_id):
    goal = Goals.query.filter_by(goalID=goal_id, userID=current_user.id).first()
    if not goal:
        return jsonify({'error': 'Goal not found'}), 404

    data = request.get_json()
    if 'progress' in data:
        goal.progress = data['progress']
    if 'target' in data:
        goal.target = data['target']
    if 'goalName' in data:
        goal.goalName = data['goalName']
    if 'goalDescription' in data:
        goal.goalDescription = data['goalDescription']

    db.session.commit()
    return jsonify({'message': 'Goal updated successfully'})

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

@app.route('/portfolio')
def portfolio():
    return render_template('portfolio.html')

@app.route('/questions')
def questions():
    return render_template('questions.html')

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
        username = request.form.get("email")
        password = request.form.get("password")

        if Users.query.filter_by(username=username).first():
            return render_template("register.html", error="Username already taken!")

        hashed_password = generate_password_hash(password, method="pbkdf2:sha256")

        new_user = Users(username=username, password=hashed_password)
        db.session.add(new_user)
        db.session.commit()

        # Create default account for new user
        default_account = Account(
            userID=new_user.id,
            accountName='Default Account',
            balance=0.0
        )
        db.session.add(default_account)
        db.session.commit()

        return redirect(url_for("login"))

    return render_template("register.html")

@app.route('/simulation')
def simulation():
    return render_template('simulation.html')

@app.route('/transaction_history')
def transaction_history():
    return render_template('transaction_history.html')

@app.route('/portfolio_tip')
def portfolio_tip():
    gemini_api_key = os.getenv("GEMINI_API_KEY") or "AIzaSyAPwQkYqvhggwdy6GJkaGsSjaHEBpmDTgg"
    symbol = request.args.get("symbol", "AAPL")

    if not gemini_api_key:
        return jsonify({
            "error": "Gemini API key not found",
            "tip": "Generate Stock Insights to make informed investment decisions.",
            "category": "Stock Market"
        })

    genai.configure(api_key=gemini_api_key)
    # Choose a random financial category
    categories = [
  "Price Performance",
  "Volatility",
  "Market Capitalization",
  "Earnings Growth",
  "Revenue Growth",
  "Profitability",
  "Valuation Ratios",
  "Dividend History",
  "Analyst Ratings",
  "Trading Volume",
  "52-Week Range",
  "Sector Performance"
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
        "Markets move in cycles—patience and consistency often outperform short-term reactions.",
        "Diversification is the closest thing to a free lunch in investing.",
        "Over the long run, staying invested usually beats trying to time the market.",
        "Volatility is normal—focus on trends, not temporary swings.",
        "Compounding returns turn small, steady gains into significant wealth over time.",
        "Strong fundamentals matter more than daily price movements.",
        "Reinvesting dividends accelerates portfolio growth over decades.",
        "Every market correction has been followed by recovery—discipline pays off.",
        "Keep your investment costs low; fees compound just like returns do.",
        "Emotions are the biggest risk factor—invest with logic, not fear or greed."
        ]

        return jsonify({
            "tip": random.choice(fallback_tips),
            "category": "Financial Basics",
            "note": f"Fallback tip used because Gemini API failed: {str(e)}"
        })



# Run the app
if __name__ == "__main__":
    app.run(debug=True, port=5001)
