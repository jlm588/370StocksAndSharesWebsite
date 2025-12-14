# syntax=docker/dockerfile:1.6
FROM python:3.13-slim AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY pyproject.toml README.md ./

# Install dependencies declared in pyproject.toml (using uv-like behavior via pip)
RUN python - <<'PY'
import pathlib
import tomllib

data = tomllib.loads(pathlib.Path('pyproject.toml').read_text())
deps = data.get('project', {}).get('dependencies', [])
pathlib.Path('requirements-pyproject.txt').write_text('\n'.join(deps))
PY

RUN pip install --upgrade pip \
    && pip install --no-cache-dir -r requirements-pyproject.txt

# Copy application source
COPY . .
RUN mkdir -p /app/app/instance

EXPOSE 5001

ENV DATABASE_URL=sqlite:////app/app/instance/db.sqlite

# Run the app with gunicorn (production WSGI server)
# Module path: app.app, Flask application object: app
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5001", "app.app:app"]
