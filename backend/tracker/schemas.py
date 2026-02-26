from pydantic import BaseModel, HttpUrl, field_validator
from typing import List, Optional, Dict
from datetime import datetime


class GitTokenSchema(BaseModel):
    id: int
    provider: str
    token_type: str
    permissions_status: Dict

    class Config:
        from_attributes = True


class ProjectSchema(BaseModel):
    id: int
    name: str
    repo_url: str
    provider: str
    git_token_id: Optional[int]

    class Config:
        from_attributes = True


class ProjectCreateRequest(BaseModel):
    name: str
    repo_url: str
    provider: str
    git_token_id: int


class LabelSchema(BaseModel):
    id: int
    name: str
    color: str
    description: Optional[str]

    class Config:
        from_attributes = True


class IssueSchema(BaseModel):
    id: int
    title: str
    description: Optional[str]
    author_name: Optional[str] = None
    status: str
    labels: List[LabelSchema] = []
    git_number: int
    priority: Optional[str]
    deadline: Optional[datetime]

    @field_validator('labels', mode='before')
    @classmethod
    def validate_labels(cls, v):
        if hasattr(v, 'all'):
            return list(v.all())
        return v

    class Config:
        from_attributes = True


class CommentSchema(BaseModel):
    id: int
    content: str
    author_name: str
    created_at: datetime

    class Config:
        from_attributes = True
