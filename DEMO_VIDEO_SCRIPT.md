# Demo Video Script (2-3 Minutes)

Use this as a speaking guide while screen recording.

## 1) Intro (15-20 sec)

"Hi, this is my Smart Task Management System built using Python, Flask, REST APIs, PostgreSQL, Pandas, NumPy, WebSockets, HTML, CSS, and JavaScript."

## 2) Project Structure (15-20 sec)

Show:
- `app/` for backend routes, models, sockets, templates, static files
- `database/schema.sql` for database schema
- `docker-compose.yml` and `Dockerfile` for setup
- `README.md` with run instructions

## 3) Run Application (20-30 sec)

Show terminal command:
- `docker compose up --build`

Then open:
- `http://localhost:5000`

## 4) Authentication (20-25 sec)

Show:
- Register a new user
- Login with created account
- Logout and login again quickly

## 5) Task CRUD + REST Features (35-45 sec)

From dashboard:
- Add 2-3 tasks with different priority/status
- Edit one task
- Mark one as completed
- Delete one task

Mention:
"These operations are handled by REST APIs: add, update, delete, and get all tasks."

## 6) Analytics with Pandas & NumPy (20-25 sec)

Show analytics cards updating:
- Total Tasks
- Completed Tasks
- Pending Tasks
- Completion Percentage

Say:
"Analytics are computed using Pandas and NumPy from task data."

## 7) WebSocket Real-Time Updates (20-25 sec)

Open the app in two browser tabs:
- Add or update a task in tab 1
- Show automatic live update in tab 2

Say:
"Real-time updates are powered by WebSockets using Flask-SocketIO."

## 8) Database + Closing (15-20 sec)

Show briefly:
- `database/schema.sql`
- PostgreSQL usage in `docker-compose.yml` / README

Close:
"This completes the Smart Task Management System with all required assignment features."
