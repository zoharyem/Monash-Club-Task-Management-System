from asyncio import wait
from django.core.serializers import serialize
from django.core.serializers.base import Serializer
from django.shortcuts import render, get_object_or_404
from django.http import Http404
from django.http import JsonResponse
from django.urls import is_valid_path
from main import serializers
from main.permissions import (
    IsClubAdmin,
    IsClubAdminOrProjectAdmin,
    IsClubAdminOrProjectAdminReadOnly,
    IsClubAdminOrProjectAdminForAddMember,
    IsClubAdminOrProjectMember,
    IsClubMember,
    IsOwner,
    IsProjectAdmin,
    IsProjectAdminOrClubAdmin,
    IsProjectMember,
    IsTaskOwnerOrProjectAdmin,
)
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics

# Create your views here.
from rest_framework.authtoken.models import Token
from main.serializers import (
    MembershipSerializer,
    ProjectMembershipSerializer,
    ProjectRoleSerializer,
    ProjectSerializer,
    TaskSerializer,
    UserSerializer,
    ClubSerializer,
    SignupSerializer,
    ClubRoleSerilizer,
    MembershipSerializer,
    InviteCodeSerializer,
    JoinClubSerializer,
)
from main.models import (
    Project,
    ProjectMembership,
    ProjectRole,
    Task,
    TaskStatus,
    User,
    Club,
    ClubRole,
    Membership,
    InviteCode,
)
from main.serializers import (
    EventSerializer,
    MembershipSerializer,
    ProjectMembershipSerializer,
    ProjectRoleSerializer,
    ProjectSerializer,
    ProjectWithMembersSerializer,
    TaskSerializer,
    UserSerializer,
    ClubSerializer,
    SignupSerializer,
    ClubRoleSerilizer,
    MembershipSerializer,
)
from rest_framework.renderers import JSONRenderer, BrowsableAPIRenderer
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework import status, viewsets
from rest_framework.permissions import IsAuthenticated, IsAdminUser


def test(request):
    return render(request, "main/test.html")


def test_api(request):
    """
    GET /test/ → { "status": "ok", "message": "Dummy API response" }
    """
    return JsonResponse({"status": "ok", "message": "Dummy API response"})




class Signup(APIView):

    permission_classes = []
    authentication_classes = []

    def post(self, request, format=None):
        serializer = SignupSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            token, _ = Token.objects.get_or_create(user=user)

            # Create response with user data and token
            response_data = {
                "access": token.key,
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email or "",
                },
            }

            response = Response(response_data, status=status.HTTP_201_CREATED)

            # Set authentication cookies
            response.set_cookie(
                "auth_token",
                token.key,
                max_age=24 * 60 * 60,  # 24 hours
                httponly=False,  # Allow JavaScript access
                samesite="Lax",
                secure=False,  # Set to True in production with HTTPS
            )

            return response
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ObtainAuthTokenBrowsable(ObtainAuthToken):
    renderer_classes = [
        JSONRenderer,
        BrowsableAPIRenderer,
    ]  # Add browsable API renderer

    permission_classes = []
    authentication_classes = []

    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        token = Token.objects.get(key=response.data["token"])

        # Create response with user data and token
        response_data = {
            "access": token.key,
            "user": {
                "id": token.user.id,
                "username": token.user.username,
                "email": token.user.email or "",
            },
        }

        response = Response(response_data)

        # Set authentication cookies
        response.set_cookie(
            "auth_token",
            token.key,
            max_age=24 * 60 * 60,  # 24 hours
            httponly=False,  # Allow JavaScript access
            samesite="Lax",
            secure=False,  # Set to True in production with HTTPS
        )

        return response


class Logout(APIView):
    """Logout view that clears authentication cookies"""

    permission_classes = []
    authentication_classes = []

    def post(self, request, format=None):
        response = Response({"message": "Logged out successfully"})

        # Clear authentication cookies
        response.delete_cookie("auth_token")
        response.delete_cookie("auth_user")
        response.delete_cookie("auth_refresh")

        return response


class UserList(APIView):
    # permission_classes = [IsAuthenticated] #removed for testing

    def get(self, request, format=None):
        users = User.objects.all()
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)

    def post(self, request, format=None):
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserDetail(APIView):
    """
    Retrieve, update or delete a user instance.
    """

    permission_classes = [IsOwner, IsAuthenticated]

    def get_object(self, username):
        try:
            return User.objects.get(username=username)
        except User.DoesNotExist:
            raise Http404

    def get(self, request, username, format=None):
        user = self.get_object(username)
        serializer = UserSerializer(user)
        return Response(serializer.data)

    def put(self, request, username, format=None):
        user = self.get_object(username)
        serializer = UserSerializer(user, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, username, format=None):
        user = self.get_object(username)
        user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ClubList(generics.ListCreateAPIView):

    permission_classes = [IsAuthenticated]
    queryset = Club.objects.all()
    serializer_class = ClubSerializer


