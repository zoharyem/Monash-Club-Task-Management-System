from django.urls import path
from django.urls import re_path

from . import views
from django.conf import settings
from django.conf.urls.static import static

app_name = 'main'

urlpatterns = [
    re_path('api/test/?', views.test_api, name='test_api'),
    re_path('.*', views.test_front, name='test'),
]

urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

