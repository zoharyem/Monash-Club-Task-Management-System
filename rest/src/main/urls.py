from django.urls import path
from django.urls import re_path
from django.conf import settings
from django.conf.urls.static import static

from . import views
from rest_framework.urlpatterns import format_suffix_patterns
from rest_framework.authtoken.views import obtain_auth_token

app_name = "main"

urlpatterns = [
    path("login/", views.ObtainAuthTokenBrowsable.as_view(), name="login"),
    path("signup/", views.Signup.as_view(), name="signup"),
    path("logout/", views.Logout.as_view(), name="logout"),
    path("user/", views.UserList.as_view(), name="user view"),
    path("user/<str:username>", views.UserDetail.as_view(), name="user view"),
    path(
        "user/<str:username>/projects",
        views.UserProjects.as_view(),
        name="projects the user is a part of",
    ),
    path(
        "user/<str:username>/memberships/",
        views.UserMembershipList.as_view(),
        name="user view",
    ),
    path("club/", views.ClubList.as_view(), name="club view"),
    path("club/<str:club_name>", views.ClubDetail.as_view(), name="club detail view"),
    path(
        "club/<str:club_name>/projects",
        views.ClubProjects.as_view(),
        name="list all the projects for the club",
    ),
    path(
        "club/<str:club_name>/<int:project_id>/",
        views.ProjectDetailView.as_view(),
        name="detail view for a specific project",
    ),
    path(
        "club/<str:club_name>/<int:project_id>/members",
        views.ProjectMembershipView.as_view(),
        name="List and add members to a project",
    ),
    path(
        "club/<str:club_name>/<int:project_id>/roles",
        views.ProjectRolesView.as_view(),
        name="List and add members to a project",
    ),
    path(
        "club/<str:club_name>/<int:project_id>/tasks/",
        views.ProjectListTasksView.as_view(),
        name="List and add members to a project",
    ),
    path(
        "club/<str:club_name>/members",
        views.ClubMembershipList.as_view(),
        name="club detail view",
    ),
    path("club/<str:club_name>/roles", views.ClubRoleList.as_view(), name="club roles"),
]

urlpatterns = format_suffix_patterns(urlpatterns)
