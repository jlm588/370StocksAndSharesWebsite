

## InvestEd — Financial Literacy & Education Tool (CMPT370 Team 5)

InvestEd is a Flask-based learning website that combines quizzes, budgeting, transaction tracking, a stock simulator, and financial tips. 

## Table of Contents
1. [Tech Stack](#tech-stack)
2. [Prerequisites](#prerequisites)
3. [Local Development with uv](#local-development-with-uv)
4. [Running Tests](#running-tests)
5. [Environment Variables & Data](#environment-variables--data)
6. [Docker Workflow](#docker-workflow)
7. [Platform Quick Reference](#platform-quick-reference)
8. [Project Structure](#project-structure)
9. [Development Notes](#development-notes)

## Tech Stack
- **Backend:** Flask 3.1+, SQLAlchemy, Flask-Login, Flask-CORS
- **Frontend:** Vanilla JS, Jinja2, Plotly charts
- **Database:** SQLite (under `instance/`)

## Prerequisites

| What | Notes |
| ---- | ----- |
| Python 3.13+ | Required; `uv` can install/manage it per user |
| [uv](https://github.com/astral-sh/uv) | Handles dependency syncs from `pyproject.toml` |
| Docker 24+ | Only for containerized deploy |

### Installing `uv`

| OS | Command |
| --- | --- |
| **macOS** | `brew install uv` *or* `curl -LsSf https://astral.sh/uv/install.sh \| sh`
| **Linux** | `curl -LsSf https://astral.sh/uv/install.sh \| sh`
| **Windows (PowerShell)** | `powershell -ExecutionPolicy Bypass -c "irm https://astral.sh/uv/install.ps1 \| iex"`
Verify with `uv --version`. If `uv` installed a Python runtime, confirm via `uv python list`.

## Local Development with uv

**Clone & enter the repo**

```bash
git clone <repo-url>
cd cmpt370-team-5
```

**Pin Python 3.13 in `uv`**

```bash
uv python install 3.13
```

**Create / reuse the virtual env and sync deps**

```bash
uv sync
```

This reads `pyproject.toml`, creates `.venv/`, and installs all python dependencies

**Activate the environment**

	- macOS/Linux: `source .venv/bin/activate`
	- Windows PowerShell: `.\.venv\Scripts\Activate.ps1`
	- Windows CMD: `.\.venv\Scripts\activate.bat`

**Run the dev server with uv**

```bash
uv run flask --app app.app run --host 0.0.0.0 --port 5001
```

The app listens on <http://127.0.0.1:5001> by default.

**Stop the server** with `Ctrl+C` (all OSs).

> **Note:** `uv run` automatically uses the project’s `.venv`

## Running Tests

```bash
uv run pytest
```

## Environment Variables & Data

| Variable | Purpose | Value |
| -------- | ------- | ----- |
| `SECRET_KEY` | Flask session signing | `supersecretkey` |
| `DATABASE_URL` | SQLAlchemy connection string | `sqlite:////app/app/instance/db.sqlite` (absolute path for Docker) |
| `GEMINI_API_KEY` | Auth key for Gemini tips | Team shared key in `.env` |

The `.env` file is committed to the repository and shared across the team. Flask automatically loads it on startup via `python-dotenv`. The SQLite database lives under `instance/db.sqlite` locally or `/app/app/instance/db.sqlite` in the container—delete to reset state.


## Docker Workflow

The repository includes a production-ready `Dockerfile` that installs dependencies straight from `pyproject.toml` and launches the Flask app via `flask run` on port 5001.

### Build
```bash
docker build -t invested-app .
```

### Run with environment file

**Docker users:**

```bash
docker run --rm -p 5001:5001 \
  --env-file .env \
  -v "$(pwd)/instance:/app/app/instance" \
  invested-app
```

**Podman users:** Add `--userns=keep-id` and append `:Z` 

```bash
podman run --rm -p 5001:5001 \
  --env-file .env \
  --userns=keep-id \
  -v "$(pwd)/instance:/app/app/instance:Z" \
  invested-app
```

### Run with explicit environment variables

```bash
docker run --rm -p 5001:5001 \
  -e SECRET_KEY=change-me \
  -e GEMINI_API_KEY=your-key \
  -v "$(pwd)/instance:/app/app/instance" \
  invested-app
```

> **Windows (PowerShell):** Replace `$(pwd)` with `${PWD}` and use backticks for line continuation.

> Volume mounting (`-v`) persists SQLite data between container runs. Omit for stateless containers.


## Project Structure

```
app/
	app.py              # Routes, models, Flask app
	templates/          # Jinja2 templates
	static/             # CSS, JS, images
Simulation-WM/        # Simulation helpers + vendored libs
tests/                # Pytest suite
Dockerfile            # Production container definition
pyproject.toml        # Single source of dependency truth

```

