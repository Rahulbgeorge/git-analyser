from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from accounts.services import AuthService
from accounts.schemas import LoginRequest
from core.responses import APIResponse
from pydantic import ValidationError


class  LoginController(APIView):
    permission_classes = [AllowAny]

    def __init__(self, auth_service: AuthService = None, **kwargs):
        super().__init__(**kwargs)
        self.auth_service = auth_service or AuthService()

    def post(self, request):
        try:
            login_data = LoginRequest(**request.data)
        except ValidationError as e:
            return APIResponse.error(
                errors=e.errors(),
                message="Validation failed",
                status_code=400
            )

        token_response = self.auth_service.login(login_data)
        
        if not token_response:
            return APIResponse.error(
                message="Invalid credentials",
                status_code=401
            )

        return APIResponse.success(
            data=token_response.dict(),
            message="Login successful"
        )
