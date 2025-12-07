import os
import random
import uuid
import json
from datetime import datetime, timedelta
from flask import Flask, render_template, Blueprint, jsonify
from flask_cors import CORS
import google.generativeai as genai
from dotenv import load_dotenv
from sqlalchemy import case, inspect, text, or_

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
app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL", "sqlite:///db.sqlite")
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "supersecretkey")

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
    category = db.Column(db.String(250), default='Uncategorized')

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
    accountID = db.Column(db.Integer, db.ForeignKey('account.id'), nullable=True)

    # Relationships
    user = db.relationship('Users', backref='goals')
    account = db.relationship('Account', backref='goals')

# SpendingLimit model
class SpendingLimit(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    userID = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    limitID = db.Column(db.String(250), unique=True, nullable=False)
    category = db.Column(db.String(250), nullable=False)  # e.g., "groceries", "entertainment", "total"
    limitAmount = db.Column(db.Float, nullable=False)
    period = db.Column(db.String(50), default='month', nullable=False)  # monthly, weekly, daily
    createdAt = db.Column(db.DateTime, default=db.func.current_timestamp())

    # Relationship to Users
    user = db.relationship('Users', backref='spending_limits')

# Watchlist - items model
class WatchlistItem(db.Model):
    __tablename__ = "watchlist_items"

    id = db.Column(db.Integer, primary_key=True)  # unique row ID
    symbol = db.Column(db.String(10), nullable=False)
    results = db.Column(db.Text)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    user = db.relationship("Users", backref=db.backref("watchlist_items", lazy=True))


class UploadedFile(db.Model):
    __table_args__ = (
        db.UniqueConstraint('userID', 'fileHash', name='uq_user_filehash'),
    )

    id = db.Column(db.Integer, primary_key=True)
    userID = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    fileName = db.Column(db.String(255), nullable=True)
    fileHash = db.Column(db.String(128), nullable=False)
    uploadedAt = db.Column(db.DateTime, default=db.func.current_timestamp())

    user = db.relationship('Users', backref='uploaded_files')

# Create database and ensure legacy tables have new columns
def ensure_expense_category_column():
    inspector = inspect(db.engine)
    column_names = [col['name'] for col in inspector.get_columns('expenses')]
    if 'category' not in column_names:
        with db.engine.connect() as connection:
            connection.execute(
                text('ALTER TABLE expenses ADD COLUMN category VARCHAR(250) DEFAULT "Uncategorized"')
            )


def normalize_limit_period(period):
    """Normalize various period labels to standard values."""
    if not period:
        return 'month'
    period = period.lower()
    if period in ('day', 'daily'):
        return 'day'
    if period in ('week', 'weekly'):
        return 'week'
    return 'month'


def get_period_start_for_limit(period):
    """Return datetime representing the start of the current limit period."""
    period = normalize_limit_period(period)
    now = datetime.now()
    if period == 'day':
        return now.replace(hour=0, minute=0, second=0, microsecond=0)
    if period == 'week':
        start_of_week = now - timedelta(days=now.weekday())
        return start_of_week.replace(hour=0, minute=0, second=0, microsecond=0)
    # month
    return now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)


def calculate_limit_usage(limit, user_id):
    """Return (total_spent, percent_used) for a limit."""
    period_start = get_period_start_for_limit(limit.period)
    expenses_query = Expenses.query.filter(
        Expenses.userID == user_id,
        Expenses.amount < 0,
        Expenses.dateProcessed >= period_start
    )

    limit_category = (limit.category or 'total').lower()
    if limit_category != 'total':
        category_lower = limit_category
        like_pattern = f"%{category_lower}%"
        expenses_query = expenses_query.filter(
            or_(
                db.func.lower(Expenses.category).like(like_pattern),
                db.func.lower(Expenses.description).like(like_pattern)
            )
        )

    expenses = expenses_query.all()
    total_spent = abs(sum(exp.amount for exp in expenses))
    percent_used = (total_spent / limit.limitAmount * 100) if limit.limitAmount else 0.0
    return total_spent, percent_used

