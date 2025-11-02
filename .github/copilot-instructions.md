# Copilot Instructions for AI Coding Agents

## Project Overview
- This project is a Flask-based web application for financial simulation and education.
- The main app is in `app/app.py` and uses templates and static assets from `app/templates/` and `app/static/`.
- The `Simulation-WM/` directory contains backend simulation logic (e.g., `client.py`, `user.py`, `watchlist.py`) and a local `libs/` folder with vendored dependencies.

## Key Components
- **Flask App**: Entry point is `app/app.py`. Routes are defined here and use Jinja2 templates.
- **Templates**: HTML files in `app/templates/` (e.g., `login.html`, `portfolio.html`).
- **Static Assets**: CSS, JS, and images in `app/static/`.
- **Simulation Logic**: Core backend logic in `Simulation-WM/` (e.g., `client.py` for API calls, `user.py` for user data, `watchlist.py` for tracking stocks).
- **Vendored Libraries**: `Simulation-WM/libs/libs/` contains local copies of dependencies (e.g., Flask, pandas, numpy, plotly, etc.).

## Developer Workflows
- **Run the app**: From the project root, run `python app/app.py` (ensure Python 3.13+).
- **No standard build step**: This is a Python project; dependencies are vendored in `Simulation-WM/libs/libs/`.
- **Testing**: No formal test suite detected. Manual testing via the web UI is typical.
- **Debugging**: Use print statements or Python debuggers in `app/app.py` and simulation modules.

## Project-Specific Conventions
- **Vendored dependencies**: Do not use `pip install` for core dependencies; update `Simulation-WM/libs/libs/` directly if needed.
- **Module imports**: Use relative imports within `Simulation-WM/` modules. Top-level scripts (e.g., `app.py`) import from `Simulation-WM` as a package.
- **Data flow**: User actions in the web UI trigger Flask routes, which call simulation logic in `Simulation-WM/` and render templates.
- **Assets**: All static files (images, CSS, JS) must be placed in `app/static/`.

## Integration Points
- **External APIs**: `Simulation-WM/client.py` may interact with external financial APIs (see code for details).
- **No database**: Project uses in-memory or file-based storage (e.g., SQLite, CSVs) as needed.

## Examples
- To add a new page: create a template in `app/templates/`, add a route in `app/app.py`, and link static assets in `app/static/`.
- To update simulation logic: edit or add modules in `Simulation-WM/` and ensure routes in `app/app.py` call them.

## References
- Main entry: `app/app.py`
- Simulation logic: `Simulation-WM/`
- Templates: `app/templates/`
- Static assets: `app/static/`
- Vendored dependencies: `Simulation-WM/libs/libs/`

---
For questions or unclear conventions, check `README.md` or ask for clarification.
