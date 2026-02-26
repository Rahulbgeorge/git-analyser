from tracker.services.github_client import GitHubClient
from core.constants import GitProvider


class GitClientFactory:
    @staticmethod
    def get_client(provider: str, token: str):
        if provider == GitProvider.GITHUB:
            return GitHubClient(token)
        # Add GitLab, etc. here
        raise ValueError(f"Unsupported provider: {provider}")
