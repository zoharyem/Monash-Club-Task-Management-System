from django.shortcuts import get_object_or_404
from main.models import Membership, Club, Project, ProjectMembership, ProjectRole
from rest_framework import permissions


class HasClubRole(permissions.BasePermission):
    """
    Base permission to check if user has a specific club role.
    """

    required_role = None  # Override in subclasses

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        # Check for both club_name and club_slug in URL kwargs
        club_identifier = view.kwargs.get("club_name") or view.kwargs.get("club_slug")
        if not club_identifier:
            return False

        try:
            club = Club.objects.get(club_slug=club_identifier)
            membership = Membership.objects.get(user=request.user, club=club)
            has_role = membership.roles.filter(role_name=self.required_role).exists()

            if not has_role:
                print(
                    f"Permission denied: User {request.user.username} lacks required role '{self.required_role}' for club '{club.club_name}'"
                )

            return has_role
        except Club.DoesNotExist:
            print(f"Permission denied: Club '{club_identifier}' not found")
            return False
        except Membership.DoesNotExist:
            print(
                f"Permission denied: User '{request.user.username}' not a member of club '{club_identifier}'"
            )
            return False


class HasProjectRole(permissions.BasePermission):
    """
    Base permission to check if user has a specific project role.
    """

    required_role = None  # Override in subclasses

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        project_id = view.kwargs.get("project_id")
        club_identifier = view.kwargs.get("club_name") or view.kwargs.get("club_slug")

        if not project_id:
            return False

        try:
            if club_identifier:
                club = Club.objects.get(club_slug=club_identifier)
                project = Project.objects.get(id=project_id, club=club)
            else:
                project = Project.objects.get(id=project_id)

            project_membership = ProjectMembership.objects.get(
                user=request.user, project=project
            )
            has_role = project_membership.user_role.filter(
                role_name=self.required_role
            ).exists()

            if not has_role:
                print(
                    f"Permission denied: User {request.user.username} lacks required role '{self.required_role}' for project '{project.project_name}'"
                )

            return has_role
        except Club.DoesNotExist:
            print(f"Permission denied: Club '{club_identifier}' not found")
            return False
        except Project.DoesNotExist:
            print(f"Permission denied: Project {project_id} not found")
            return False
        except ProjectMembership.DoesNotExist:
            print(
                f"Permission denied: User '{request.user.username}' not a member of project {project_id}"
            )
            return False


class IsOwner(permissions.BasePermission):
    """
    Custom permission: only allow owners of an object to view/edit it.
    """

    def has_permission(self, request, view):
        return view.kwargs.get("username") == request.user.username


