import requests
from typing import List, Dict, Optional


class GitClientInterface:
    def verify_token(self) -> Dict[str, bool]:
        raise NotImplementedError

    def fetch_issues(self, repo_full_name: str) -> List[Dict]:
        raise NotImplementedError

    def fetch_comments(self, repo_full_name: str, issue_number: int) -> List[Dict]:
        raise NotImplementedError

    def post_comment(self, repo_full_name: str, issue_number: int, content: str) -> Dict:
        raise NotImplementedError

    def fetch_labels(self, repo_full_name: str) -> List[Dict]:
        raise NotImplementedError

    def add_labels_to_issue(self, repo_full_name: str, issue_number: int, labels: List[str]) -> List[Dict]:
        raise NotImplementedError

    def remove_label_from_issue(self, repo_full_name: str, issue_number: int, label_name: str) -> List[Dict]:
        raise NotImplementedError


class GitHubClient(GitClientInterface):
    def __init__(self, token: str):
        self.token = token
        self.base_url = "https://api.github.com"
        self.headers = {
            "Authorization": f"token {self.token}",
            "Accept": "application/vnd.github.v3+json"
        }

    def verify_token(self) -> Dict[str, bool]:
        """
        Verifies if the token has the required permissions.
        Returns a dict of permissions and their status.
        """
        response = requests.get(f"{self.base_url}/user", headers=self.headers)
        if response.status_code != 200:
            return {"valid": False, "error": "Invalid token"}
        
        # Check scopes from headers
        scopes = response.headers.get("X-OAuth-Scopes", "").split(", ")
        required = ["repo", "user"]
        status = {scope: (scope in scopes) for scope in required}
        status["valid"] = all(status.values())
        
        if not status["valid"]:
            missing = [s for s in required if not status[s]]
            status["instruction"] = f"Please enable the following scopes: {', '.join(missing)}"
            
        return status

    def fetch_issues(self, repo_full_name: str) -> List[Dict]:
        """
        Sample response:
        [
          {
            "id": 1,
            "number": 1347,
            "title": "Found a bug",
            "state": "open",
            "body": "I'm having a problem with this.",
            "user": { "login": "octocat", "id": 1 },
            "labels": [
              { "id": 208045946, "name": "bug", "description": "Something isn't working", "color": "f29513" }
            ],
            "created_at": "2011-04-22T13:33:48Z",
            "updated_at": "2011-04-22T13:33:48Z"
          }
        ]
        """
        url = f"{self.base_url}/repos/{repo_full_name}/issues"
        response = requests.get(url, headers=self.headers)
        response.raise_for_status()
        return response.json()

    def fetch_comments(self, repo_full_name: str, issue_number: int) -> List[Dict]:
        """
        Sample response:
        [
          {
            "id": 1,
            "body": "Me too",
            "user": { "login": "octocat", "id": 1 },
            "created_at": "2011-04-14T16:00:49Z",
            "updated_at": "2011-04-14T16:00:49Z"
          }
        ]
        """
        url = f"{self.base_url}/repos/{repo_full_name}/issues/{issue_number}/comments"
        response = requests.get(url, headers=self.headers)
        response.raise_for_status()
        return response.json()

    def post_comment(self, repo_full_name: str, issue_number: int, content: str) -> Dict:
        """
        Sample response:
        {
          "id": 1,
          "body": "Me too",
          "user": { "login": "octocat", "id": 1 },
          "created_at": "2011-04-14T16:00:49Z"
        }
        """
        url = f"{self.base_url}/repos/{repo_full_name}/issues/{issue_number}/comments"
        response = requests.post(url, headers=self.headers, json={"body": content})
        response.raise_for_status()
        return response.json()

    def fetch_labels(self, repo_full_name: str) -> List[Dict]:
        """
        Sample response:
        [
          {
            "id": 208045946,
            "name": "bug",
            "description": "Something isn't working",
            "color": "f29513"
          }
        ]
        """
        url = f"{self.base_url}/repos/{repo_full_name}/labels"
        response = requests.get(url, headers=self.headers)
        response.raise_for_status()
        return response.json()

    def add_labels_to_issue(self, repo_full_name: str, issue_number: int, labels: List[str]) -> List[Dict]:
        url = f"{self.base_url}/repos/{repo_full_name}/issues/{issue_number}/labels"
        response = requests.post(url, headers=self.headers, json={"labels": labels})
        response.raise_for_status()
        return response.json()

    def remove_label_from_issue(self, repo_full_name: str, issue_number: int, label_name: str) -> List[Dict]:
        url = f"{self.base_url}/repos/{repo_full_name}/issues/{issue_number}/labels/{label_name}"
        response = requests.delete(url, headers=self.headers)
        response.raise_for_status()
        return response.json()
