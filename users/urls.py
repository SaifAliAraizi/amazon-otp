from django.urls import path
from .views import index, login_user

urlpatterns = [

    path('', index, name="home"),     # homepage
    path('api/login/', login_user),

]