def ensure_watchlist_user_id_column():
    inspector = inspect(db.engine)
    column_names = [col['name'] for col in inspector.get_columns('watchlist_items')]
    if 'user_id' not in column_names:
        with db.engine.connect() as connection:
            connection.execute(
            text(
            'ALTER TABLE watchlist_items '
            'ADD COLUMN user_id INTEGER REFERENCES users(id) NOT NULL DEFAULT 1'
        )
    )

def ensure_goals_account_id_column():
    """Ensure the goals table has an accountID column for linking goals to accounts."""
    inspector = inspect(db.engine)
    try:
        column_names = [col['name'] for col in inspector.get_columns('goals')]
        if 'accountID' not in column_names:
            with db.engine.connect() as connection:
                connection.execute(
                    text('ALTER TABLE goals ADD COLUMN accountID INTEGER REFERENCES account(id)')
                )
                connection.commit()
    except Exception as e:
        # Table might not exist yet, which is fine - db.create_all() will handle it
        pass


with app.app_context():
    db.create_all()
    ensure_expense_category_column()
    ensure_watchlist_user_id_column()
    ensure_goals_account_id_column()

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

def is_investment_transaction(category, description):
    """Check if a transaction is an investment transaction based on category or description."""
    if not category and not description:
        return False
    
    investment_keywords = ['investment', 'invest', 'stock', 'stocks', 'portfolio', 'trading', 
                          'mutual fund', 'etf', 'bond', 'bonds', 'securities', 'equity', 
                          'equities', 'dividend', 'capital gains', 'contribution']
    
    category_lower = (category or '').lower()
    description_lower = (description or '').lower()
    
    for keyword in investment_keywords:
        if keyword in category_lower or keyword in description_lower:
            return True
    
    return False

def extract_investment_account_name(transaction_name, category):
    """Extract the investment account name from a transaction name.
    Examples: 'Mutual Fund Contribution' -> 'Mutual Fund', 'ETF Investment' -> 'ETF'"""
    if not transaction_name:
        return None
    
    # Remove common suffixes that indicate it's a transaction type
    name_lower = transaction_name.lower()
    suffixes_to_remove = [' contribution', ' investment', ' purchase', ' deposit', ' transfer', ' payment']
    
    account_name = transaction_name
    for suffix in suffixes_to_remove:
        if name_lower.endswith(suffix):
            account_name = transaction_name[:-len(suffix)].strip()
            break
    
    # If no suffix found, try using the category if it looks like an account name
    if account_name == transaction_name and category:
        category_lower = category.lower()
        # If category is a generic investment term, use the transaction name
        generic_terms = ['investment', 'invest', 'stocks', 'equities', 'bonds']
        if not any(term in category_lower for term in generic_terms):
            account_name = category
    
    return account_name.strip() if account_name else None

def find_or_create_investment_account(user_id, account_name):
    """Find an existing investment account by name, or create a new one if it doesn't exist."""
    if not account_name:
        return None
    
    # Try to find existing account with this name
    account = Account.query.filter_by(
        userID=user_id,
        accountName=account_name
    ).first()
    
    if account:
        return account
    
    # Create new investment account
    new_account = Account(
        userID=user_id,
        accountName=account_name,
        balance=0.0
    )
    db.session.add(new_account)
    db.session.flush()  # Flush to get the ID without committing
    return new_account

