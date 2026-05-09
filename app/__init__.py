from flask import Flask
from flask_login import LoginManager
from flask_socketio import SocketIO
from flask_sqlalchemy import SQLAlchemy

from app.config import Config

db = SQLAlchemy()
login_manager = LoginManager()
login_manager.login_view = "login"
socketio = SocketIO(async_mode="threading")


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)
    login_manager.init_app(app)
    socketio.init_app(app)

    from app.routes import register_routes
    from app.sockets import register_socket_handlers

    register_routes(app)
    register_socket_handlers(socketio)

    with app.app_context():
        db.create_all()

    return app
