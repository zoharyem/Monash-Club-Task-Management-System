from django.shortcuts import render
from django.http import JsonResponse


# Create your views here.

def test(request):
    return render(request, 'main/test.html')

def test_front(request):
    return render(request, 'index.html')

def test_api(request):
    """
    GET /test/ → { "status": "ok", "message": "Dummy API response" }
    """
    return JsonResponse({
        "status": "ok",
        "message": "Dummy API response"
    })