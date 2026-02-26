from django.urls import path
from tracker.views import TokenVerificationController, ProjectController, IssueController, CommentController, LabelController, IssueLabelController

urlpatterns = [
    path('tokens/verify/', TokenVerificationController.as_view(), name='token_verify'),
    path('projects/', ProjectController.as_view(), name='project_create_list'),
    path('projects/<int:project_id>/issues/', IssueController.as_view(), name='project_issues'),
    path('issues/<int:issue_id>/comments/', CommentController.as_view(), name='issue_comments'),
    path('projects/<int:project_id>/labels/', LabelController.as_view(), name='project_labels'),
    path('issues/<int:issue_id>/labels/', IssueLabelController.as_view(), name='issue_labels'),
]