class ClubDetail(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ClubSerializer
    lookup_field = "club_slug"
    lookup_url_kwarg = "club_name"

    def get_queryset(self):
        return Club.objects.all()


class ClubRoleList(APIView):

    permission_classes = [IsAuthenticated, IsClubAdmin]

    def get(self, request, club_name):
        club = get_object_or_404(Club, club_slug=club_name)

        roles = ClubRole.objects.filter(club=club)

        serializer = ClubRoleSerilizer(roles, many=True)

        return Response(serializer.data)

    def post(self, request, club_name):
        club = get_object_or_404(Club, club_slug=club_name)
        serializer = ClubRoleSerilizer(data=request.data)

        if serializer.is_valid():
            serializer.save(club=club)  # This sets the club_id
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request, club_name):
        club = get_object_or_404(Club, club_slug=club_name)
        club_role = get_object_or_404(ClubRole, id=request.data.get("id"))
        serializer = ClubRoleSerilizer(club_role, data=request.data)

        if serializer.is_valid():
            serializer.save(club=club)  # This sets the club_id
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, club_name):
        club = get_object_or_404(Club, club_slug=club_name)
        club_role = get_object_or_404(ClubRole, id=request.data.get("id"))
        serializer = ClubRoleSerilizer(club_role, data=request.data)

        if serializer.is_valid():
            serializer.save(club=club)  # This sets the club_id
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserMembershipList(APIView):

    permission_classes = [IsAuthenticated, IsOwner]

    def get(self, request, username):
        user = get_object_or_404(User, username=username)

        memberships = Membership.objects.filter(user=user)

        serializer = MembershipSerializer(memberships, many=True)
        return Response(serializer.data)

    # I think I should remove this users should not be able to add themselves to clubs
    # maybe this can turn into the request system
    def post(self, request, username):
        user = get_object_or_404(User, username=username)

        # Get club name from request data
        club_name = request.data.get("club_name")
        if not club_name:
            return Response(
                {"error": "club_name is required"}, status=status.HTTP_400_BAD_REQUEST
            )

        club = get_object_or_404(Club, club_name=club_name)

        data = request.data.copy()
        data["user"] = user.id
        data["club"] = club.id

        data.pop("club_name", None)

        serializer = MembershipSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ClubMembershipList(APIView):

    permission_classes = [IsAuthenticated, IsClubAdminOrProjectMember]

    def get(self, request, club_slug):
        club = get_object_or_404(Club, club_slug=club_slug)
        memberships = Membership.objects.filter(club=club)
        serializer = MembershipSerializer(memberships, many=True)
        return Response(serializer.data)

    def post(self, request, club_slug):
        club = get_object_or_404(Club, club_slug=club_slug)
        serializer = MembershipSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(club=club)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserProjects(APIView):

    permission_classes = [IsAuthenticated, IsOwner]

    def get(self, request, username):
        user = get_object_or_404(User, username=username)
        projects = ProjectMembership.objects.filter(user=user, project__archived=False)
        serializer = ProjectMembershipSerializer(projects, many=True)
        return Response(serializer.data)


class ProjectDetailById(APIView):
    """Get project details by project ID only"""

    permission_classes = [IsAuthenticated, IsProjectMember]

    def get(self, request, project_id):
        try:
            project = Project.objects.get(id=project_id)
            serializer = ProjectSerializer(project)
            return Response(serializer.data)
        except Project.DoesNotExist:
            return Response(
                {"error": "Project not found"}, status=status.HTTP_404_NOT_FOUND
            )


