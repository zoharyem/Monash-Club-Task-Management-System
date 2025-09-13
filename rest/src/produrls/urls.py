
from django.urls import re_path
from django.conf import settings
from django.conf.urls.static import static
from django.shortcuts import render

def static_render(request):
    return render(request, 'index.html')

urlpatterns = [
    re_path('.*', static_render, name='test'),
]

urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
