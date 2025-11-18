Tests for index chart

Prerequisites:
- Your Flask app should be running locally on http://127.0.0.1:5000
- Python dependencies installed in your virtualenv

Run the dev server in one terminal:

```zsh
source .venv-1/bin/activate
export FLASK_APP=app/app.py
flask run
```

Run tests in another terminal:

```zsh
source .venv-1/bin/activate
pip install pytest requests
pytest -q
```

If your Flask app runs on a different host/port, set the FLASK_TEST_URL environment variable, e.g.:

```zsh
export FLASK_TEST_URL="http://0.0.0.0:5000"
pytest -q
```
