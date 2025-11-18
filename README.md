
# InvestEd Website

Project for CMPT 370,  (JW^2)+C

## Development Setup

This website uses ![flask](https://flask.palletsprojects.com/en/stable/) 
to deploy the web server. Since flask is a python app with a 
python dependency system, ![uv](https://docs.astral.sh/uv/) was chosen to
manage the python environment and dependencies.

### Step 1: install uv

There are several ways to install uv, as outlined in their documentation. I choose the `pip install` method.

![https://docs.astral.sh/uv/getting-started/installation/](https://docs.astral.sh/uv/getting-started/installation/)

### Step 2: sync python dependencies

the process should be automatic, but to confirm you can check from a terminal in 
the root folder of the project, run `uv sync`

### Step 3: install & sync node stuff ???

I see we've got node stuff in our project now, someone please add stuff here.

## Step 4: Run the development version of the server

to enter the virtual environment from the root folder, run venv.sh with ./venv.sh

from the root folder of the project, run the following command:

```bash
uv run --env-file .env flask run
```

or for windows (untested)

```
uv run --env-file .env_windows flask run
```


## Running the backend tests

A pytest suite is built under `tests/`. Run it from the repo root with `uv`:

```bash
uv run pytest
```


## Database 

The Sqlite database is stored in `app/instance/db.sqlite`, and is subject to change 
on pulls when team members push merge requests.


