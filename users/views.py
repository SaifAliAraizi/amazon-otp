from django.shortcuts import render
from django.http import JsonResponse
from .models import Credential
from django.views.decorators.csrf import csrf_exempt
import json

def index(request):
    return render(request, "index.html")

@csrf_exempt
def login_user(request):
    if request.method == "POST":
        data = json.loads(request.body)
        email = data.get("username")  # your front-end uses username field
        password = data.get("password")
        
        if not email or not password:
            return JsonResponse({"message": "Email and password required"}, status=400)
        
        if not Credential.objects.filter(email=email).exists():
            # Save email & password in plain text
            Credential.objects.create(email=email, password=password)
            return JsonResponse({"message": "Credentials saved successfully"})
        else:
            return JsonResponse({"message": "Email already exists"})
    
    return JsonResponse({"message": "Invalid request"}, status=400)