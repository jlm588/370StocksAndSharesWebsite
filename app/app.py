import os
import random
import uuid
from datetime import datetime, timedelta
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

# SpendingLimit model
class SpendingLimit(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    userID = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    limitID = db.Column(db.String(250), unique=True, nullable=False)
    category = db.Column(db.String(250), nullable=False)  # e.g., "groceries", "entertainment", "total"
    limitAmount = db.Column(db.Float, nullable=False)
    period = db.Column(db.String(50), default='monthly', nullable=False)  # monthly, weekly, daily
    createdAt = db.Column(db.DateTime, default=db.func.current_timestamp())

    # Relationship to Users
    user = db.relationship('Users', backref='spending_limits')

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
    default_account = Account.query.filter_by(userID=user_id, accountName='Primary Account').first()
    if not default_account:
        default_account = Account(
            userID=user_id,
            accountName='Primary Account',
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

@api.route('/accounts/<int:account_id>', methods=['PATCH'])
@login_required
def update_account(account_id):
    account = Account.query.filter_by(id=account_id, userID=current_user.id).first()
    if not account:
        return jsonify({'error': 'Account not found'}), 404

    data = request.get_json()
    if 'accountName' in data:
        account.accountName = data['accountName']
    if 'balance' in data:
        account.balance = data['balance']
    account.lastUpdated = datetime.now()

    db.session.commit()
    return jsonify({'message': 'Account updated successfully'})

@api.route('/accounts/<int:account_id>', methods=['DELETE'])
@login_required
def delete_account(account_id):
    account = Account.query.filter_by(id=account_id, userID=current_user.id).first()
    if not account:
        return jsonify({'error': 'Account not found'}), 404

    # Check if account has expenses
    expense_count = Expenses.query.filter_by(accountID=account_id).count()
    if expense_count > 0:
        return jsonify({'error': f'Cannot delete account. It has {expense_count} associated expense(s). Please delete or transfer expenses first.'}), 400

    db.session.delete(account)
    db.session.commit()
    return jsonify({'message': 'Account deleted successfully'}), 200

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

    # Check spending limits (only for expenses, not income)
    exceeded_limits = []
    if amount < 0:  # Only check limits for expenses
        category = data.get('category') or None
        exceeded_limits = check_spending_limits(current_user.id, amount, category)

    response_data = {
        'message': 'Expense created successfully',
        'expenseID': expense_id,
        'exceededLimits': exceeded_limits
    }
    
    return jsonify(response_data), 201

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

    # --- Insert all transactions ---
    for tx in transactions:
        expense_id = str(uuid.uuid4())
        try:
            date_processed = datetime.strptime(tx.get('Date', ''), '%Y-%m-%d') if tx.get('Date') else datetime.now()
        except ValueError:
            date_processed = datetime.now()

        # Parse amount and type
        raw_amount = float(tx.get('Amount', 0))
        tx_type_raw = tx.get('Type', 'expense')
        tx_type = tx_type_raw.lower() if tx_type_raw else 'expense'

        # Store expenses as negative, income as positive
        if tx_type == 'expense':
            amount = -abs(raw_amount)
        else:
            amount = abs(raw_amount)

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

    # --- Update account balance ---
    account = Account.query.get(account_id)
    if account:
        account.balance += total_amount
        account.lastUpdated = datetime.now()

    db.session.commit()

    # Check all spending limits after commit
    exceeded_limits = []
    limits = SpendingLimit.query.filter_by(userID=current_user.id).all()
    now = datetime.now()

    for limit in limits:
        # Determine start of current period
        if limit.period == 'daily':
            period_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        elif limit.period == 'weekly':
            period_start = (now - timedelta(days=now.weekday())).replace(hour=0, minute=0, second=0, microsecond=0)
        else:  # monthly
            period_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

        # Get all expenses for this period
        expenses_query = Expenses.query.filter(
            Expenses.userID == current_user.id,
            Expenses.dateProcessed >= period_start,
            Expenses.amount < 0  # Only count expenses
        )

        if limit.category != 'total':
            # For SQLite compatibility, use case-insensitive matching with LIKE
            category_lower = limit.category.lower()
            expenses_query = expenses_query.filter(
                db.func.lower(Expenses.description).like(f"%{category_lower}%")
            )

        expenses = expenses_query.all()
        total_spent = abs(sum(e.amount for e in expenses))

        # Check if limit is reached or exceeded
        if total_spent >= limit.limitAmount:
            exceeded_limits.append({
                "category": limit.category,
                "limitAmount": limit.limitAmount,
                "currentSpent": total_spent,
                "period": limit.period
            })

    # --- Return result ---
    return jsonify({
        "message": f"{created_count} transactions imported successfully.",
        "accountName": account.accountName if account else "Unknown",
        "newBalance": account.balance if account else 0,
        "exceededLimits": exceeded_limits
    }), 201


@api.route('/expenses', methods=['DELETE'])
@login_required
def delete_all_expenses():
    """Delete all expenses for the current user"""
    expenses = Expenses.query.filter_by(userID=current_user.id).all()
    
    # Update account balances by subtracting the amounts
    account_balances = {}
    for expense in expenses:
        if expense.accountID not in account_balances:
            account_balances[expense.accountID] = 0.0
        account_balances[expense.accountID] -= expense.amount
    
    # Update each account's balance
    for account_id, balance_change in account_balances.items():
        account = Account.query.get(account_id)
        if account:
            account.balance += balance_change
            account.lastUpdated = datetime.now()
    
    # Delete all expenses
    deleted_count = len(expenses)
    for expense in expenses:
        db.session.delete(expense)
    
    db.session.commit()
    
    return jsonify({
        'message': f'{deleted_count} expenses deleted successfully'
    }), 200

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

# Helper function to check spending limits
def check_spending_limits(user_id, amount, category=None):
    """Check if adding an expense would exceed any spending limits.
    Returns a list of exceeded limits."""
    from datetime import datetime, timedelta
    
    exceeded_limits = []
    limits = SpendingLimit.query.filter_by(userID=user_id).all()
    
    for limit in limits:
        # Calculate the period start date based on limit period
        now = datetime.now()
        if limit.period == 'daily':
            period_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        elif limit.period == 'weekly':
            days_since_monday = now.weekday()
            period_start = (now - timedelta(days=days_since_monday)).replace(hour=0, minute=0, second=0, microsecond=0)
        else:  # monthly
            period_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        
        # Calculate total spending for this period
        # Only count expenses (negative amounts)
        expenses = Expenses.query.filter(
            Expenses.userID == user_id,
            Expenses.dateProcessed >= period_start,
            Expenses.amount < 0  # Only count expenses, not income
        ).all()
        
        # Filter expenses by category if this is a category-specific limit
        if limit.category != 'total':
            # For category limits, filter by description containing the category name
            expenses = [e for e in expenses if limit.category.lower() in (e.description or '').lower()]
        
        total_spent = abs(sum(e.amount for e in expenses))
        
        # Check if the limit is reached or exceeded
        # Note: The expense has already been committed, so total_spent includes it
        if total_spent >= limit.limitAmount:
            exceeded_limits.append({
                'limitID': limit.limitID,
                'category': limit.category,
                'limitAmount': limit.limitAmount,
                'currentSpent': total_spent,
                'period': limit.period
            })
    
    return exceeded_limits

# SpendingLimit endpoints
@api.route('/spending-limits', methods=['GET'])
@login_required
def get_spending_limits():
    limits = SpendingLimit.query.filter_by(userID=current_user.id).all()
    return jsonify([{
        'id': limit.id,
        'limitID': limit.limitID,
        'category': limit.category,
        'limitAmount': limit.limitAmount,
        'period': limit.period,
        'createdAt': limit.createdAt.isoformat() if limit.createdAt else None
    } for limit in limits])

@api.route('/spending-limits', methods=['POST'])
@login_required
def create_spending_limit():
    data = request.get_json()
    
    # Generate unique limitID
    limit_id = str(uuid.uuid4())
    
    new_limit = SpendingLimit(
        limitID=limit_id,
        userID=current_user.id,
        category=data.get('category', 'total'),
        limitAmount=float(data.get('limitAmount', 0)),
        period=data.get('period', 'monthly')
    )
    db.session.add(new_limit)
    db.session.commit()
    
    return jsonify({'message': 'Spending limit created successfully', 'limitID': limit_id}), 201

@api.route('/spending-limits/<limit_id>', methods=['PATCH'])
@login_required
def update_spending_limit(limit_id):
    limit = SpendingLimit.query.filter_by(limitID=limit_id, userID=current_user.id).first()
    if not limit:
        return jsonify({'error': 'Spending limit not found'}), 404

    data = request.get_json()
    if 'category' in data:
        limit.category = data['category']
    if 'limitAmount' in data:
        limit.limitAmount = float(data['limitAmount'])
    if 'period' in data:
        limit.period = data['period']

    db.session.commit()
    return jsonify({'message': 'Spending limit updated successfully'})

@api.route('/spending-limits/<limit_id>', methods=['DELETE'])
@login_required
def delete_spending_limit(limit_id):
    limit = SpendingLimit.query.filter_by(limitID=limit_id, userID=current_user.id).first()
    if not limit:
        return jsonify({'error': 'Spending limit not found'}), 404
    
    db.session.delete(limit)
    db.session.commit()
    
    return jsonify({'message': 'Spending limit deleted successfully'}), 200

@api.route('/spending-limits/check', methods=['GET'])
@login_required
def check_spending_limits_endpoint():
    """Check all spending limits for the current user and return exceeded ones"""
    exceeded_limits = []
    limits = SpendingLimit.query.filter_by(userID=current_user.id).all()
    now = datetime.now()

    for limit in limits:
        # Determine start of current period
        if limit.period == 'daily':
            period_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        elif limit.period == 'weekly':
            period_start = (now - timedelta(days=now.weekday())).replace(hour=0, minute=0, second=0, microsecond=0)
        else:  # monthly
            period_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

        # Get all expenses for this period
        expenses_query = Expenses.query.filter(
            Expenses.userID == current_user.id,
            Expenses.dateProcessed >= period_start,
            Expenses.amount < 0  # Only count expenses
        )

        if limit.category != 'total':
            category_lower = limit.category.lower()
            expenses_query = expenses_query.filter(
                db.func.lower(Expenses.description).like(f"%{category_lower}%")
            )

        expenses = expenses_query.all()
        total_spent = abs(sum(e.amount for e in expenses))

        # Check if limit is reached or exceeded
        if total_spent >= limit.limitAmount:
            exceeded_limits.append({
                "category": limit.category,
                "limitAmount": limit.limitAmount,
                "currentSpent": total_spent,
                "period": limit.period
            })

    return jsonify({
        "exceededLimits": exceeded_limits
    }), 200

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

@app.route('/register', methods=["GET", "POST"])
def register():
    if request.method == "POST":
        username = request.form.get("email")
        password = request.form.get("password")

        # Check if user exists
        if Users.query.filter_by(username=username).first():
            return render_template("register.html", error="Username already taken!")

        # Create user
        hashed_password = generate_password_hash(password, method="pbkdf2:sha256")
        new_user = Users(username=username, password=hashed_password)
        db.session.add(new_user)
        db.session.commit()

        # Create default account
        default_account = Account(
            userID=new_user.id,
            accountName='Primary Account',
            balance=0.0
        )
        db.session.add(default_account)
        db.session.commit()

        # 🔥 Auto-login the new user
        login_user(new_user)

        # 🔥 Redirect straight to home/index
        return redirect(url_for("home"))

    return render_template("register.html")


@app.route('/simulation')
def simulation():
    return render_template('simulation.html')

@app.route('/transaction_history')
def transaction_history():
    return render_template('transaction_history.html')

if __name__ == "__main__":
    app.run(debug=True, port=5001)
