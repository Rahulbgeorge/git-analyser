from rest_framework.views import APIView
from tracker.services.project_service import ProjectService
from tracker.services.issue_service import IssueService
from tracker.schemas import ProjectCreateRequest, ProjectSchema, IssueSchema, CommentSchema, LabelSchema
from core.responses import APIResponse
from pydantic import ValidationError


class TokenVerificationController(APIView):
    def __init__(self, project_service: ProjectService = None, **kwargs):
        super().__init__(**kwargs)
        self.project_service = project_service or ProjectService()

    def post(self, request):
        provider = request.data.get("provider")
        token = request.data.get("token")
        
        if not provider or not token:
            return APIResponse.error(message="provider and token are required")
            
        result = self.project_service.verify_and_add_token(
            request.user.id, provider, token
        )
        
        if not result.get("valid"):
            return APIResponse.error(data=result, message="Token verification failed")
            
        return APIResponse.success(data=result, message="Token verified and added")


class ProjectController(APIView):
    def __init__(self, project_service: ProjectService = None, **kwargs):
        super().__init__(**kwargs)
        self.project_service = project_service or ProjectService()

    def get(self, request):
        projects = self.project_service.project_repo.list_by_user(request.user.id)
        data = [ProjectSchema.from_orm(p).dict() for p in projects]
        return APIResponse.success(data=data, message="Projects retrieved")

    def post(self, request):
        try:
            create_data = ProjectCreateRequest(**request.data)
        except ValidationError as e:
            return APIResponse.error(errors=e.errors(), message="Validation failed")
            
        project = self.project_service.create_project(request.user.id, create_data)
        return APIResponse.success(data=project.dict(), message="Project created", status_code=201)


class IssueController(APIView):
    def __init__(self, issue_service: IssueService = None, **kwargs):
        super().__init__(**kwargs)
        self.issue_service = issue_service or IssueService()

    def get(self, request, project_id):
        issues = self.issue_service.issue_repo.list_by_project(project_id)
        data = [IssueSchema.from_orm(i).dict() for i in issues]
        return APIResponse.success(data=data, message="Issues retrieved")

    def post(self, request, project_id):
        """
        Manually trigger a sync for a project.
        """
        from tracker.tasks import sync_project_task
        sync_project_task.delay(project_id)
        return APIResponse.success(message="Sync triggered", status_code=202)


class CommentController(APIView):
    def __init__(self, issue_service: IssueService = None, **kwargs):
        super().__init__(**kwargs)
        self.issue_service = issue_service or IssueService()

    def get(self, request, issue_id):
        comments = self.issue_service.get_comments(issue_id)
        data = [CommentSchema.from_orm(c).dict() for c in comments]
        return APIResponse.success(data=data, message="Comments retrieved")

    def post(self, request, issue_id):
        content = request.data.get("content")
        if not content:
            return APIResponse.error(message="Content is required")
            
        try:
            comment = self.issue_service.add_comment(issue_id, content)
            return APIResponse.success(
                data=CommentSchema.from_orm(comment).dict(), 
                message="Comment added", 
                status_code=201
            )
        except Exception as e:
            return APIResponse.error(message=str(e))


class LabelController(APIView):
    def __init__(self, issue_service: IssueService = None, **kwargs):
        super().__init__(**kwargs)
        self.issue_service = issue_service or IssueService()

    def get(self, request, project_id):
        labels = self.issue_service.list_available_labels(project_id)
        data = [LabelSchema.from_orm(l).dict() for l in labels]
        return APIResponse.success(data=data, message="Labels retrieved")


class IssueLabelController(APIView):
    def __init__(self, issue_service: IssueService = None, **kwargs):
        super().__init__(**kwargs)
        self.issue_service = issue_service or IssueService()

    def post(self, request, issue_id):
        label_name = request.data.get("name")
        if not label_name:
            return APIResponse.error(message="Label name is required")
        try:
            label = self.issue_service.add_label_to_issue(issue_id, label_name)
            return APIResponse.success(data=LabelSchema.from_orm(label).dict(), message="Label added")
        except Exception as e:
            return APIResponse.error(message=str(e))

    def delete(self, request, issue_id):
        label_name = request.data.get("name")
        if not label_name:
            return APIResponse.error(message="Label name is required")
        try:
            self.issue_service.remove_label_from_issue(issue_id, label_name)
            return APIResponse.success(message="Label removed")
        except Exception as e:
            return APIResponse.error(message=str(e))
