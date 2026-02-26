from typing import Optional, Dict
from tracker.repositories import ProjectRepository, GitTokenRepository
from tracker.services.git_client_factory import GitClientFactory
from tracker.schemas import ProjectCreateRequest, ProjectSchema


class ProjectService:
    def __init__(
        self,
        project_repo: Optional[ProjectRepository] = None,
        token_repo: Optional[GitTokenRepository] = None
    ):
        self.project_repo = project_repo or ProjectRepository()
        self.token_repo = token_repo or GitTokenRepository()

    def verify_and_add_token(self, user_id: int, provider: str, token: str) -> Dict:
        """
        Verifies token and saves/updates it in DB.
        """
        client = GitClientFactory.get_client(provider, token)
        verification_status = client.verify_token()
        
        if verification_status.get("valid"):
            # Use Repository to update/create token
            # Note: For simplicity, we are overwriting/creating new for this user+provider
            token_obj = self.token_repo.get_by_user_and_provider(user_id, provider)
            if token_obj:
                token_obj.encrypted_token = token
                token_obj.permissions_status = verification_status
                token_obj.save()
            else:
                token_obj = self.token_repo.create(user_id, provider, token)
                token_obj.permissions_status = verification_status
                token_obj.save()
            
            verification_status["token_id"] = token_obj.id
            
        return verification_status

    def create_project(self, user_id: int, request: ProjectCreateRequest) -> ProjectSchema:
        project = self.project_repo.create(
            user_id=user_id,
            name=request.name,
            repo_url=request.repo_url,
            provider=request.provider,
            git_token_id=request.git_token_id
        )
        return ProjectSchema.from_orm(project)
