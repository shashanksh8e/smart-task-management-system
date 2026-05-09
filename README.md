# Smart Task Management System

A Flask-based Task Management System built for the Sankar Group Python Development Internship assignment.

## Features

- User authentication (register, login, logout)
- REST APIs for task CRUD
- PostgreSQL integration for user and task data
- Analytics module using Pandas and NumPy
- Real-time task updates with WebSockets (Flask-SocketIO)
- Responsive frontend using HTML, CSS, and JavaScript

## Tech Stack

- Python
- Flask
- PostgreSQL
- Flask-SQLAlchemy
- Flask-Login
- Flask-SocketIO
- Pandas
- NumPy
- HTML/CSS/JS
- Docker & Docker Compose

## Project Structure

```
smart-task-management-system/
|- app/
|  |- static/
|  |  |- css/styles.css
|  |  |- js/main.js
|  |- templates/
|  |  |- base.html
|  |  |- dashboard.html
|  |  |- login.html
|  |  |- register.html
|  |- __init__.py
|  |- config.py
|  |- models.py
|  |- routes.py
|  |- sockets.py
|- database/
|  |- schema.sql
|- .env.example
|- .gitignore
|- docker-compose.yml
|- Dockerfile
|- requirements.txt
|- run.py
```

## Setup Instructions (Recommended: Docker)

1. Clone repository:
   - `git clone <your-repo-url>`
   - `cd smart-task-management-system`

2. Start app and PostgreSQL:
   - `docker compose up --build`

3. Open in browser:
   - [http://localhost:5000](http://localhost:5000)

## Local Setup (Without Docker)

1. Create virtual environment and install dependencies:
   - `python -m venv .venv`
   - Windows: `.venv\Scripts\activate`
   - `pip install -r requirements.txt`

2. Copy env file:
   - `copy .env.example .env` (Windows)

3. Ensure PostgreSQL is running and database exists (`taskdb`).

4. Run app:
   - `python run.py`

## REST API Endpoints

- `GET /api/tasks` - Get all tasks for logged-in user
- `POST /api/tasks` - Add a task
- `PUT /api/tasks/<task_id>` - Update a task
- `DELETE /api/tasks/<task_id>` - Delete a task
- `GET /api/analytics` - Get analytics summary

Example POST body for `/api/tasks`:

```json
{
  "title": "Finish Assignment",
  "description": "Complete Flask internship assignment",
  "priority": "High",
  "status": "Pending"
}
```

## Database Schema

Schema file is available at:
- `database/schema.sql`

Tables:
- `users`
- `tasks`

## WebSocket Event

- Event emitted by server: `task_updated`
- Triggered on task create/update/delete
- Used on dashboard to refresh task list and analytics in real time

## Demo Video (2-3 min) Recording Checklist

1. Show project structure and tech stack quickly.
2. Run app with `docker compose up --build`.
3. Register and login.
4. Add tasks with different priorities/status.
5. Update task status and delete one task.
6. Show analytics values changing.
7. Open two tabs to demonstrate live update via WebSockets.

Detailed speaking script:
- `DEMO_VIDEO_SCRIPT.md`

## Submission Checklist

- GitHub Repository Link
- Database Schema/File (`database/schema.sql`)
- README with setup steps (this file)
- Demo Video (2-3 minutes)
