from typing import Optional
from tracker.repositories import ProjectRepository
from tracker.services.issue_service import IssueService


class SyncService:
    def __init__(
        self,
        project_repo: Optional[ProjectRepository] = None,
        issue_service: Optional[IssueService] = None
    ):
        self.project_repo = project_repo or ProjectRepository()
        self.issue_service = issue_service or IssueService()

    def sync_all_projects(self):
        # In real world, we would iterate or use a queue
        from tracker.models import Project
        projects = Project.objects.all()
        for project in projects:
            self.issue_service.sync_project_issues(project.id)
            
    def sync_single_project(self, project_id: int):
        self.issue_service.sync_project_issues(project_id)