def update_investment_goals(user_id, account_id, amount):
    """Update investment goals that match the account when an investment transaction is found.
    Increases goal progress by the contribution amount (positive amounts)."""
    # Only update goals for positive amounts (investment contributions)
    if amount <= 0:
        return
    
    # Find all investment goals for this user that match the account
    matching_goals = Goals.query.filter_by(
        userID=user_id,
        accountID=account_id
    ).all()
    
    # Update progress for each matching goal by the contribution amount
    for goal in matching_goals:
        goal.progress = max(goal.progress + amount, 0.0)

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
        'dateProcessed': exp.dateProcessed.isoformat() if exp.dateProcessed else None,
        'category': exp.category or 'Uncategorized'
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
    category = data.get('category') or 'Uncategorized'
    description = data.get('description')

    new_expense = Expenses(
        expenseID=expense_id,
        userID=current_user.id,
        accountID=account_id,
        description=description,
        amount=amount,
        dateProcessed=datetime.fromisoformat(data.get('dateProcessed')) if data.get('dateProcessed') else datetime.now(),
        category=category
    )
    db.session.add(new_expense)

    # Update account balance
    account = Account.query.get(account_id)
    if account:
        account.balance += amount
        account.lastUpdated = datetime.now()

    # Check if this is an investment transaction and update matching goals
    if is_investment_transaction(category, description):
        update_investment_goals(current_user.id, account_id, amount)

    db.session.commit()

    # Check spending limits (only for expenses, not income)
    exceeded_limits = []
    if amount < 0:  # Only check limits for expenses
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
    data = request.get_json() or {}
    transactions = data.get('transactions', [])
    account_id = data.get('accountID')
    file_hash = data.get('fileHash')
    file_name = data.get('fileName')

    if not isinstance(transactions, list):
        return jsonify({"error": "transactions must be a list"}), 400

    # Get or create default account if no account specified
    if not account_id:
        default_account = get_or_create_default_account(current_user.id)
        account_id = default_account.id

    # Detect duplicate uploads by hash if provided
    # COMMENTED OUT: Allow users to upload the same file multiple times
    # if file_hash:
    #     existing_upload = UploadedFile.query.filter_by(userID=current_user.id, fileHash=file_hash).first()
    #     if existing_upload:
    #         return jsonify({
    #             "error": "This file has already been imported.",
    #             "uploadedAt": existing_upload.uploadedAt.isoformat() if existing_upload.uploadedAt else None,
    #             "fileName": existing_upload.fileName
    #         }), 409

    created_count = 0
    total_amount = 0.0
    primary_account = Account.query.get(account_id)

    # --- Insert all transactions ---
    for index, tx in enumerate(transactions, start=1):
        if not isinstance(tx, dict):
            db.session.rollback()
            return jsonify({"error": f"Transaction #{index} is not an object."}), 400
        
        date_value = tx.get('Date')
        if date_value:
            try:
                date_processed = datetime.strptime(date_value, '%Y-%m-%d')
            except ValueError:
                db.session.rollback()
                return jsonify({"error": f"Invalid date in transaction #{index}. Use YYYY-MM-DD."}), 400
        else:
            date_processed = datetime.now()

        # Parse amount and type
        try:
            raw_amount = float(tx.get('Amount', 0))
        except (TypeError, ValueError):
            db.session.rollback()
            return jsonify({"error": f"Invalid amount in transaction #{index}."}), 400
        tx_type_raw = tx.get('Type', 'expense')
        tx_type = tx_type_raw.lower() if tx_type_raw else 'expense'

        # Store expenses as negative, income as positive
        if tx_type == 'expense':
            amount = -abs(raw_amount)
        else:
            amount = abs(raw_amount)

        transaction_name = tx.get('Name') or tx.get('Description') or 'Unnamed'
        category = tx.get('Category') or transaction_name or tx.get('Type', '').title() or 'Uncategorized'

        # Check if this is an investment transaction
        if is_investment_transaction(category, transaction_name) and amount < 0:
            # Investment transaction: expense from primary account, contribution to investment account
            # Extract investment account name from transaction
            investment_account_name = extract_investment_account_name(transaction_name, category)
            
            if investment_account_name:
                # Find or create the investment account
                investment_account = find_or_create_investment_account(current_user.id, investment_account_name)
                
                if investment_account:
                    # Create expense in primary account (negative amount - money leaving)
                    expense_id = str(uuid.uuid4())
                    primary_expense = Expenses(
                        expenseID=expense_id,
                        userID=current_user.id,
                        accountID=account_id,
                        description=transaction_name,
                        amount=amount,  # Negative amount (expense from primary)
                        dateProcessed=date_processed,
                        category=category
                    )
                    db.session.add(primary_expense)
                    total_amount += amount  # Subtract from primary account
                    created_count += 1
                    
                    # Create contribution in investment account (positive amount - money coming in)
                    contribution_id = str(uuid.uuid4())
                    contribution_amount = abs(raw_amount)  # Positive amount for investment account
                    investment_expense = Expenses(
                        expenseID=contribution_id,
                        userID=current_user.id,
                        accountID=investment_account.id,
                        description=f"Contribution: {transaction_name}",
                        amount=contribution_amount,  # Positive amount (contribution to investment)
                        dateProcessed=date_processed,
                        category=category
                    )
                    db.session.add(investment_expense)
                    investment_account.balance += contribution_amount  # Add to investment account balance
                    investment_account.lastUpdated = datetime.now()
                    created_count += 1
                    
                    # Update goals linked to the investment account
                    update_investment_goals(current_user.id, investment_account.id, contribution_amount)
                else:
                    # Fallback: create as regular expense if investment account creation fails
                    expense_id = str(uuid.uuid4())
                    new_expense = Expenses(
                        expenseID=expense_id,
                        userID=current_user.id,
                        accountID=account_id,
                        description=transaction_name,
                        amount=amount,
                        dateProcessed=date_processed,
                        category=category
                    )
                    db.session.add(new_expense)
                    total_amount += amount
                    created_count += 1
            else:
                # Could not extract account name, create as regular expense
                expense_id = str(uuid.uuid4())
                new_expense = Expenses(
                    expenseID=expense_id,
                    userID=current_user.id,
                    accountID=account_id,
                    description=transaction_name,
                    amount=amount,
                    dateProcessed=date_processed,
                    category=category
                )
                db.session.add(new_expense)
                total_amount += amount
                created_count += 1
        else:
            # Regular transaction (non-investment or income)
            expense_id = str(uuid.uuid4())
            new_expense = Expenses(
                expenseID=expense_id,
                userID=current_user.id,
                accountID=account_id,
                description=transaction_name,
                amount=amount,
                dateProcessed=date_processed,
                category=category
            )
            db.session.add(new_expense)
            total_amount += amount
            created_count += 1

    # --- Update primary account balance ---
    if primary_account:
        primary_account.balance += total_amount
        primary_account.lastUpdated = datetime.now()

    db.session.commit()

    if file_hash:
        upload_record = UploadedFile(
            userID=current_user.id,
            fileName=file_name or 'Uploaded CSV',
            fileHash=file_hash
        )
        db.session.add(upload_record)
        db.session.commit()

    # Check all spending limits after commit
    exceeded_limits = []
    limits = SpendingLimit.query.filter_by(userID=current_user.id).all()

    for limit in limits:
        current_spent, percent_used = calculate_limit_usage(limit, current_user.id)
        if current_spent >= limit.limitAmount:
            exceeded_limits.append({
                "category": limit.category,
                "limitAmount": limit.limitAmount,
                "currentSpent": current_spent,
                "period": limit.period,
                "percentUsed": percent_used
            })

    # --- Return result ---
    return jsonify({
        "message": f"{created_count} transactions imported successfully.",
        "accountName": primary_account.accountName if primary_account else "Unknown",
        "newBalance": primary_account.balance if primary_account else 0,
        "exceededLimits": exceeded_limits
    }), 201

