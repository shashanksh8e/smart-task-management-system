from flask_login import current_user
from flask_socketio import disconnect, join_room


def register_socket_handlers(socketio):
    @socketio.on("connect")
    def handle_connect():
        if not current_user.is_authenticated:
            disconnect()
            return
        join_room(f"user_{current_user.id}")