class IsTaskOwnerOrProjectAdmin(permissions.BasePermission):
    """
    Permission for subtask management:
    - User assigned to the parent task can manage its subtasks
    - Project admins can manage subtasks
    - Club admins can manage subtasks
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        club_slug = view.kwargs.get("club_slug")
        project_id = view.kwargs.get("project_id")
        task_pk = view.kwargs.get("task_pk")

        if not all([club_slug, project_id, task_pk]):
            return False

        try:
            from main.models import Club, Project, Task

            club = Club.objects.get(club_slug=club_slug)
            project = Project.objects.get(id=project_id, club=club)
            parent_task = Task.objects.get(id=task_pk, task_project=project)

            # Check if user is assigned to the parent task
            if parent_task.task_user == request.user:
                return True

            # Check if user is a club admin
            is_club_admin = self._is_club_admin(request.user, club)
            if is_club_admin:
                return True

            # Check if user is a project admin
            is_project_admin = self._is_project_admin(request.user, project)
            if is_project_admin:
                return True

            print(
                f"Permission denied: User {request.user.username} is not assigned to task {task_pk}, "
                f"not a project admin, and not a club admin"
            )
            return False

        except (Club.DoesNotExist, Project.DoesNotExist, Task.DoesNotExist) as e:
            print(f"Permission denied: {str(e)}")
            return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            from main.models import Membership

            membership = Membership.objects.get(user=user, club=club)
            return membership.roles.filter(role_name="admin").exists()
        except Membership.DoesNotExist:
            return False

    def _is_project_admin(self, user, project):
        """Check if user is a project admin"""
        try:
            from main.models import ProjectMembership

            membership = ProjectMembership.objects.get(user=user, project=project)
            return membership.user_role.filter(role_name="admin").exists()
        except ProjectMembership.DoesNotExist:
            return False


# =============================================================================
# BASIC ROLE PERMISSIONS
# =============================================================================


class IsClubAdmin(HasClubRole):
    """User must be a club admin"""

    required_role = "admin"


class IsClubMember(HasClubRole):
    """User must be a club member"""

    required_role = "Member"


class IsProjectAdmin(HasProjectRole):
    """User must be a project admin"""

    required_role = "admin"


class IsProjectMember(HasProjectRole):
    """User must be a project member"""

    required_role = "Member"


# =============================================================================
# COMBINED PERMISSIONS
# =============================================================================


class IsClubAdminOrProjectAdmin(permissions.BasePermission):
    """
    User must be either a club admin OR a project admin.
    Used for project management operations.
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        club_identifier = view.kwargs.get("club_name") or view.kwargs.get("club_slug")
        project_id = view.kwargs.get("project_id")

        if not club_identifier:
            return False

        try:
            club = Club.objects.get(club_slug=club_identifier)

            # Check if user is club admin
            is_club_admin = self._is_club_admin(request.user, club)
            if is_club_admin:
                return True

            # If there's a project_id, check if user is project admin
            if project_id:
                try:
                    project = Project.objects.get(id=project_id, club=club)
                    is_project_admin = self._is_project_admin(request.user, project)
                    if not is_project_admin:
                        print(
                            f"Permission denied: User {request.user.username} is neither club admin nor project admin for project '{project.project_name}'"
                        )
                    return is_project_admin
                except Project.DoesNotExist:
                    print(
                        f"Permission denied: Project {project_id} not found in club '{club.club_name}'"
                    )
                    return False

            print(
                f"Permission denied: User {request.user.username} is not club admin and no project_id provided"
            )
            return False
        except Club.DoesNotExist:
            print(f"Permission denied: Club '{club_identifier}' not found")
            return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            is_admin = membership.roles.filter(role_name="admin").exists()
            return is_admin
        except Membership.DoesNotExist:
            return False

    def _is_project_admin(self, user, project):
        """Check if user is a project admin"""
        try:
            project_membership = ProjectMembership.objects.get(
                user=user, project=project
            )
            is_admin = project_membership.user_role.filter(role_name="admin").exists()
            return is_admin
        except ProjectMembership.DoesNotExist:
            return False


class IsProjectAdminOrClubAdmin(permissions.BasePermission):
    """
    User must be either a project admin (of any project in the club) OR a club admin.
    Used for accessing club resources as a project admin.
    """

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        club_identifier = view.kwargs.get("club_name") or view.kwargs.get("club_slug")
        if not club_identifier:
            return False

        try:
            club = Club.objects.get(club_slug=club_identifier)

            # Check if user is a club admin
            is_club_admin = self._is_club_admin(request.user, club)
            if is_club_admin:
                return True

            # Check if user is a project admin of any project in this club
            project_memberships = ProjectMembership.objects.filter(
                user=request.user, project__club=club
            )

            for project_membership in project_memberships:
                is_project_admin = project_membership.user_role.filter(
                    role_name="admin"
                ).exists()
                if is_project_admin:
                    return True

            print(
                f"Permission denied: User {request.user.username} is neither club admin nor project admin for any project in club '{club.club_name}'"
            )
            return False
        except Club.DoesNotExist:
            print(f"Permission denied: Club '{club_identifier}' not found")
            return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            is_admin = membership.roles.filter(role_name="admin").exists()
            return is_admin
        except Membership.DoesNotExist:
            return False


