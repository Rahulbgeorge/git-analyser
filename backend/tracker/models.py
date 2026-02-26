from django.db import models
from django.conf import settings
from core.constants import GitProvider, IssueStatus


class GitToken(models.Model):
    PROVIDER_CHOICES = (
        (GitProvider.GITHUB, 'GitHub'),
        (GitProvider.GITLAB, 'GitLab'),
    )

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='git_tokens')
    provider = models.CharField(max_length=20, choices=PROVIDER_CHOICES)
    token_type = models.CharField(max_length=50, default='personal_access_token')
    encrypted_token = models.TextField()  # In real world, use encryption
    permissions_status = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.email} - {self.provider}"


class Project(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='projects')
    name = models.CharField(max_length=255)
    repo_url = models.URLField()
    provider = models.CharField(max_length=20, choices=GitToken.PROVIDER_CHOICES)
    git_token = models.ForeignKey(GitToken, on_delete=models.SET_NULL, null=True, related_name='projects')
    external_id = models.CharField(max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class Label(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='available_labels')
    name = models.CharField(max_length=100)
    color = models.CharField(max_length=7)  # Hex color without #
    description = models.TextField(null=True, blank=True)
    git_id = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        unique_together = ('project', 'name')

    def __str__(self):
        return f"{self.name} ({self.project.name})"


class Issue(models.Model):
    STATUS_CHOICES = (
        (IssueStatus.OPEN, 'Open'),
        (IssueStatus.CLOSED, 'Closed'),
    )

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='issues')
    title = models.CharField(max_length=512)
    description = models.TextField(null=True, blank=True)
    author_name = models.CharField(max_length=255, null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=IssueStatus.OPEN)
    labels = models.ManyToManyField(Label, related_name='issues', blank=True)
    git_id = models.CharField(max_length=255)
    git_number = models.IntegerField()
    priority = models.CharField(max_length=50, null=True, blank=True)
    deadline = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"#{self.git_number}: {self.title}"


class Comment(models.Model):
    issue = models.ForeignKey(Issue, on_delete=models.CASCADE, related_name='comments')
    content = models.TextField()
    author_name = models.CharField(max_length=255)
    git_id = models.CharField(max_length=255)
    created_at = models.DateTimeField()  # Use git creation time
    synced_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Comment by {self.author_name} on {self.issue.git_id}"


class Commit(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='commits')
    issue = models.ForeignKey(Issue, on_delete=models.SET_NULL, null=True, related_name='commits')
    hash = models.CharField(max_length=100)
    message = models.TextField()
    author = models.CharField(max_length=255)
    date = models.DateTimeField()

    def __str__(self):
        return f"{self.hash[:7]} - {self.author}"
