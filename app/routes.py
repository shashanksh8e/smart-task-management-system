from flask import flash, jsonify, redirect, render_template, request, url_for
from flask_login import current_user, login_required, login_user, logout_user
import numpy as np
import pandas as pd

from app import db, socketio
from app.models import Task, User


def register_routes(app):
    @app.route("/")
    def home():
        if current_user.is_authenticated:
            return redirect(url_for("dashboard"))
        return redirect(url_for("login"))

    @app.route("/register", methods=["GET", "POST"])
    def register():
        if current_user.is_authenticated:
            return redirect(url_for("dashboard"))

        if request.method == "POST":
            username = request.form.get("username", "").strip()
            email = request.form.get("email", "").strip().lower()
            password = request.form.get("password", "")

            if not username or not email or not password:
                flash("All fields are required.", "error")
                return render_template("register.html")

            existing_user = User.query.filter(
                (User.username == username) | (User.email == email)
            ).first()
            if existing_user:
                flash("Username or email already exists.", "error")
                return render_template("register.html")

            user = User(username=username, email=email)
            user.set_password(password)
            db.session.add(user)
            db.session.commit()

            flash("Registration successful. Please login.", "success")
            return redirect(url_for("login"))

        return render_template("register.html")

    @app.route("/login", methods=["GET", "POST"])
    def login():
        if current_user.is_authenticated:
            return redirect(url_for("dashboard"))

        if request.method == "POST":
            email = request.form.get("email", "").strip().lower()
            password = request.form.get("password", "")

            user = User.query.filter_by(email=email).first()
            if user and user.check_password(password):
                login_user(user)
                return redirect(url_for("dashboard"))

            flash("Invalid email or password.", "error")

        return render_template("login.html")

    @app.route("/logout")
    @login_required
    def logout():
        logout_user()
        return redirect(url_for("login"))

    @app.route("/dashboard")
    @login_required
    def dashboard():
        return render_template("dashboard.html", username=current_user.username)

    @app.route("/api/tasks", methods=["GET"])
    @login_required
    def get_tasks():
        tasks = (
            Task.query.filter_by(user_id=current_user.id)
            .order_by(Task.created_date.desc())
            .all()
        )
        return jsonify([task.to_dict() for task in tasks]), 200

    @app.route("/api/tasks", methods=["POST"])
    @login_required
    def add_task():
        data = request.get_json() or {}
        title = data.get("title", "").strip()
        description = data.get("description", "").strip()
        priority = data.get("priority", "Medium")
        status = data.get("status", "Pending")

        if not title:
            return jsonify({"error": "Title is required."}), 400

        task = Task(
            title=title,
            description=description,
            priority=priority,
            status=status,
            user_id=current_user.id,
        )
        db.session.add(task)
        db.session.commit()

        payload = task.to_dict()
        socketio.emit("task_updated", {"action": "created", "task": payload}, room=f"user_{current_user.id}")
        return jsonify(payload), 201

    @app.route("/api/tasks/<int:task_id>", methods=["PUT"])
    @login_required
    def update_task(task_id):
        task = Task.query.filter_by(id=task_id, user_id=current_user.id).first()
        if not task:
            return jsonify({"error": "Task not found."}), 404

        data = request.get_json() or {}
        task.title = data.get("title", task.title).strip()
        task.description = data.get("description", task.description).strip()
        task.priority = data.get("priority", task.priority)
        task.status = data.get("status", task.status)
        db.session.commit()

        payload = task.to_dict()
        socketio.emit("task_updated", {"action": "updated", "task": payload}, room=f"user_{current_user.id}")
        return jsonify(payload), 200

    @app.route("/api/tasks/<int:task_id>", methods=["DELETE"])
    @login_required
    def delete_task(task_id):
        task = Task.query.filter_by(id=task_id, user_id=current_user.id).first()
        if not task:
            return jsonify({"error": "Task not found."}), 404

        task_payload = task.to_dict()
        db.session.delete(task)
        db.session.commit()

        socketio.emit("task_updated", {"action": "deleted", "task": task_payload}, room=f"user_{current_user.id}")
        return jsonify({"message": "Task deleted successfully."}), 200

    @app.route("/api/analytics", methods=["GET"])
    @login_required
    def analytics():
        tasks = Task.query.filter_by(user_id=current_user.id).all()

        if not tasks:
            return jsonify(
                {
                    "total_tasks": 0,
                    "completed_tasks": 0,
                    "pending_tasks": 0,
                    "completion_percentage": 0.0,
                }
            )

        df = pd.DataFrame([task.to_dict() for task in tasks])
        total_tasks = int(df.shape[0])
        completed_tasks = int((df["status"] == "Completed").sum())
        pending_tasks = int((df["status"] != "Completed").sum())
        completion_percentage = float(
            np.round((completed_tasks / max(total_tasks, 1)) * 100, 2)
        )

        return jsonify(
            {
                "total_tasks": total_tasks,
                "completed_tasks": completed_tasks,
                "pending_tasks": pending_tasks,
                "completion_percentage": completion_percentage,
            }
        )
