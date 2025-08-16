from django.urls import path
from . import views
from rest_framework.urlpatterns import format_suffix_patterns
from rest_framework.authtoken.views import obtain_auth_token
app_name = 'main'

urlpatterns = [
    path('login/',  views.ObtainAuthTokenBrowsable.as_view(), name="login"),
    path('signup/', views.Signup.as_view(), name="signup"),
    path('user/', views.UserList.as_view(), name="user view"),
    path('user/<str:username>', views.UserDetail.as_view(), name="user view"),
    path('user/<str:username>/memberships/', views.UserMembershipList.as_view(), name="user view"),
    path('club/', views.ClubList.as_view(), name="club view"),
    path('club/<str:club_name>', views.ClubDetail.as_view(), name="club detail view"),
    path('club/<str:club_name>/members', views.ClubMembershipList.as_view(), name="club detail view"),
    path('club/<str:club_name>/roles', views.ClubRoleList.as_view(), name="club roles"),
    
]

urlpatterns = format_suffix_patterns(urlpatterns)
