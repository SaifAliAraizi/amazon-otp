from django.urls import path
from .views import index, login_user, otp_verify, resend_otp

urlpatterns = [
    path('', index, name='home'),
    path('api/login/', login_user),
    path('otp/', otp_verify, name='otp_verify'),
    path('resend-otp/', resend_otp, name='resend_otp'),
]