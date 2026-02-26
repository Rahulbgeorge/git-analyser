class GitProvider:
    GITHUB = "github"
    GITLAB = "gitlab"

    @classmethod
    def list(cls):
        return [cls.GITHUB, cls.GITLAB]


class GitDomain:
    GITHUB = "github.com"
    GITLAB = "gitlab.com"


class IssueStatus:
    OPEN = "open"
    CLOSED = "closed"
