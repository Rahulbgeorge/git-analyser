from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from accounts.repositories import UserRepository
from accounts.schemas import LoginRequest, TokenResponse, UserSchema
from accounts.models import User
from typing import Optional


class AuthService:
    def __init__(self, user_repo: Optional[UserRepository] = None):
        self.user_repo = user_repo or UserRepository()

    def login(self, request: LoginRequest) -> Optional[TokenResponse]:
        # Single DB hit to find user
        user = self.user_repo.get_by_identifier(request.identifier)

        if not user:
            return None

        # Authenticate with password
        # Since we use email as USERNAME_FIELD, we need the actual username or email for authenticate()
        django_user = authenticate(username=user.email, password=request.password)
        
        if not django_user:
            return None

        # Generate tokens
        refresh = RefreshToken.for_user(django_user)
        
        return TokenResponse(
            access=str(refresh.access_token),
            refresh=str(refresh),
            user=UserSchema.from_orm(django_user)
        )
