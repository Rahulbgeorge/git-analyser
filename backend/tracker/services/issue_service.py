from typing import List, Optional
from tracker.repositories import IssueRepository, ProjectRepository, CommentRepository, LabelRepository
from tracker.services.git_client_factory import GitClientFactory
from tracker.schemas import IssueSchema, CommentSchema


class IssueService:
    def __init__(
        self,
        issue_repo: Optional[IssueRepository] = None,
        project_repo: Optional[ProjectRepository] = None,
        comment_repo: Optional[CommentRepository] = None
    ):
        self.issue_repo = issue_repo or IssueRepository()
        self.project_repo = project_repo or ProjectRepository()
        self.comment_repo = comment_repo or CommentRepository()
        self.label_repo = LabelRepository()

    def sync_project_issues(self, project_id: int):
        """
        Fetches all issues from git and saves to DB.
        """
        project = self.project_repo.get_by_id(project_id)
        if not project or not project.git_token:
            return
            
        from core.constants import GitDomain
        repo_name = project.repo_url.split(f"{GitDomain.GITHUB}/")[-1].strip("/")
        client = GitClientFactory.get_client(
            project.provider, project.git_token.encrypted_token
        )
        
        # Fetch and sync project labels first
        git_labels = client.fetch_labels(repo_name)
        label_map = {}
        for gl in git_labels:
            label = self.label_repo.update_or_create(
                project_id=project.id,
                name=gl["name"],
                defaults={
                    "color": gl["color"],
                    "description": gl.get("description"),
                    "git_id": str(gl["id"]),
                }
            )
            label_map[gl["name"]] = label

        # git_issues structure can be found in GitHubClient.fetch_issues docstring
        git_issues = client.fetch_issues(repo_name)
        
        for gi in git_issues:
            # Save issue
            issue = self.issue_repo.update_or_create(
                project_id=project.id,
                git_id=str(gi["id"]),
                defaults={
                    "title": gi["title"],
                    "description": gi.get("body"),
                    "author_name": gi["user"]["login"] if gi.get("user") else None,
                    "status": gi["state"],
                    "git_number": gi["number"],
                }
            )
            
            # Sync labels for the issue
            issue_labels = []
            for gl in gi.get("labels", []):
                if gl["name"] in label_map:
                    issue_labels.append(label_map[gl["name"]])
            issue.labels.set(issue_labels)
            
            # Fetch and sync comments for each issue
            self.sync_issue_comments(project, repo_name, client, issue)

    def sync_issue_comments(self, project, repo_name, client, issue):
        git_comments = client.fetch_comments(repo_name, issue.git_number)
        for gc in git_comments:
            self.comment_repo.update_or_create(
                issue_id=issue.id,
                git_id=str(gc["id"]),
                defaults={
                    "content": gc["body"],
                    "author_name": gc["user"]["login"],
                    "created_at": gc["created_at"],
                }
            )

    def get_comments(self, issue_id: int) -> List[Comment]:
        return self.comment_repo.list_by_issue(issue_id)

    def add_comment(self, issue_id: int, content: str) -> Comment:
        issue = self.issue_repo.get_by_id(issue_id)
        if not issue:
            raise ValueError("Issue not found")
            
        project = issue.project
        if not project or not project.git_token:
            raise ValueError("Project or Git token not configured")
            
        from core.constants import GitDomain
        repo_name = project.repo_url.split(f"{GitDomain.GITHUB}/")[-1].strip("/")
        client = GitClientFactory.get_client(
            project.provider, project.git_token.encrypted_token
        )
        
        # Post to Git
        git_comment = client.post_comment(repo_name, issue.git_number, content)
        
        # Save locally
        return self.comment_repo.update_or_create(
            issue_id=issue.id,
            git_id=str(git_comment["id"]),
            defaults={
                "content": git_comment["body"],
                "author_name": git_comment["user"]["login"],
                "created_at": git_comment["created_at"],
            }
        )

    def list_available_labels(self, project_id: int):
        return self.label_repo.list_by_project(project_id)

    def add_label_to_issue(self, issue_id: int, label_name: str):
        issue = self.issue_repo.get_by_id(issue_id)
        if not issue:
            raise ValueError("Issue not found")
            
        project = issue.project
        client = GitClientFactory.get_client(
            project.provider, project.git_token.encrypted_token
        )
        
        from core.constants import GitDomain
        repo_name = project.repo_url.split(f"{GitDomain.GITHUB}/")[-1].strip("/")
        
        # Add to Git
        client.add_labels_to_issue(repo_name, issue.git_number, [label_name])
        
        # Update locally
        label = self.label_repo.update_or_create(project.id, label_name, {})
        issue.labels.add(label)
        return label

    def remove_label_from_issue(self, issue_id: int, label_name: str):
        issue = self.issue_repo.get_by_id(issue_id)
        if not issue:
            raise ValueError("Issue not found")
            
        project = issue.project
        client = GitClientFactory.get_client(
            project.provider, project.git_token.encrypted_token
        )
        
        from core.constants import GitDomain
        repo_name = project.repo_url.split(f"{GitDomain.GITHUB}/")[-1].strip("/")
        
        # Remove from Git
        client.remove_label_from_issue(repo_name, issue.git_number, label_name)
        
        # Update locally
        label = Label.objects.filter(project_id=project.id, name=label_name).first()
        if label:
            issue.labels.remove(label)
