from rest_framework.response import Response
from rest_framework import status
from typing import Any, Optional


class APIResponse:
    @staticmethod
    def success(data: Any = None, message: str = "Operation successful", status_code: int = status.HTTP_200_OK) -> Response:
        return Response({
            "status": "success",
            "message": message,
            "data": data,
            "errors": None
        }, status=status_code)

    @staticmethod
    def error(data: Any = None, message: str = "An error occurred", status_code: int = status.HTTP_400_BAD_REQUEST) -> Response:
        return Response({
            "status": "error",
            "message": message,
            "data": None,
            "errors": data
        }, status=status_code)
