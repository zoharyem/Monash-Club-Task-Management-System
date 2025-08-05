from django.urls import path

from . import views

app_name = 'main'

urlpatterns = [
    path('', views.test, name='test'),
    path('api/test/', views.test_api, name='test_api'),
]