class IsClubAdminOrProjectMember(permissions.BasePermission):
    """
    User must be either a club admin OR a member of any project in the club.
    Used for general club access.
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        club_identifier = view.kwargs.get("club_name") or view.kwargs.get("club_slug")
        if not club_identifier:
            return False

        try:
            club = Club.objects.get(club_slug=club_identifier)

            # Check if user is club admin
            is_club_admin = self._is_club_admin(request.user, club)
            if is_club_admin:
                return True

            # Check if user is a member of any project in this club
            is_project_member = self._is_project_member(request.user, club)
            if not is_project_member:
                print(
                    f"Permission denied: User {request.user.username} is neither club admin nor project member for club '{club.club_name}'"
                )
            return is_project_member
        except Club.DoesNotExist:
            print(f"Permission denied: Club '{club_identifier}' not found")
            return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            is_admin = membership.roles.filter(role_name="admin").exists()
            return is_admin
        except Membership.DoesNotExist:
            return False

    def _is_project_member(self, user, club):
        """Check if user is a member of any project in this club"""
        is_member = ProjectMembership.objects.filter(
            user=user, project__club=club
        ).exists()
        return is_member


# =============================================================================
# SPECIALIZED PERMISSIONS
# =============================================================================


class IsClubAdminOrProjectAdminForAddMember(permissions.BasePermission):
    """
    User must be a club admin OR a project admin to add members to projects.
    Specialized permission for member addition operations.
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        club_slug = view.kwargs.get("club_slug")
        project_id = view.kwargs.get("project_id")

        if not club_slug or not project_id:
            return False

        try:
            club = Club.objects.get(club_slug=club_slug)
            project = Project.objects.get(id=project_id, club=club)
        except (Club.DoesNotExist, Project.DoesNotExist):
            print(
                f"Permission denied: Club '{club_slug}' or project {project_id} not found"
            )
            return False

        # Check if user is club admin
        is_club_admin = self._is_club_admin(request.user, club)
        if is_club_admin:
            return True

        # Check if user is project admin
        is_project_admin = self._is_project_admin(request.user, project)
        if not is_project_admin:
            print(
                f"Permission denied: User {request.user.username} is neither club admin nor project admin for project '{project.project_name}'"
            )
        return is_project_admin

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            is_admin = membership.roles.filter(role_name="admin").exists()
            return is_admin
        except Membership.DoesNotExist:
            return False

    def _is_project_admin(self, user, project):
        """Check if user is a project admin"""
        try:
            membership = ProjectMembership.objects.get(user=user, project=project)
            is_admin = membership.user_role.filter(role_name="admin").exists()
            return is_admin
        except ProjectMembership.DoesNotExist:
            return False


class IsClubAdminOrProjectAdminReadOnly(permissions.BasePermission):
    """
    User must be a club admin (full access) OR a project admin (read-only access).
    Used for read-only operations where project admins can view but not modify.
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        club_slug = view.kwargs.get("club_slug")
        if not club_slug:
            return False

        try:
            club = Club.objects.get(club_slug=club_slug)
        except Club.DoesNotExist:
            print(f"Permission denied: Club '{club_slug}' not found")
            return False

        # Check if user is club admin (full access)
        is_club_admin = self._is_club_admin(request.user, club)
        if is_club_admin:
            return True

        # Check if user is project admin (read-only access)
        if request.method in permissions.SAFE_METHODS:
            is_project_admin = self._is_project_admin(request.user, club)
            if not is_project_admin:
                print(
                    f"Permission denied: User {request.user.username} is neither club admin nor project admin for club '{club.club_name}' (read-only access)"
                )
            return is_project_admin
        else:
            print(
                f"Permission denied: User {request.user.username} is not club admin for non-safe method '{request.method}' on club '{club.club_name}'"
            )
            return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            is_admin = membership.roles.filter(role_name="admin").exists()
            return is_admin
        except Membership.DoesNotExist:
            return False

    def _is_project_admin(self, user, club):
        """Check if user is a project admin for any project in this club"""
        project_memberships = ProjectMembership.objects.filter(
            user=user, project__club=club
        )

        for project_membership in project_memberships:
            is_project_admin = project_membership.user_role.filter(
                role_name="admin"
            ).exists()
            if is_project_admin:
                return True

        return False
