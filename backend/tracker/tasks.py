from core.celery import celery_app
from tracker.services.sync_service import SyncService


@celery_app.task(name="tracker.tasks.sync_all_projects_task")
def sync_all_projects_task():
    sync_service = SyncService()
    sync_service.sync_all_projects()


@celery_app.task(name="tracker.tasks.sync_project_task")
def sync_project_task(project_id: int):
    sync_service = SyncService()
    sync_service.sync_single_project(project_id)
