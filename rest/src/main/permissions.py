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

            # Debug logging
            print(f"HasClubRole - User: {request.user.username}")
            print(f"HasClubRole - Club: {club.club_name}")
            print(f"HasClubRole - Required role: {self.required_role}")
            print(
                f"HasClubRole - User roles: {[role.role_name for role in membership.roles.all()]}"
            )
            print(f"HasClubRole - Has required role: {has_role}")

            return has_role
        except Club.DoesNotExist:
            print(f"HasClubRole - Club '{club_identifier}' not found")
            return False
        except Membership.DoesNotExist:
            print(
                f"HasClubRole - User '{request.user.username}' not a member of club '{club_identifier}'"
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

            # Debug logging
            print(f"HasProjectRole - User: {request.user.username}")
            print(f"HasProjectRole - Project: {project.project_name}")
            print(f"HasProjectRole - Required role: {self.required_role}")
            print(
                f"HasProjectRole - User roles: {[role.role_name for role in project_membership.user_role.all()]}"
            )
            print(f"HasProjectRole - Has required role: {has_role}")

            return has_role
        except Club.DoesNotExist:
            print(f"HasProjectRole - Club '{club_identifier}' not found")
            return False
        except Project.DoesNotExist:
            print(f"HasProjectRole - Project {project_id} not found")
            return False
        except ProjectMembership.DoesNotExist:
            print(
                f"HasProjectRole - User '{request.user.username}' not a member of project '{project.project_name}'"
            )
            return False


class IsOwner(permissions.BasePermission):
    """
    Custom permission: only allow owners of an object to view/edit it.
    """

    def has_permission(self, request, view):
        return view.kwargs.get("username") == request.user.username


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
            print(f"IsClubAdminOrProjectAdmin - User not authenticated")
            return False

        club_identifier = view.kwargs.get("club_name") or view.kwargs.get("club_slug")
        project_id = view.kwargs.get("project_id")

        if not club_identifier:
            print(f"IsClubAdminOrProjectAdmin - No club identifier found")
            return False

        try:
            club = Club.objects.get(club_slug=club_identifier)
            print(
                f"IsClubAdminOrProjectAdmin - Checking permissions for user {request.user.username} in club {club.club_name}"
            )

            # Check if user is club admin
            is_club_admin = self._is_club_admin(request.user, club)
            print(f"IsClubAdminOrProjectAdmin - Is club admin: {is_club_admin}")
            if is_club_admin:
                return True

            # If there's a project_id, check if user is project admin
            if project_id:
                try:
                    project = Project.objects.get(id=project_id, club=club)
                    is_project_admin = self._is_project_admin(request.user, project)
                    print(
                        f"IsClubAdminOrProjectAdmin - Is project admin: {is_project_admin}"
                    )
                    return is_project_admin
                except Project.DoesNotExist:
                    print(f"IsClubAdminOrProjectAdmin - Project {project_id} not found")
                    return False

            print(
                f"IsClubAdminOrProjectAdmin - No project_id provided and not club admin"
            )
            return False
        except Club.DoesNotExist:
            print(f"IsClubAdminOrProjectAdmin - Club '{club_identifier}' not found")
            return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            is_admin = membership.roles.filter(role_name="admin").exists()
            print(
                f"IsClubAdminOrProjectAdmin._is_club_admin - User {user.username} is club admin: {is_admin}"
            )
            return is_admin
        except Membership.DoesNotExist:
            print(
                f"IsClubAdminOrProjectAdmin._is_club_admin - User {user.username} not a member of club {club.club_name}"
            )
            return False

    def _is_project_admin(self, user, project):
        """Check if user is a project admin"""
        try:
            project_membership = ProjectMembership.objects.get(
                user=user, project=project
            )
            is_admin = project_membership.user_role.filter(role_name="admin").exists()
            print(
                f"IsClubAdminOrProjectAdmin._is_project_admin - User {user.username} is project admin: {is_admin}"
            )
            return is_admin
        except ProjectMembership.DoesNotExist:
            print(
                f"IsClubAdminOrProjectAdmin._is_project_admin - User {user.username} not a member of project {project.project_name}"
            )
            return False


class IsProjectAdminOrClubAdmin(permissions.BasePermission):
    """
    User must be either a project admin (of any project in the club) OR a club admin.
    Used for accessing club resources as a project admin.
    """

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            print(f"IsProjectAdminOrClubAdmin - User not authenticated")
            return False

        club_identifier = view.kwargs.get("club_name") or view.kwargs.get("club_slug")
        if not club_identifier:
            print(f"IsProjectAdminOrClubAdmin - No club identifier found")
            return False

        try:
            club = Club.objects.get(club_slug=club_identifier)
            print(
                f"IsProjectAdminOrClubAdmin - Checking permissions for user {request.user.username} in club {club.club_name}"
            )

            # Check if user is a club admin
            is_club_admin = self._is_club_admin(request.user, club)
            print(f"IsProjectAdminOrClubAdmin - Is club admin: {is_club_admin}")
            if is_club_admin:
                return True

            # Check if user is a project admin of any project in this club
            project_memberships = ProjectMembership.objects.filter(
                user=request.user, project__club=club
            )
            print(
                f"IsProjectAdminOrClubAdmin - Found {project_memberships.count()} project memberships"
            )

            for project_membership in project_memberships:
                is_project_admin = project_membership.user_role.filter(
                    role_name="admin"
                ).exists()
                print(
                    f"IsProjectAdminOrClubAdmin - Project {project_membership.project.project_name} admin: {is_project_admin}"
                )
                if is_project_admin:
                    return True

            print(
                f"IsProjectAdminOrClubAdmin - User {request.user.username} is neither club admin nor project admin"
            )
            return False
        except Club.DoesNotExist:
            print(f"IsProjectAdminOrClubAdmin - Club '{club_identifier}' not found")
            return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            is_admin = membership.roles.filter(role_name="admin").exists()
            print(
                f"IsProjectAdminOrClubAdmin._is_club_admin - User {user.username} is club admin: {is_admin}"
            )
            return is_admin
        except Membership.DoesNotExist:
            print(
                f"IsProjectAdminOrClubAdmin._is_club_admin - User {user.username} not a member of club {club.club_name}"
            )
            return False


class IsClubAdminOrProjectMember(permissions.BasePermission):
    """
    User must be either a club admin OR a member of any project in the club.
    Used for general club access.
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            print(f"IsClubAdminOrProjectMember - User not authenticated")
            return False

        club_identifier = view.kwargs.get("club_name") or view.kwargs.get("club_slug")
        if not club_identifier:
            print(f"IsClubAdminOrProjectMember - No club identifier found")
            return False

        try:
            club = Club.objects.get(club_slug=club_identifier)
            print(
                f"IsClubAdminOrProjectMember - Checking permissions for user {request.user.username} in club {club.club_name}"
            )

            # Check if user is club admin
            is_club_admin = self._is_club_admin(request.user, club)
            print(f"IsClubAdminOrProjectMember - Is club admin: {is_club_admin}")
            if is_club_admin:
                return True

            # Check if user is a member of any project in this club
            is_project_member = self._is_project_member(request.user, club)
            print(
                f"IsClubAdminOrProjectMember - Is project member: {is_project_member}"
            )
            return is_project_member
        except Club.DoesNotExist:
            print(f"IsClubAdminOrProjectMember - Club '{club_identifier}' not found")
            return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            is_admin = membership.roles.filter(role_name="admin").exists()
            print(
                f"IsClubAdminOrProjectMember._is_club_admin - User {user.username} is club admin: {is_admin}"
            )
            return is_admin
        except Membership.DoesNotExist:
            print(
                f"IsClubAdminOrProjectMember._is_club_admin - User {user.username} not a member of club {club.club_name}"
            )
            return False

    def _is_project_member(self, user, club):
        """Check if user is a member of any project in this club"""
        is_member = ProjectMembership.objects.filter(
            user=user, project__club=club
        ).exists()
        print(
            f"IsClubAdminOrProjectMember._is_project_member - User {user.username} is project member: {is_member}"
        )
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
            print(f"IsClubAdminOrProjectAdminForAddMember - User not authenticated")
            return False

        club_slug = view.kwargs.get("club_slug")
        project_id = view.kwargs.get("project_id")

        if not club_slug or not project_id:
            print(
                f"IsClubAdminOrProjectAdminForAddMember - Missing club_slug or project_id"
            )
            return False

        try:
            club = Club.objects.get(club_slug=club_slug)
            project = Project.objects.get(id=project_id, club=club)
            print(
                f"IsClubAdminOrProjectAdminForAddMember - Checking permissions for user {request.user.username} in club {club.club_name}, project {project.project_name}"
            )
        except (Club.DoesNotExist, Project.DoesNotExist):
            print(f"IsClubAdminOrProjectAdminForAddMember - Club or project not found")
            return False

        # Check if user is club admin
        is_club_admin = self._is_club_admin(request.user, club)
        print(f"IsClubAdminOrProjectAdminForAddMember - Is club admin: {is_club_admin}")
        if is_club_admin:
            return True

        # Check if user is project admin
        is_project_admin = self._is_project_admin(request.user, project)
        print(
            f"IsClubAdminOrProjectAdminForAddMember - Is project admin: {is_project_admin}"
        )
        return is_project_admin

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            is_admin = membership.roles.filter(role_name="admin").exists()
            print(
                f"IsClubAdminOrProjectAdminForAddMember._is_club_admin - User {user.username} is club admin: {is_admin}"
            )
            return is_admin
        except Membership.DoesNotExist:
            print(
                f"IsClubAdminOrProjectAdminForAddMember._is_club_admin - User {user.username} not a member of club {club.club_name}"
            )
            return False

    def _is_project_admin(self, user, project):
        """Check if user is a project admin"""
        try:
            membership = ProjectMembership.objects.get(user=user, project=project)
            is_admin = membership.user_role.filter(role_name="admin").exists()
            print(
                f"IsClubAdminOrProjectAdminForAddMember._is_project_admin - User {user.username} is project admin: {is_admin}"
            )
            return is_admin
        except ProjectMembership.DoesNotExist:
            print(
                f"IsClubAdminOrProjectAdminForAddMember._is_project_admin - User {user.username} not a member of project {project.project_name}"
            )
            return False


class IsClubAdminOrProjectAdminReadOnly(permissions.BasePermission):
    """
    User must be a club admin (full access) OR a project admin (read-only access).
    Used for read-only operations where project admins can view but not modify.
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            print(f"IsClubAdminOrProjectAdminReadOnly - User not authenticated")
            return False

        club_slug = view.kwargs.get("club_slug")
        if not club_slug:
            print(f"IsClubAdminOrProjectAdminReadOnly - No club_slug found")
            return False

        try:
            club = Club.objects.get(club_slug=club_slug)
            print(
                f"IsClubAdminOrProjectAdminReadOnly - Checking permissions for user {request.user.username} in club {club.club_name}, method: {request.method}"
            )
        except Club.DoesNotExist:
            print(f"IsClubAdminOrProjectAdminReadOnly - Club '{club_slug}' not found")
            return False

        # Check if user is club admin (full access)
        is_club_admin = self._is_club_admin(request.user, club)
        print(f"IsClubAdminOrProjectAdminReadOnly - Is club admin: {is_club_admin}")
        if is_club_admin:
            return True

        # Check if user is project admin (read-only access)
        if request.method in permissions.SAFE_METHODS:
            is_project_admin = self._is_project_admin(request.user, club)
            print(
                f"IsClubAdminOrProjectAdminReadOnly - Is project admin (read-only): {is_project_admin}"
            )
            return is_project_admin
        else:
            print(
                f"IsClubAdminOrProjectAdminReadOnly - Non-safe method {request.method} requires club admin"
            )
            return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            is_admin = membership.roles.filter(role_name="admin").exists()
            print(
                f"IsClubAdminOrProjectAdminReadOnly._is_club_admin - User {user.username} is club admin: {is_admin}"
            )
            return is_admin
        except Membership.DoesNotExist:
            print(
                f"IsClubAdminOrProjectAdminReadOnly._is_club_admin - User {user.username} not a member of club {club.club_name}"
            )
            return False

    def _is_project_admin(self, user, club):
        """Check if user is a project admin for any project in this club"""
        project_memberships = ProjectMembership.objects.filter(
            user=user, project__club=club
        )
        print(
            f"IsClubAdminOrProjectAdminReadOnly._is_project_admin - Found {project_memberships.count()} project memberships for user {user.username}"
        )

        for project_membership in project_memberships:
            is_project_admin = project_membership.user_role.filter(
                role_name="admin"
            ).exists()
            print(
                f"IsClubAdminOrProjectAdminReadOnly._is_project_admin - Project {project_membership.project.project_name} admin: {is_project_admin}"
            )
            if is_project_admin:
                return True

        print(
            f"IsClubAdminOrProjectAdminReadOnly._is_project_admin - User {user.username} is not a project admin of any project in club {club.club_name}"
        )
        return False
