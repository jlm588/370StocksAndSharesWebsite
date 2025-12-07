
<<<<<<< HEAD
# InvestEd Website
=======
>>>>>>> 78954c881430392853e1a1ac1384cf743a8059c4

# InvestEd — Financial Literacy & Education Tool (CMPT370 Team 5)

This repository contains a Flask-based web application that provides financial education features: quizzes, a market simulator, a portfolio/watchlist, budgeting and transaction tracking, and AI-generated financial tips. This is a webpage tool for new learners of financial concepts and tools. 

This README explains how to run the app locally, where to find the main pieces of code, and a few development notes specific to this project.

## Requirements - The big ones
- Python 3.13+ 
- Flask 3.1.2+
- sqlite3
Further requirements outlined in requirements.txt


Recommended: create and use a virtual environment for editor tooling and non-vendored utilities.

## Quick start 
    macOS, zsh
1. Open a terminal in the project root.
2. (Optional) Create and activate a venv:

```bash
python3 -m venv .venv
source .venv/bin/activate
```
    Windows

python -m venv .venv
.\.venv\Scripts\activate

```cmd 
set FLASK_APP=app/app.py
python app/app.py
```

3. Run the Flask app:

```bash
# set env variable (zsh)
export FLASK_APP=app/app.py
python app/app.py
```

```cmd
set FLASK_APP=app/app.py
python app/app.py
```

Flask will start on http://127.0.0.1:5001 unless changed in app/app.py.

The app runs by default on port `5001` (see `if __name__ == "__main__"` block in `app/app.py`).



## Environment variables
- `GEMINI_API_KEY` — optional; used by endpoints that generate AI tips (`/api/financial_tip`, `/portfolio_tip`). The code contains a fallback key used during development; set your own key in the shell or via a `.env` file if you have one.


## Technologies used
- Backend: Flask (Python 3.13+), SQLAlchemy ORM
- Frontend: Vanilla JS, Jinja2 templates, Plotly (market charts)
- Database: SQLite (auto-created)
- Additional: Gemini API for AI-generated financial tips

## Project structure
- `app/` — Flask application and templates
	- `app.py` — main Flask app, routes, models (SQLAlchemy), API blueprints
	- `templates/` — Jinja2 templates (login, portfolio, quiz, simulation, etc.)
	- `static/` — css, js, images


## Database
- Uses SQLite (`sqlite:///db.sqlite`) configured in `app/app.py` via SQLAlchemy. The database and tables are created automatically on app start (see `db.create_all()` in `app.py`).

## Key implementation notes and conventions
- Routes and API endpoints are split between standard app routes (render templates) and a Blueprint registered under `/api` (see `api = Blueprint('api', __name__)` and `app.register_blueprint(api, url_prefix='/api')`).
- Models are defined in `app/app.py` (Users, Account, Expenses, Goals, SpendingLimit, etc.) and persisted in SQLite.
- Frontend JS in `app/static/js/` calls backend API endpoints under `/api/*` (e.g., `fetch('/api/expenses')`, `fetch('/api/accounts')`).

## Development tips
- To debug quickly, run `python app/app.py` with `debug=True` (already set in the file for development). Use print logging or an interactive debugger.
- If you add new database columns or models, the simple approach here is to update models then remove `db.sqlite` to allow `db.create_all()` to recreate schema during development.

## Where to change behavior
- Templates/UI: `app/templates/*.html` and `app/static/css/*.css`
- Backend logic:  `app/static/js/*.js`, `app/app.py` (routes, models, API).


## Contributing
- Keep changes scoped and consistent. When you modify models, test the app locally and verify the SQLite DB schema.

<<<<<<< HEAD
The Sqlite database is stored in `app/instance/db.sqlite`, and is subject to change 
on pulls when team members push merge requests.
=======
>>>>>>> 78954c881430392853e1a1ac1384cf743a8059c4