@api.route('/expenses/<int:expense_id>', methods=['PATCH'])
@login_required
def update_expense(expense_id):
    expense = Expenses.query.filter_by(id=expense_id, userID=current_user.id).first()
    if not expense:
        return jsonify({'error': 'Expense not found'}), 404

    data = request.get_json() or {}
    previous_amount = expense.amount

    if 'description' in data:
        expense.description = data['description']
    if 'category' in data:
        expense.category = data['category'] or 'Uncategorized'
    if 'dateProcessed' in data:
        try:
            expense.dateProcessed = datetime.fromisoformat(data['dateProcessed'])
        except (TypeError, ValueError):
            return jsonify({'error': 'Invalid date formata. Use ISO 8601.'}), 400
    if 'amount' in data:
        try:
            new_amount = float(data['amount'])
        except (TypeError, ValueError):
            return jsonify({'error': 'Amount must be a number.'}), 400
        expense.amount = new_amount
        amount_delta = new_amount - previous_amount
        account = expense.account
        if account:
            account.balance += amount_delta
            account.lastUpdated = datetime.now()

    db.session.commit()

    return jsonify({
        'message': 'Expense updated successfully',
        'expense': {
            'id': expense.id,
            'description': expense.description,
            'amount': expense.amount,
            'category': expense.category,
            'dateProcessed': expense.dateProcessed.isoformat() if expense.dateProcessed else None
        }
    }), 200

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

