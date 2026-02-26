# Project Setup Guide

This guide provides instructions on how to set up the development environment, run the server, and start background tasks.

## 1. Prerequisites
- Python 3.10+
- Redis (for Celery)

## 2. Initial Setup

<details>
<summary>View Installation Steps</summary>

```bash
# Clone the repository (if not already done)
# cd into the project root

# Create a virtual environment
python3 -m venv .venv

# Activate the virtual environment
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```
</details>

## 3. Database Management

<details>
<summary>View Migration and User Setup</summary>

```bash
# Run migrations
python manage.py migrate

# Create a test user
python manage.py create_test_user
```
</details>

## 4. Running the Application

### Django Development Server
<details>
<summary>Start the Server</summary>

```bash
python manage.py runserver
```
The API will be available at `http://localhost:8000/`.
</details>

### Celery Workers
Ensure Redis is running before starting Celery.

<details>
<summary>Start Celery Worker & Beat</summary>

```bash
# In a new terminal tab, start the worker
celery -A core worker -l info

# In another terminal tab, start the beat (for periodic tasks)
celery -A core beat -l info
```
</details>

### Monitoring Tasks
<details>
<summary>View Monitoring Commands</summary>

```bash
# View tasks currently being executed
celery -A core inspect active

# View pending tasks (received but not yet started)
celery -A core inspect reserved

# View tasks scheduled for the future (ETA/countdown)
celery -A core inspect scheduled

# Start Flower (real-time web dashboard)
# (Available at http://localhost:5555)
celery -A core flower
```
</details>

## 5. Documentation Reference
- **API Flows & ER Diagrams**: [api_documentation.md](file:///Users/rahulbg/.gemini/antigravity/brain/eecdcb6d-46d4-4496-855c-33afce0da8e6/api_documentation.md)
- **Project Structure**: [walkthrough.md](file:///Users/rahulbg/.gemini/antigravity/brain/eecdcb6d-46d4-4496-855c-33afce0da8e6/walkthrough.md)
