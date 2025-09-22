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
    path("logout/", views.Logout.as_view(), name="logout"),
    path("signup/", views.Signup.as_view(), name="signup"),
    path("user/", views.UserList.as_view(), name="user view"),
    path("user/<str:username>/", views.UserDetail.as_view(), name="user view"),
    path(
        "user/<str:username>/projects",
        views.UserProjects.as_view(),
        name="projects the user is a part of",
    ),
    path(
        "user/<str:username>/memberships",
        views.UserMembershipList.as_view(),
        name="user view",
    ),
    path(
        "user/<str:username>/tasks", views.UserTaskListView.as_view(), name="user view"
    ),
    path(
        "project/<int:project_id>/",
        views.ProjectDetailById.as_view(),
        name="project detail by id",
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
    path("club/<str:club_name>/", views.ClubDetail.as_view(), name="club detail view"),
    path(
        "club/<str:club_name>/projects/",
        views.ClubProjects.as_view(),
        name="list all the projects for the club",
    ),
    path(
        "club/<str:club_name>/<int:project_id>/",
        views.ProjectDetailView.as_view(),
        name="detail view for a specific project",
    ),
    path(
        "club/<str:club_name>/<int:project_id>/members/",
        views.ProjectMembershipView.as_view(),
        name="project-members",
    ),
    path(
        "club/<str:club_name>/<int:project_id>/tasks/",
        views.ProjectListTasksView.as_view(),
        name="project-tasks",
    ),
    path(
        "club/<str:club_name>/<int:project_id>/roles/",
        views.ProjectRolesView.as_view(),
        name="project-roles",
    ),
    path(
        "club/<str:club_name>/<int:project_id>/events/",
        views.EventsListView.as_view(),
        name="List and add members to a project",
    ),
    path(
        "club/<str:club_name>/<int:project_id>/<int:task_id>/",
        views.TaskDetailView.as_view(),
        name="List and add members to a project",
    ),
    path(
        "club/<str:club_name>/roles/", views.ClubRoleList.as_view(), name="club roles"
    ),
    path(
        "club/<str:club_slug>/<int:project_id>/members/<int:membership_id>/",
        views.ProjectMembershipDetailView.as_view(),
        name="Individual project membership operations",
    ),
    path(
        "club/<str:club_slug>/<int:project_id>/promote-admin/",
        views.PromoteToAdminView.as_view(),
        name="Promote user to admin",
    ),
    path(
        "club/<str:club_slug>/<int:project_id>/demote-admin/",
        views.DemoteFromAdminView.as_view(),
        name="Demote user from admin",
    ),
    path(
        "club/<str:club_slug>/<int:project_id>/add-member/",
        views.AddMemberToProjectView.as_view(),
        name="Add member to project",
    ),
    path(
        "club/<str:club_name>/<int:project_id>/roles/<int:role_id>/",
        views.ProjectRoleDetailView.as_view(),
        name="Individual project role operations",
    ),
    path(
        "club/<str:club_name>/<int:project_id>/tasks/<int:task_id>/",
        views.TaskDetailView.as_view(),
        name="Individual task operations",
    ),
    path(
        "club/<str:club_name>/<int:project_id>/events/<int:event_id>/",
        views.EventDetailView.as_view(),
        name="Individual event operations",
    ),
    # User-specific club and project endpoints
    path(
        "user/<str:username>/<str:club_slug>/projects/",
        views.UserClubProjectsView.as_view(),
        name="User club projects",
    ),
    path(
        "user/<str:username>/<str:club_slug>/<int:project_id>/",
        views.UserClubProjectDetailView.as_view(),
        name="User club project detail",
    ),
    path(
        "user/<str:username>/<str:club_slug>/<int:project_id>/tasks/",
        views.UserClubProjectTasksView.as_view(),
        name="User club project tasks",
    ),
    path(
        "user/<str:username>/<str:club_slug>/<int:project_id>/<int:task_pk>/",
        views.UserClubProjectTaskDetailView.as_view(),
        name="User club project task detail",
    ),
    path(
        "user/<str:username>/<str:club_slug>/<int:project_id>/<int:task_pk>/subtasks/",
        views.UserClubProjectSubtaskView.as_view(),
        name="User club project subtask creation",
    ),
    path(
        "user/<str:username>/memberships/",
        views.UserMemberships.as_view(),
        name="user memberships with flags",
    ),
    path(
        "user/<str:username>/dismiss/<str:notification_type>/<int:membership_id>/",
        views.DismissNotification.as_view(),
        name="dismiss notification",
    ),
    # Club admin and invite code endpoints
    path(
        "club/<str:club_slug>/invite-codes/",
        views.InviteCodeListView.as_view(),
        name="club invite codes",
    ),
    path(
        "join-club/",
        views.JoinClubView.as_view(),
        name="join club with invite code",
    ),
    path(
        "club/<str:club_slug>/members/",
        views.ClubMembershipManagementView.as_view(),
        name="club membership management",
    ),
    path(
        "club/<str:club_slug>/members/<int:membership_id>/",
        views.ClubMembershipManagementView.as_view(),
        name="club membership detail",
    ),
    path(
        "club/<str:club_slug>/project-members/",
        views.ProjectClubMembersView.as_view(),
        name="project club members",
    ),
]

urlpatterns = format_suffix_patterns(urlpatterns)