@api.route('/expenses/summary/monthly', methods=['GET'])
@login_required
def monthly_expense_summary():
    """Return monthly totals for income and expenses for the current user."""
    try:
        months = int(request.args.get('months', 6))
    except ValueError:
        months = 6
    months = max(1, min(months, 24))

    now = datetime.now()
    current_month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    # Determine earliest month start to include
    earliest_month_start = current_month_start
    for _ in range(months - 1):
        earliest_month_start = (earliest_month_start - timedelta(days=1)).replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    results = db.session.query(
        db.func.strftime('%Y-%m', Expenses.dateProcessed).label('year_month'),
        db.func.sum(case((Expenses.amount >= 0, Expenses.amount), else_=0)).label('income_total'),
        db.func.sum(case((Expenses.amount < 0, Expenses.amount), else_=0)).label('expense_total')
    ).filter(
        Expenses.userID == current_user.id,
        Expenses.dateProcessed >= earliest_month_start
    ).group_by('year_month').order_by('year_month').all()

    summary_map = {row.year_month: row for row in results}

    month_labels = []
    month_cursor = earliest_month_start
    for _ in range(months):
        month_key = month_cursor.strftime('%Y-%m')
        row = summary_map.get(month_key)
        income = float(row.income_total) if row and row.income_total else 0.0
        expenses = abs(float(row.expense_total)) if row and row.expense_total else 0.0
        month_labels.append({
            'monthKey': month_key,
            'monthLabel': month_cursor.strftime('%b %Y'),
            'income': income,
            'expenses': expenses
        })
        # Move to next month
        next_month = (month_cursor + timedelta(days=32)).replace(day=1)
        month_cursor = next_month

    return jsonify(month_labels), 200

@api.route('/expenses/summary/categories', methods=['GET'])
@login_required
def category_expense_summary():
    """Return total spending per category for a specific month (default: current)."""
    month_param = request.args.get('month')
    if month_param:
        try:
            reference_date = datetime.strptime(f"{month_param}-01", '%Y-%m-%d')
        except ValueError:
            return jsonify({'error': 'month must be in YYYY-MM format'}), 400
    else:
        reference_date = datetime.now()

    start_of_month = reference_date.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    next_month = (start_of_month + timedelta(days=32)).replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    results = db.session.query(
        (Expenses.category).label('category'),
        db.func.sum(Expenses.amount).label('total')
    ).filter(
        Expenses.userID == current_user.id,
        Expenses.amount < 0,
        Expenses.dateProcessed >= start_of_month,
        Expenses.dateProcessed < next_month
    ).group_by(Expenses.category).all()

    summary = []
    for row in results:
        category = row.category or 'Uncategorized'
        amount = abs(float(row.total)) if row.total else 0.0
        summary.append({
            'category': category,
            'amount': amount
        })

    if not summary:
        summary.append({'category': 'No expenses', 'amount': 0})

    return jsonify(summary), 200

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
        'progress': goal.progress,
        'accountID': goal.accountID
    } for goal in goals])

