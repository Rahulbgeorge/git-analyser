from django.urls import path
from accounts.views import LoginController
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('login/', LoginController.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
