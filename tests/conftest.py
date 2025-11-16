import os
from pathlib import Path

import pytest

@pytest.fixture(scope="session")
def app(tmp_path_factory):
    db_dir = tmp_path_factory.mktemp("test_db")
    test_db_path = Path(db_dir) / "app.sqlite"
    os.environ["DATABASE_URL"] = f"sqlite:///{test_db_path}"

    from app.app import app as flask_app, db

    flask_app.config.update(
        TESTING=True,
        WTF_CSRF_ENABLED=False,
        SQLALCHEMY_DATABASE_URI=os.environ["DATABASE_URL"],
    )

    with flask_app.app_context():
        db.session.remove()
        db.drop_all()
        db.create_all()

    yield flask_app

    with flask_app.app_context():
        db.session.remove()
        db.drop_all()


@pytest.fixture(scope="session")
def client(app):
    return app.test_client()


@pytest.fixture(autouse=True)
def clean_database(app):
    from app.app import db

    with app.app_context():
        connection = db.engine.connect()
        trans = connection.begin()
        for table in reversed(db.metadata.sorted_tables):
            connection.execute(table.delete())
        trans.commit()
        connection.close()
        db.session.remove()