class ClubProjects(APIView):
    permission_classes = [IsAuthenticated, IsClubAdmin]

    def get(self, request, club_name):
        club = get_object_or_404(Club, club_slug=club_name)
        projects = Project.objects.filter(club=club)

        # Check if user wants detailed member info (admin view)

        # Use the detailed serializer that includes member information
        serializer = ProjectWithMembersSerializer(projects, many=True)

        # Also include summary statistics
        total_members = ProjectMembership.objects.filter(project__club=club).count()
        unique_members = (
            ProjectMembership.objects.filter(project__club=club)
            .values("user")
            .distinct()
            .count()
        )

        return Response(
            {
                "club": club.club_name,
                "projects": serializer.data,
                "summary": {
                    "total_projects": projects.count(),
                    "total_memberships": total_members,
                    "unique_members": unique_members,
                },
            }
        )

    def post(self, request, club_name):
        club = get_object_or_404(Club, club_slug=club_name)
        data = request.data.copy()
        data["club"] = club.id
        serializer = ProjectSerializer(data=data)

        if serializer.is_valid():
            project = serializer.save(club=club)
            TaskStatus.objects.create(task_status_name = "todo", task_status_project=project)
            TaskStatus.objects.create(task_status_name = "in-progress", task_status_project=project)
            TaskStatus.objects.create(task_status_name = "done", task_status_project=project)

            # Add all club admins as project admins
            from main.models import Membership, ProjectMembership, ProjectRole

            # Get all club admins
            admin_memberships = Membership.objects.filter(
                club=club, roles__role_name__icontains="admin"
            ).distinct()

            # Create or get the admin role for this project
            admin_role, _ = ProjectRole.objects.get_or_create(
                project=project, role_name="admin"
            )

            # Add each club admin as a project admin
            for membership in admin_memberships:
                project_membership, created = ProjectMembership.objects.get_or_create(
                    user=membership.user, project=project
                )
                if (
                    created
                    or not project_membership.user_role.filter(
                        role_name="admin"
                    ).exists()
                ):
                    project_membership.user_role.add(admin_role)

            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProjectDetailView(APIView):

    permission_classes = [IsAuthenticated, IsClubAdminOrProjectMember]

    def get(self, request, club_name, project_id):
        # club = get_object_or_404(Club, club_slug=club_name)
        # project = get_object_or_404(Project, id=project_id)

        project = Project.objects.get(id=project_id)
        serializer = ProjectSerializer(project, many=False)
        return Response(serializer.data)

    def patch(self, request, club_name, project_id):
        project = get_object_or_404(Project, id=project_id)
        serializer = ProjectSerializer(project, data=request.data, partial=True)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProjectMembershipView(APIView):

    permission_classes = [IsAuthenticated, IsProjectAdmin]

    def get(self, request, club_name, project_id):
        project = get_object_or_404(Project, id=project_id)
        projectMembership = ProjectMembership.objects.filter(project=project)
        serializer = ProjectMembershipSerializer(projectMembership, many=True)
        return Response(serializer.data)

    def post(self, request, club_slug, project_id):
        project = get_object_or_404(Project, id=project_id)
        # data = request.data.copy()
        # data['project'] = project_id
        serializer = ProjectMembershipSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(project=project)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, club_name, project_id):
        membership = get_object_or_404(ProjectMembership, request.membership)
        membership.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ProjectRolesView(APIView):

    permission_classes = [IsAuthenticated, IsProjectAdmin]

    def get(self, request, club_name, project_id):
        project = get_object_or_404(Project, id=project_id)
        roles = ProjectRole.objects.filter(project=project)
        serializer = ProjectRoleSerializer(roles, many=True)
        return Response(serializer.data)

    def post(self, request, club_slug, project_id):
        data = request.data.copy()
        data["project"] = project_id
        serializer = ProjectRoleSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request, club_name, project_id):
        pass

    def patch(self, request, club_name, project_id):
        pass


class ProjectListTasksView(APIView):

    permission_classes = [IsAuthenticated, IsProjectMember]

    def get(self, request, club_slug, project_id):
        project = get_object_or_404(Project, id=project_id)
        tasks = Task.objects.filter(task_project=project)
        serializer = TaskSerializer(tasks, many=True)
        return Response(serializer.data)

    def post(self, request, club_slug, project_id):
        print("request:", request)
        project = get_object_or_404(Project, id=project_id)
        data = request.data.copy()
        t_status = get_object_or_404(TaskStatus, task_status_name=data["task_status"], task_status_project=project_id)
        serializer = TaskSerializer(data=data)
        if serializer.is_valid():
            task = serializer.save(task_project=project, task_status=t_status)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class TaskDetailView(APIView):

    permission_classes = [IsAuthenticated, IsProjectMember]

    def get(self, request, club_name, project_id, task_id):
        task = get_object_or_404(Task, id=task_id)
        serializer = TaskSerializer(task)
        return Response(serializer.data)


class UserTaskListView(APIView):

    permission_classes = [IsAuthenticated, IsOwner]

    def get(self, request, username):
        user = get_object_or_404(User, username=username)
        tasks = Task.objects.filter(task_user=user,  task_project__archived=False)
        serializer = TaskSerializer(tasks, many=True)
        return Response(serializer.data)


