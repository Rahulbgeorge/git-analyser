from typing import List, Optional
from tracker.models import GitToken, Project, Issue, Comment, Commit, Label
from core.constants import GitProvider


class GitTokenRepository:
    @staticmethod
    def get_by_user_and_provider(user_id: int, provider: str = GitProvider.GITHUB) -> Optional[GitToken]:
        return GitToken.objects.filter(user_id=user_id, provider=provider).first()

    @staticmethod
    def create(user_id: int, provider: str = GitProvider.GITHUB, encrypted_token: str = "") -> GitToken:
        return GitToken.objects.create(
            user_id=user_id,
            provider=provider,
            encrypted_token=encrypted_token
        )


class ProjectRepository:
    @staticmethod
    def get_by_id(project_id: int) -> Optional[Project]:
        return Project.objects.filter(id=project_id).first()

    @staticmethod
    def list_by_user(user_id: int) -> List[Project]:
        return list(Project.objects.filter(user_id=user_id))

    @staticmethod
    def create(user_id: int, name: str, repo_url: str, provider: str = GitProvider.GITHUB, git_token_id: int = None) -> Project:
        return Project.objects.create(
            user_id=user_id,
            name=name,
            repo_url=repo_url,
            provider=provider,
            git_token_id=git_token_id
        )


class IssueRepository:
    @staticmethod
    def get_by_id(issue_id: int) -> Optional[Issue]:
        return Issue.objects.prefetch_related('labels').filter(id=issue_id).first()

    @staticmethod
    def list_by_project(project_id: int) -> List[Issue]:
        return list(Issue.objects.prefetch_related('labels').filter(project_id=project_id))

    @staticmethod
    def update_or_create(project_id: int, git_id: str, defaults: dict) -> Issue:
        issue, _ = Issue.objects.update_or_create(
            project_id=project_id,
            git_id=git_id,
            defaults=defaults
        )
        return issue


class CommentRepository:
    @staticmethod
    def update_or_create(issue_id: int, git_id: str, defaults: dict) -> Comment:
        comment, _ = Comment.objects.update_or_create(
            issue_id=issue_id,
            git_id=git_id,
            defaults=defaults
        )
        return comment

    @staticmethod
    def list_by_issue(issue_id: int) -> List[Comment]:
        return list(Comment.objects.filter(issue_id=issue_id).order_by('created_at'))

    @staticmethod
    def create(issue_id: int, content: str, author_name: str, git_id: str, created_at: datetime) -> Comment:
        return Comment.objects.create(
            issue_id=issue_id,
            content=content,
            author_name=author_name,
            git_id=git_id,
            created_at=created_at
        )


class CommitRepository:
    @staticmethod
    def update_or_create(project_id: int, hash: str, defaults: dict) -> Commit:
        commit, _ = Commit.objects.update_or_create(
            project_id=project_id,
            hash=hash,
            defaults=defaults
        )
        return commit


class LabelRepository:
    @staticmethod
    def get_by_id(label_id: int) -> Optional[Label]:
        return Label.objects.filter(id=label_id).first()

    @staticmethod
    def list_by_project(project_id: int) -> List[Label]:
        return list(Label.objects.filter(project_id=project_id))

    @staticmethod
    def update_or_create(project_id: int, name: str, defaults: dict) -> Label:
        label, _ = Label.objects.update_or_create(
            project_id=project_id,
            name=name,
            defaults=defaults
        )
        return label
