# syntax=docker/dockerfile:1.6
FROM python:3.13-slim AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

# Copy dependency metadata first to leverage Docker layer caching
COPY pyproject.toml README.md ./

# Materialize the dependency list directly from pyproject.toml
RUN python - <<'PY'
import pathlib
import tomllib

data = tomllib.loads(pathlib.Path('pyproject.toml').read_text())
deps = data.get('project', {}).get('dependencies', [])
pathlib.Path('requirements-pyproject.txt').write_text('\n'.join(deps))
PY

# Install Python dependencies declared in pyproject.toml
RUN pip install --upgrade pip \
    && pip install --no-cache-dir -r requirements-pyproject.txt

# Copy the rest of the application source, including vendored libs
COPY . .
RUN mkdir -p /app/app/instance

EXPOSE 5001

ENV FLASK_APP=app.app \
    FLASK_RUN_HOST=0.0.0.0 \
    FLASK_RUN_PORT=5001 \
    FLASK_ENV=production

CMD ["flask", "run"]