@api.route('/goals', methods=['POST'])
@login_required
def create_goal():
    data = request.get_json()

    # Generate unique goalID
    goal_id = str(uuid.uuid4())
    
    # Get accountID if provided (optional for backward compatibility)
    account_id = data.get('accountID')
    if account_id:
        # Verify the account belongs to the user
        account = Account.query.filter_by(id=account_id, userID=current_user.id).first()
        if not account:
            return jsonify({'error': 'Account not found or does not belong to user'}), 404

    new_goal = Goals(
        goalID=goal_id,
        userID=current_user.id,
        goalName=data.get('goalName'),
        goalDescription=data.get('goalDescription', ''),
        target=data.get('target'),
        progress=data.get('progress', 0.0),
        accountID=account_id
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
    if 'accountID' in data:
        account_id = data['accountID']
        if account_id:
            # Verify the account belongs to the user
            account = Account.query.filter_by(id=account_id, userID=current_user.id).first()
            if not account:
                return jsonify({'error': 'Account not found or does not belong to user'}), 404
        goal.accountID = account_id

    db.session.commit()
    return jsonify({'message': 'Goal updated successfully'})

@api.route('/goals/<goal_id>', methods=['DELETE'])
@login_required
def delete_goal(goal_id):
    goal = Goals.query.filter_by(goalID=goal_id, userID=current_user.id).first()
    if not goal:
        return jsonify({'error': 'Goal not found'}), 404

    db.session.delete(goal)
    db.session.commit()
    return jsonify({'message': 'Goal deleted successfully'}), 200


@api.route('/goals/<goal_id>/contributions', methods=['POST'])
@login_required
def goal_contribution(goal_id):
    goal = Goals.query.filter_by(goalID=goal_id, userID=current_user.id).first()
    if not goal:
        return jsonify({'error': 'Goal not found'}), 404

    data = request.get_json() or {}
    try:
        amount = float(data.get('amount', 0))
    except (TypeError, ValueError):
        return jsonify({'error': 'Amount must be a valid number'}), 400

    if amount <= 0:
        return jsonify({'error': 'Amount must be greater than 0'}), 400

    action = (data.get('action') or 'add').lower()
    if action == 'remove':
        amount = -abs(amount)
    else:
        amount = abs(amount)

    goal.progress = max(goal.progress + amount, 0.0)
    db.session.commit()

    celebrate = goal.target > 0 and goal.progress >= goal.target

    return jsonify({
        'message': 'Goal updated successfully',
        'goal': {
            'goalID': goal.goalID,
            'goalName': goal.goalName,
            'target': goal.target,
            'progress': goal.progress
        },
        'celebrate': celebrate
    }), 200

# Helper function to check spending limits
def check_spending_limits(user_id, amount, category=None):
    """Check if adding an expense would exceed any spending limits.
    Returns a list of exceeded limits."""
    exceeded_limits = []
    limits = SpendingLimit.query.filter_by(userID=user_id).all()
    
    for limit in limits:
        current_spent, percent_used = calculate_limit_usage(limit, user_id)
        if current_spent >= limit.limitAmount:
            exceeded_limits.append({
                'limitID': limit.limitID,
                'category': limit.category,
                'limitAmount': limit.limitAmount,
                'currentSpent': current_spent,
                'period': limit.period,
                'percentUsed': percent_used
            })
    
    return exceeded_limits

# SpendingLimit endpoints
@api.route('/spending-limits', methods=['GET'])
@login_required
def get_spending_limits():
    limits = SpendingLimit.query.filter_by(userID=current_user.id).all()
    limit_data = []
    for limit in limits:
        current_spent, percent_used = calculate_limit_usage(limit, current_user.id)
        limit_data.append({
            'id': limit.id,
            'limitID': limit.limitID,
            'category': limit.category,
            'limitAmount': limit.limitAmount,
            'period': limit.period,
            'createdAt': limit.createdAt.isoformat() if limit.createdAt else None,
            'currentSpent': current_spent,
            'percentUsed': percent_used
        })
    return jsonify(limit_data)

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
        period=data.get('period', 'month')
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
    limits = SpendingLimit.query.filter_by(userID=current_user.id).all()
    exceeded_limits = []

    for limit in limits:
        current_spent, percent_used = calculate_limit_usage(limit, current_user.id)
        if current_spent >= limit.limitAmount:
            exceeded_limits.append({
                "category": limit.category,
                "limitAmount": limit.limitAmount,
                "currentSpent": current_spent,
                "period": limit.period,
                "percentUsed": percent_used
            })

    return jsonify({"exceededLimits": exceeded_limits}), 200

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

# Watchlist Database routing

@api.route('/stock_tip/<string:symbol>')
def stock_tip(symbol):
    gemini_api_key = os.getenv("GEMINI_API_KEY") or "AIzaSyAPwQkYqvhggwdy6GJkaGsSjaHEBpmDTgg"
    if not gemini_api_key:
        return jsonify({
            "error": "Gemini API key not found",
            "tip": "Don't force a trade for fear of missing out. There will always be another",
            "category": "Price Movement"
        })
    genai.configure(api_key=gemini_api_key)
    
    categories = ["Price Movement","Volatility","Market Cap",
            "P/E Ratio","Dividend Yield","52-Week Range",
            "Trading Volume","EPS","Analyst Rating",
            "Revenue Growth"]
    category = random.choice(categories)
    prompt = (
        f"Give me a short stock tip about the stock {symbol} in the context of {category}, that a beginner investor would understand."
        f"About a paragraph long (4-5 sentences), and end with whether it is a buy or sell based on its performance in {category}."
        f"If relevant, use SMA20 SMA50 and SMA200 technical indicators in your analysis."
        f"Do not explain the terminology used first, explain the analysis using the category chose, and how it affects the stock price, and then explain the term."
        f"Do not mention any disclaimers about not being a financial advisor. If you feel uncomfortable, mention general stock market advice instead."
        f"Make it concise and informative and to the point."
        f"do not use bold text."
        # f"Very important: if using bold or italic text, use markdown formatting. ie. <i>italic</i> or <b>bold</b>. DO NOT USE ** OR __ FOR FORMATTING."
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
        "A rising stock price doesn't always mean strong fundamentals—look for steady movement over sudden spikes.",
        "Short-term price dips can be normal market noise; focus on long-term trends rather than daily swings.",
        "Consistent upward price movement with strong volume often signals healthy investor confidence.",
        "Avoid chasing a stock just because it's skyrocketing—rapid jumps can be followed by just-as-rapid corrections.",
        "A stock that moves sideways for a while can be building strength before a potential breakout."
        ]
        
        return jsonify({
            "tip": random.choice(fallback_tips),
            "category": "Financial Basics",
            "note": f"Fallback tip used because Gemini API failed: {str(e)}"
        })

@api.route("/add_stock", methods=["POST"])
@login_required
def add_stock():
    data = request.get_json()
    stock_name = data["stock_name"]
    stock_data = data.get("stock_data")
    print("user_id = " + str(current_user.id))
    user_id = current_user.id
    new_stock = WatchlistItem(symbol=stock_name, results=json.dumps(stock_data), user_id=user_id)
    db.session.add(new_stock)
    db.session.commit()
    return jsonify({"success": True, "message": f"{stock_name} added"}), 201

@api.route("/get_stocks", methods=["GET"])
@login_required
def get_stock():
    user_id = current_user.id
    stocks = WatchlistItem.query.filter_by(user_id=user_id).all()

    stock_list = []
    for s in stocks:
        if s is None:  # skip any None entries
            continue

        # Deserialize JSON string back to Python list
        try:
            stock_data = json.loads(s.results) if s.results else []
        except json.JSONDecodeError:
            stock_data = []

        stock_list.append({
            "stock_name": s.symbol,
            "stock_data": stock_data
        })

    print(f"Loading stocks for user_id={user_id}: {stock_list}")
    return jsonify({"success": True, "stocks": stock_list}), 200

@api.route("/delete_stock", methods=["POST"])
@login_required
def delete_stock():
    data = request.get_json()
    stock_name = data.get("stock_name")

    stock_item = WatchlistItem.query.filter_by(user_id=current_user.id, symbol=stock_name).first()
    if stock_item:
        db.session.delete(stock_item)
        db.session.commit()

    return jsonify({"success": True, "message": f"{stock_name} removed"}), 200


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
    
@app.route('/portfolio')
@login_required
def portfolio():
    return render_template('portfolio.html')


@app.route('/achievements')
def achievements():
    return render_template('achievements.html')

@app.route('/logout', methods=['GET', 'POST'])
@login_required
def logout():
    logout_user()
    return redirect(url_for('login'))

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

        # Auto-login the new user
        login_user(new_user)

        #  Redirect straight to home/index
        return redirect(url_for("home"))

    return render_template("register.html")


@app.route('/simulation')
def simulation():
    return render_template('simulation.html')

@app.route('/transaction_history')
def transaction_history():
    return render_template('transaction_history.html')

@app.route('/freestylesimulation')
def freestylesimulation():
    return render_template('freestylesimulation.html')

if __name__ == "__main__":
    app.run(debug=True)