class EventsListView(APIView):

    permission_classes = [IsAuthenticated, IsClubAdminOrProjectAdmin]

    def get(self, request, club_name, project_id):
        project = get_object_or_404(Project, id=project_id)
        events = Event.objects.filter(event_project=project)
        serializer = EventSerializer(events, many=True)
        return Response(serializer.data)

    def post(self, request, club_slug, project_id):
        data = request.data.copy()
        data["event_project"] = project_id

        serializer = EventSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProjectMembershipDetailView(APIView):
    """Individual project membership operations (GET, PUT, PATCH, DELETE)"""

    permission_classes = [IsAuthenticated, IsClubAdminOrProjectAdmin]

    def get_object(self, club_slug, project_id, membership_id):
        project = get_object_or_404(Project, id=project_id)
        return get_object_or_404(ProjectMembership, id=membership_id, project=project)

    def get(self, request, club_slug, project_id, membership_id):
        membership = self.get_object(club_slug, project_id, membership_id)
        serializer = ProjectMembershipSerializer(membership)
        return Response(serializer.data)

    def put(self, request, club_slug, project_id, membership_id):
        membership = self.get_object(club_slug, project_id, membership_id)
        serializer = ProjectMembershipSerializer(membership, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, club_slug, project_id, membership_id):
        membership = self.get_object(club_slug, project_id, membership_id)
        serializer = ProjectMembershipSerializer(
            membership, data=request.data, partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, club_slug, project_id, membership_id):
        membership = self.get_object(club_slug, project_id, membership_id)
        membership.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class PromoteToAdminView(APIView):
    """Promote a user to admin in a project"""

    permission_classes = [IsAuthenticated, IsClubAdminOrProjectAdmin]

    def post(self, request, club_slug, project_id):
        project = get_object_or_404(Project, id=project_id)
        username = request.data.get("username")

        if not username:
            return Response(
                {"error": "Username is required"}, status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response(
                {"error": "User not found"}, status=status.HTTP_404_NOT_FOUND
            )

        try:
            # Get or create the project membership
            membership, created = ProjectMembership.objects.get_or_create(
                user=user, project=project
            )

            # Get or create the admin role for this project
            admin_role, created = ProjectRole.objects.get_or_create(
                project=project, role_name="admin"
            )

            # Add admin role to the membership
            membership.user_role.add(admin_role)

            # Set status change flag
            membership.status_changed = True
            membership.save()

            # Return the updated membership
            serializer = ProjectMembershipSerializer(membership)
            return Response(serializer.data, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {"error": f"Failed to promote user: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class DemoteFromAdminView(APIView):
    """Demote a user from admin in a project"""

    permission_classes = [IsAuthenticated, IsClubAdminOrProjectAdmin]

    def post(self, request, club_slug, project_id):
        project = get_object_or_404(Project, id=project_id)
        username = request.data.get("username")

        if not username:
            return Response(
                {"error": "Username is required"}, status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response(
                {"error": "User not found"}, status=status.HTTP_404_NOT_FOUND
            )

        try:
            # Get the project membership
            membership = ProjectMembership.objects.get(user=user, project=project)

            # Get the admin role for this project
            try:
                admin_role = ProjectRole.objects.get(project=project, role_name="admin")
                # Remove admin role from the membership
                membership.user_role.remove(admin_role)
            except ProjectRole.DoesNotExist:
                # Admin role doesn't exist, nothing to remove
                pass

            # If user has no roles left, add default member role
            if membership.user_role.count() == 0:
                member_role, created = ProjectRole.objects.get_or_create(
                    project=project, role_name="Member"
                )
                membership.user_role.add(member_role)

            # Set status change flag
            membership.status_changed = True
            membership.save()

            # Return the updated membership
            serializer = ProjectMembershipSerializer(membership)
            return Response(serializer.data, status=status.HTTP_200_OK)

        except ProjectMembership.DoesNotExist:
            return Response(
                {"error": "User is not a member of this project"},
                status=status.HTTP_404_NOT_FOUND,
            )
        except Exception as e:
            return Response(
                {"error": f"Failed to demote user: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class ProjectRoleDetailView(APIView):
    """Individual project role operations (GET, PUT, PATCH, DELETE)"""

    permission_classes = [IsAuthenticated, IsClubAdminOrProjectAdmin]

    def get_object(self, club_name, project_id, role_id):
        project = get_object_or_404(Project, id=project_id)
        return get_object_or_404(ProjectRole, id=role_id, project=project)

    def get(self, request, club_name, project_id, role_id):
        role = self.get_object(club_name, project_id, role_id)
        serializer = ProjectRoleSerializer(role)
        return Response(serializer.data)

    def put(self, request, club_name, project_id, role_id):
        role = self.get_object(club_name, project_id, role_id)
        serializer = ProjectRoleSerializer(role, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, club_name, project_id, role_id):
        role = self.get_object(club_name, project_id, role_id)
        serializer = ProjectRoleSerializer(role, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, club_name, project_id, role_id):
        role = self.get_object(club_name, project_id, role_id)
        role.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class EventDetailView(APIView):
    """Individual event operations"""

    permission_classes = [IsAuthenticated, IsClubAdminOrProjectMember]  # View access

    def get_object(self, club_name, project_id, event_id):
        project = get_object_or_404(Project, id=project_id)
        return get_object_or_404(Event, id=event_id, event_project=project)

    def get(self, request, club_name, project_id, event_id):
        event = self.get_object(club_name, project_id, event_id)
        serializer = EventSerializer(event)
        return Response(serializer.data)

    def put(self, request, club_name, project_id, event_id):
        # Only club/project admins can edit events
        if not self._has_admin_permission(request, club_name, project_id):
            return Response(
                {"error": "You need admin permissions to edit events"},
                status=status.HTTP_403_FORBIDDEN,
            )

        event = self.get_object(club_name, project_id, event_id)
        serializer = EventSerializer(event, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, club_name, project_id, event_id):
        # Only club/project admins can edit events
        if not self._has_admin_permission(request, club_name, project_id):
            return Response(
                {"error": "You need admin permissions to edit events"},
                status=status.HTTP_403_FORBIDDEN,
            )

        event = self.get_object(club_name, project_id, event_id)
        serializer = EventSerializer(event, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, club_name, project_id, event_id):
        # Only club/project admins can delete events
        if not self._has_admin_permission(request, club_name, project_id):
            return Response(
                {"error": "You need admin permissions to delete events"},
                status=status.HTTP_403_FORBIDDEN,
            )

        event = self.get_object(club_name, project_id, event_id)
        event.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    def _has_admin_permission(self, request, club_name, project_id):
        club = get_object_or_404(Club, club_slug=club_name)
        project = get_object_or_404(Project, id=project_id, club=club)

        # Check if user is club admin
        try:
            membership = Membership.objects.get(user=request.user, club=club)
            if membership.roles.filter(role_name__icontains="admin").exists():
                return True
        except Membership.DoesNotExist:
            pass

        # Check if user is project admin
        try:
            project_membership = ProjectMembership.objects.get(
                user=request.user, project=project
            )
            if project_membership.user_role.filter(
                role_name__icontains="admin"
            ).exists():
                return True
        except ProjectMembership.DoesNotExist:
            pass

        return False


class UserClubProjectsView(APIView):
    """Get all projects for a specific club that a user is part of or create new projects"""

    permission_classes = [IsAuthenticated, IsOwner]

    def get(self, request, username, club_slug):
        user = get_object_or_404(User, username=username)
        club = get_object_or_404(Club, club_slug=club_slug)

        # Get all projects for this club that the user is a member of
        project_memberships = ProjectMembership.objects.filter(
            user=user, project__club=club
        )

        projects = [pm.project for pm in project_memberships]
        serializer = ProjectSerializer(projects, many=True)
        return Response(serializer.data)

    def post(self, request, username, club_slug):
        user = get_object_or_404(User, username=username)
        club = get_object_or_404(Club, club_slug=club_slug)

        # Check if user is a club admin (only club admins can create projects)
        try:
            membership = Membership.objects.get(user=user, club=club)
            if not membership.roles.filter(role_name__icontains="admin").exists():
                return Response(
                    {"error": "Only club admins can create projects"},
                    status=status.HTTP_403_FORBIDDEN,
                )
        except Membership.DoesNotExist:
            return Response(
                {"error": "User is not a member of this club"},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Create the project
        serializer = ProjectSerializer(data=request.data)
        if serializer.is_valid():
            project = serializer.save(club=club)

            # Automatically add the creator as a project admin
            admin_role, created = ProjectRole.objects.get_or_create(
                project=project, role_name="admin"
            )

            project_membership = ProjectMembership.objects.create(
                user=user, project=project
            )
            project_membership.user_role.add(admin_role)

            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserClubProjectDetailView(APIView):
    """Get, update, or delete a specific project for a user in a specific club"""

    permission_classes = [IsAuthenticated, IsOwner]

    def get(self, request, username, club_slug, project_id):
        user = get_object_or_404(User, username=username)
        club = get_object_or_404(Club, club_slug=club_slug)

        # Find the project by ID in the club
        project = get_object_or_404(Project, id=project_id, club=club)

        # Check if user is a member of this project
        try:
            ProjectMembership.objects.get(user=user, project=project)
        except ProjectMembership.DoesNotExist:
            return Response(
                {"error": "User is not a member of this project"},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = ProjectSerializer(project)
        return Response(serializer.data)

    def put(self, request, username, club_slug, project_id):
        user = get_object_or_404(User, username=username)
        club = get_object_or_404(Club, club_slug=club_slug)
        project = get_object_or_404(Project, id=project_id, club=club)

        # Check if user is a project admin or club admin
        if not self._can_edit_project(request.user, project, club):
            return Response(
                {"error": "Only project admins or club admins can edit projects"},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = ProjectSerializer(project, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, username, club_slug, project_id):
        user = get_object_or_404(User, username=username)
        club = get_object_or_404(Club, club_slug=club_slug)
        project = get_object_or_404(Project, id=project_id, club=club)

        # Check if user is a project admin or club admin
        if not self._can_edit_project(request.user, project, club):
            return Response(
                {"error": "Only project admins or club admins can edit projects"},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = ProjectSerializer(project, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, username, club_slug, project_id):
        user = get_object_or_404(User, username=username)
        club = get_object_or_404(Club, club_slug=club_slug)
        project = get_object_or_404(Project, id=project_id, club=club)

        # Only club admins can delete projects
        if not self._is_club_admin(request.user, club):
            return Response(
                {"error": "Only club admins can delete projects"},
                status=status.HTTP_403_FORBIDDEN,
            )

        project.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    def _can_edit_project(self, user, project, club):
        """Check if user can edit the project"""
        # Check if user is club admin
        if self._is_club_admin(user, club):
            return True

        # Check if user is project admin
        try:
            project_membership = ProjectMembership.objects.get(
                user=user, project=project
            )
            return project_membership.user_role.filter(
                role_name__icontains="admin"
            ).exists()
        except ProjectMembership.DoesNotExist:
            return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            return membership.roles.filter(role_name__icontains="admin").exists()
        except Membership.DoesNotExist:
            return False


class UserClubProjectTasksView(APIView):
    """Get all tasks for a specific project or create new tasks"""

    permission_classes = [IsAuthenticated, IsOwner]

    def get(self, request, username, club_slug, project_id):
        user = get_object_or_404(User, username=username)
        club = get_object_or_404(Club, club_slug=club_slug)

        # Find the project by ID in the club
        project = get_object_or_404(Project, id=project_id, club=club)

        # Check if user is a member of this project
        try:
            ProjectMembership.objects.get(user=user, project=project)
        except ProjectMembership.DoesNotExist:
            return Response(
                {"error": "User is not a member of this project"},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Get all tasks for this project
        tasks = Task.objects.filter(task_project=project)
        serializer = TaskSerializer(tasks, many=True)
        return Response(serializer.data)

    def post(self, request, username, club_slug, project_id):
        user = get_object_or_404(User, username=username)
        club = get_object_or_404(Club, club_slug=club_slug)
        project = get_object_or_404(Project, id=project_id, club=club)

        # Check if user is a member of this project
        try:
            ProjectMembership.objects.get(user=user, project=project)
        except ProjectMembership.DoesNotExist:
            return Response(
                {"error": "User is not a member of this project"},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Create the task
        data = request.data.copy()
        data["username"] = (
            user.username
        )  # TaskSerializer expects username, not task_user

        serializer = TaskSerializer(data=data)
        if serializer.is_valid():
            task = serializer.save(task_project=project)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserClubProjectTaskDetailView(APIView):
    """Get, update, or delete a specific task for a user in a specific project"""

    permission_classes = [IsAuthenticated, IsOwner]

    def get(self, request, username, club_slug, project_id, task_pk):
        user = get_object_or_404(User, username=username)
        club = get_object_or_404(Club, club_slug=club_slug)

        # Find the project by ID in the club
        project = get_object_or_404(Project, id=project_id, club=club)

        # Check if user is a member of this project
        try:
            ProjectMembership.objects.get(user=user, project=project)
        except ProjectMembership.DoesNotExist:
            return Response(
                {"error": "User is not a member of this project"},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Get the specific task
        task = get_object_or_404(Task, id=task_pk, task_project=project)
        serializer = TaskSerializer(task)
        return Response(serializer.data)

    def put(self, request, username, club_slug, project_id, task_pk):
        user = get_object_or_404(User, username=username)
        club = get_object_or_404(Club, club_slug=club_slug)
        project = get_object_or_404(Project, id=project_id, club=club)
        task = get_object_or_404(Task, id=task_pk, task_project=project)

        # Check if user can edit this task
        if not self._can_edit_task(request.user, task, project, club):
            return Response(
                {"error": "You can only edit your own tasks unless you are an admin"},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = TaskSerializer(task, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, username, club_slug, project_id, task_pk):

        user = get_object_or_404(User, username=username)
        club = get_object_or_404(Club, club_slug=club_slug)
        project = get_object_or_404(Project, id=project_id, club=club)
        task = get_object_or_404(Task, id=task_pk, task_project=project)
        # Check if user can edit this task
        if not self._can_edit_task(request.user, task, project, club):
            return Response(
                {"error": "You can only edit your own tasks unless you are an admin"},
                status=status.HTTP_403_FORBIDDEN,
            )
        data = request.data.copy()

        status_obj = get_object_or_404(
            TaskStatus,
            task_status_name=data["task_status"],
            task_status_project=project,
        )

        data["task_status_name"] = status_obj.task_status_name

        serializer = TaskSerializer(task, data=data, partial=True)

        if serializer.is_valid():
            serializer.save(task_status=status_obj)
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, username, club_slug, project_id, task_pk):
        user = get_object_or_404(User, username=username)
        club = get_object_or_404(Club, club_slug=club_slug)
        project = get_object_or_404(Project, id=project_id, club=club)
        task = get_object_or_404(Task, id=task_pk, task_project=project)

        # Check if user can delete this task
        if not self._can_edit_task(request.user, task, project, club):
            return Response(
                {"error": "You can only delete your own tasks unless you are an admin"},
                status=status.HTTP_403_FORBIDDEN,
            )

        task.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    def _can_edit_task(self, user, task, project, club):
        """Check if user can edit/delete the task"""
        # Task owner can always edit
        if task.task_user == user:
            return True

        # Check if user is club admin
        try:
            membership = Membership.objects.get(user=user, club=club)
            if membership.roles.filter(role_name__icontains="admin").exists():
                return True
        except Membership.DoesNotExist:
            pass

        # Check if user is project admin
        try:
            project_membership = ProjectMembership.objects.get(
                user=user, project=project
            )
            if project_membership.user_role.filter(
                role_name__icontains="admin"
            ).exists():
                return True
        except ProjectMembership.DoesNotExist:
            pass

        return False


class UserClubProjectSubtaskView(APIView):
    """Create subtasks for a specific task

    Permissions:
    - User assigned to the parent task can create subtasks
    - Project admins can create subtasks
    - Club admins can create subtasks
    """

    permission_classes = [IsAuthenticated, IsTaskOwnerOrProjectAdmin]

    def post(self, request, username, club_slug, project_id, task_pk):
        # Note: username in URL is no longer strictly required to match request.user
        # since IsTaskOwnerOrProjectAdmin handles permission checking
        club = get_object_or_404(Club, club_slug=club_slug)
        project = get_object_or_404(Project, id=project_id, club=club)
        parent_task = get_object_or_404(Task, id=task_pk, task_project=project)

        # Create the subtask
        data = request.data.copy()
        # Ensure subtask is assigned to the same user as parent task
        # (This is enforced in frontend, but we double-check here)
        data["username"] = parent_task.task_user.username

        serializer = TaskSerializer(data=data)
        print("data:", data)
        if serializer.is_valid():
            subtask = serializer.save(task_project=project)

            # Add the subtask to the parent task
            parent_task.task_subtasks.add(subtask)

            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AddMemberToProjectView(APIView):
    """Add a member to a project"""

    permission_classes = [IsAuthenticated, IsClubAdminOrProjectAdminForAddMember]

    def post(self, request, club_slug, project_id):
        project = get_object_or_404(Project, id=project_id)
        username = request.data.get("username")

        if not username:
            return Response(
                {"error": "Username is required"}, status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response(
                {"error": "User not found"}, status=status.HTTP_404_NOT_FOUND
            )

        # Check if user is already a member of the project
        if ProjectMembership.objects.filter(user=user, project=project).exists():
            return Response(
                {"error": "User is already a member of this project"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            # Create project membership with default "Member" role
            membership, created = ProjectMembership.objects.get_or_create(
                user=user, project=project
            )
            if created:
                member_role, created = ProjectRole.objects.get_or_create(
                    project=project, role_name="Member"
                )
                membership.user_role.add(member_role)

                # Set status change flag
                membership.status_changed = True
                membership.save()

            serializer = ProjectMembershipSerializer(membership)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        except Exception as e:
            return Response(
                {"error": f"Failed to add member: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class UserMemberships(APIView):
    """Get user's club and project memberships with notification flags"""

    permission_classes = [IsOwner]

    def get(self, request, username):
        try:
            user = User.objects.get(username=username)

            # Get club memberships with flags
            club_memberships = Membership.objects.filter(user=user).select_related(
                "club"
            )
            club_data = []
            for membership in club_memberships:
                club_data.append(
                    {
                        "id": membership.id,
                        "club_name": membership.club.club_name,
                        "club_slug": membership.club.club_slug,
                        "is_new_member": membership.is_new_member,
                        "status_changed": membership.status_changed,
                        "roles": [role.role_name for role in membership.roles.all()],
                        "joined": membership.joined,
                    }
                )

            # Get project memberships with flags
            project_memberships = ProjectMembership.objects.filter(
                user=user
            ).select_related("project", "project__club")
            project_data = []
            for membership in project_memberships:
                project_data.append(
                    {
                        "id": membership.id,
                        "project_name": membership.project.project_name,
                        "project_id": membership.project.id,
                        "club_name": membership.project.club.club_name,
                        "club_slug": membership.project.club.club_slug,
                        "is_new_member": membership.is_new_member,
                        "status_changed": membership.status_changed,
                        "roles": [
                            role.role_name for role in membership.user_role.all()
                        ],
                    }
                )

            return Response(
                {"club_memberships": club_data, "project_memberships": project_data}
            )

        except User.DoesNotExist:
            return Response(
                {"error": "User not found"}, status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {"error": f"Failed to fetch memberships: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class DismissNotification(APIView):
    """Dismiss a notification by setting the appropriate flag to False"""

    permission_classes = [IsOwner]

    def post(self, request, username, notification_type, membership_id):
        try:
            user = User.objects.get(username=username)

            if notification_type == "club_new_member":
                membership = Membership.objects.get(id=membership_id, user=user)
                membership.is_new_member = False
                membership.save()

            elif notification_type == "club_status_changed":
                membership = Membership.objects.get(id=membership_id, user=user)
                membership.status_changed = False
                membership.save()

            elif notification_type == "project_new_member":
                membership = ProjectMembership.objects.get(id=membership_id, user=user)
                membership.is_new_member = False
                membership.save()

            elif notification_type == "project_status_changed":
                membership = ProjectMembership.objects.get(id=membership_id, user=user)
                membership.status_changed = False
                membership.save()

            else:
                return Response(
                    {"error": "Invalid notification type"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            return Response({"success": True})

        except User.DoesNotExist:
            return Response(
                {"error": "User not found"}, status=status.HTTP_404_NOT_FOUND
            )
        except (Membership.DoesNotExist, ProjectMembership.DoesNotExist):
            return Response(
                {"error": "Membership not found"}, status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {"error": f"Failed to dismiss notification: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class InviteCodeListView(APIView):
    """List and create invite codes for a club"""

    permission_classes = [IsAuthenticated, IsClubAdmin]

    def get(self, request, club_slug):
        try:
            club = get_object_or_404(Club, club_slug=club_slug)
            invite_codes = InviteCode.objects.filter(club=club).order_by("-created_at")
            serializer = InviteCodeSerializer(invite_codes, many=True)
            return Response(serializer.data)

        except Exception as e:
            return Response(
                {"error": f"Failed to fetch invite codes: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    def post(self, request, club_slug):
        try:
            club = get_object_or_404(Club, club_slug=club_slug)

            # Create invite code
            data = {
                "club": club.id,
                "created_by": request.user.id,
            }

            serializer = InviteCodeSerializer(data=data)
            if serializer.is_valid():
                invite_code = serializer.save()
                return Response(
                    InviteCodeSerializer(invite_code).data,
                    status=status.HTTP_201_CREATED,
                )

            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            return Response(
                {"error": f"Failed to create invite code: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class JoinClubView(APIView):
    """Join a club using an invite code"""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            serializer = JoinClubSerializer(data=request.data)
            if not serializer.is_valid():
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

            invite_code_str = serializer.validated_data["invite_code"]
            invite_code = InviteCode.objects.get(code=invite_code_str)

            # Check if user is already a member of this club
            if Membership.objects.filter(
                user=request.user, club=invite_code.club
            ).exists():
                return Response(
                    {"error": "You are already a member of this club"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Create membership with pending status
            membership = Membership.objects.create(
                user=request.user, club=invite_code.club, status="pending"
            )

            # Add default member role
            default_role, _ = ClubRole.objects.get_or_create(
                club=invite_code.club, role_name="Member"
            )
            membership.roles.add(default_role)

            # Mark invite code as used
            from django.utils import timezone

            invite_code.is_used = True
            invite_code.used_by = request.user
            invite_code.used_at = timezone.now()
            invite_code.save()

            # Return membership data
            membership_serializer = MembershipSerializer(membership)
            return Response(
                {
                    "message": "Successfully joined the club!",
                    "membership": membership_serializer.data,
                },
                status=status.HTTP_201_CREATED,
            )

        except InviteCode.DoesNotExist:
            return Response(
                {"error": "Invalid invite code"},
                status=status.HTTP_404_NOT_FOUND,
            )
        except Exception as e:
            return Response(
                {"error": f"Failed to join club: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class ClubMembershipManagementView(APIView):
    """Manage club memberships - approve pending members, change roles, etc."""

    permission_classes = [IsAuthenticated, IsClubAdmin]

    def get(self, request, club_slug):
        try:
            club = get_object_or_404(Club, club_slug=club_slug)
            memberships = Membership.objects.filter(club=club).select_related("user")

            members_data = []
            for membership in memberships:
                members_data.append(
                    {
                        "id": membership.id,
                        "user_id": membership.user.id,
                        "username": membership.user.username,
                        "first_name": membership.user.first_name,
                        "last_name": membership.user.last_name,
                        "email": membership.user.email,
                        "status": membership.status,
                        "roles": [role.role_name for role in membership.roles.all()],
                        "joined": membership.joined,
                    }
                )

            return Response({"members": members_data})

        except Exception as e:
            return Response(
                {"error": f"Failed to fetch club members: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    def patch(self, request, club_slug, membership_id):
        try:
            club = get_object_or_404(Club, club_slug=club_slug)
            membership = get_object_or_404(Membership, id=membership_id, club=club)

            # Update membership status or roles
            if "status" in request.data:
                membership.status = request.data["status"]
                membership.status_changed = True
                membership.save()

            if "roles" in request.data:
                # Update roles
                role_names = request.data["roles"]
                roles = ClubRole.objects.filter(club=club, role_name__in=role_names)
                membership.roles.set(roles)

            # Return the same format as the GET endpoint
            member_data = {
                "id": membership.id,
                "user_id": membership.user.id,
                "username": membership.user.username,
                "first_name": membership.user.first_name,
                "last_name": membership.user.last_name,
                "email": membership.user.email,
                "status": membership.status,
                "roles": [role.role_name for role in membership.roles.all()],
                "joined": membership.joined,
            }
            return Response(member_data)

        except Exception as e:
            return Response(
                {"error": f"Failed to update membership: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class ProjectClubMembersView(APIView):
    """Get club members for project admins - read-only access to club member information"""

    permission_classes = [IsAuthenticated, IsProjectAdminOrClubAdmin]

    def get(self, request, club_slug):
        try:
            club = get_object_or_404(Club, club_slug=club_slug)
            memberships = Membership.objects.filter(club=club).select_related("user")

            members_data = []
            for membership in memberships:
                members_data.append(
                    {
                        "id": membership.id,
                        "user_id": membership.user.id,
                        "username": membership.user.username,
                        "first_name": membership.user.first_name,
                        "last_name": membership.user.last_name,
                        "email": membership.user.email,
                        "status": membership.status,
                        "roles": [role.role_name for role in membership.roles.all()],
                        "joined": membership.joined,
                    }
                )

            return Response({"members": members_data})

        except Exception as e:
            return Response(
                {"error": f"Failed to fetch club members: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    def patch(self, request, club_slug, membership_id):
        try:
            club = get_object_or_404(Club, club_slug=club_slug)
            membership = get_object_or_404(Membership, id=membership_id, club=club)

            # Update membership status or roles
            if "status" in request.data:
                membership.status = request.data["status"]
                membership.status_changed = True
                membership.save()

            if "roles" in request.data:
                # Update roles
                role_names = request.data["roles"]
                roles = ClubRole.objects.filter(club=club, role_name__in=role_names)
                membership.roles.set(roles)

            # Return the same format as the GET endpoint
            member_data = {
                "id": membership.id,
                "user_id": membership.user.id,
                "username": membership.user.username,
                "first_name": membership.user.first_name,
                "last_name": membership.user.last_name,
                "email": membership.user.email,
                "status": membership.status,
                "roles": [role.role_name for role in membership.roles.all()],
                "joined": membership.joined,
            }
            return Response(member_data)

        except Exception as e:
            return Response(
                {"error": f"Failed to update membership: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
