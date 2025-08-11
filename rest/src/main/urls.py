from django.urls import path
from . import views
from rest_framework.urlpatterns import format_suffix_patterns

app_name = 'main'

urlpatterns = [
    path('user/', views.UserList.as_view(), name="user view"),
    path('user/<int:pk>', views.UserDetail.as_view(), name="user view"),
    path('club/', views.ClubList.as_view(), name="club view"),
    path('club/<int:pk>', views.ClubDetail.as_view(), name="club detail view"),
    
]

urlpatters = format_suffix_patterns(urlpatterns)
