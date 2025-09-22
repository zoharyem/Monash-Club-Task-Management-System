from django.shortcuts import get_object_or_404
from main.models import Membership, Club, Project, ProjectMembership, ProjectRole
from rest_framework import permissions


class HasClubRole(permissions.BasePermission):
    """
    Custom permission to check if user has a specific club role.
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

            # Check if user has the required role
            has_role = membership.roles.filter(role_name=self.required_role).exists()

            # Debug prints (remove these in production)
            print(f"User: {request.user.username}")
            print(f"Club: {club.club_name}")
            print(f"Required role: {self.required_role}")
            print(f"User roles: {[role.role_name for role in membership.roles.all()]}")
            print(f"Has required role: {has_role}")

            return has_role

        except Club.DoesNotExist:
            print(f"Club '{club_identifier}' not found")
            return False
        except Membership.DoesNotExist:
            print(
                f"User '{request.user.username}' not a member of club '{club_identifier}'"
            )
            return False


class HasProjectRole(permissions.BasePermission):
    """
    Custom permission to check if user has a specific project role.
    """

    required_role = None  # Override in subclasses

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        # Get project identifier from URL (now using project_id)
        project_id = view.kwargs.get("project_id")
        club_identifier = view.kwargs.get("club_name") or view.kwargs.get("club_slug")

        if not project_id:
            return False

        try:
            # Find the project by ID
            if club_identifier:
                # URL pattern like: /clubs/tech-club/projects/123/
                club = Club.objects.get(club_slug=club_identifier)
                project = Project.objects.get(id=project_id, club=club)
            else:
                # URL pattern like: /projects/123/
                project = Project.objects.get(id=project_id)

            # Check if user has membership in this project
            project_membership = ProjectMembership.objects.get(
                user=request.user, project=project
            )

            # Check if user has the required role
            has_role = project_membership.user_role.filter(
                role_name=self.required_role
            ).exists()

            # Debug prints (remove these in production)
            print(f"User: {request.user.username}")
            print(f"Project: {project.project_name}")
            print(f"Required role: {self.required_role}")
            print(
                f"User roles: {[role.role_name for role in project_membership.user_role.all()]}"
            )
            print(f"Has required role: {has_role}")

            return has_role

        except Club.DoesNotExist:
            print(f"Club '{club_name}' not found")
            return False
        except Project.DoesNotExist:
            print(f"Project not found")
            return False
        except ProjectMembership.DoesNotExist:
            print(
                f"User '{request.user.username}' not a member of project '{project.project_name}'"
            )
            return False


class IsOwner(permissions.BasePermission):
    """
    Custom permission: only allow owners of an object to view/edit it.
    """

    def has_permission(self, request, view):
        # assumes your model has a `user` field
        return view.kwargs.get("username") == request.user.username


# Club permission subclasses
class IsClubAdmin(HasClubRole):
    required_role = "admin"


class IsClubMember(HasClubRole):
    required_role = "Member"


# Project permission subclasses
class IsProjectAdmin(HasProjectRole):
    required_role = "admin"


class IsProjectMember(HasProjectRole):
    required_role = "Member"


class IsProjectAdminOrClubAdmin(permissions.BasePermission):
    """
    Permission that allows project admins (of any project in the club) or club admins to access club resources.
    """

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        # Get club identifier from URL parameters
        club_identifier = view.kwargs.get("club_name") or view.kwargs.get("club_slug")

        if not club_identifier:
            return False

        try:
            club = Club.objects.get(club_slug=club_identifier)

            # Check if user is a club admin
            try:
                membership = Membership.objects.get(user=request.user, club=club)
                if membership.roles.filter(role_name="admin").exists():
                    return True
            except Membership.DoesNotExist:
                pass

            # Check if user is a project admin of any project in this club
            project_memberships = ProjectMembership.objects.filter(
                user=request.user, project__club=club
            )

            for project_membership in project_memberships:
                if project_membership.user_role.filter(role_name="admin").exists():
                    return True

            return False

        except Club.DoesNotExist:
            return False


class IsClubAdminOrProjectAdmin(permissions.BasePermission):
    """
    Permission that allows both club admins and project admins to access project resources.
    """

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        # Get club and project from URL parameters
        club_slug = view.kwargs.get("club_slug")
        project_id = view.kwargs.get("project_id")

        if not club_slug:
            return False

        try:
            club = Club.objects.get(club_slug=club_slug)
        except Club.DoesNotExist:
            return False

        # Check if user is club admin
        if self._is_club_admin(request.user, club):
            return True

        # If there's a project_id, check if user is project admin
        if project_id:
            try:
                project = Project.objects.get(id=project_id, club=club)
                return self._is_project_admin(request.user, project)
            except Project.DoesNotExist:
                return False

        return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            admin_roles = membership.roles.filter(role_name__icontains="admin")
            return admin_roles.exists()
        except Membership.DoesNotExist:
            return False

    def _is_project_admin(self, user, project):
        """Check if user is a project admin"""
        try:
            project_membership = ProjectMembership.objects.get(
                user=user, project=project
            )
            admin_roles = project_membership.user_role.filter(
                role_name__icontains="admin"
            )
            return admin_roles.exists()
        except ProjectMembership.DoesNotExist:
            return False


class IsClubAdminOrProjectMember(permissions.BasePermission):
    """
    Permission that allows club admins, project admins, and project members to access project resources.
    """

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        club_identifier = view.kwargs.get("club_name") or view.kwargs.get("club_slug")
        project_id = view.kwargs.get("project_id")

        if not club_identifier:
            return False

        try:
            club = Club.objects.get(club_slug=club_identifier)
        except Club.DoesNotExist:
            return False

        # Check if user is club admin (highest permission)
        if self._is_club_admin(request.user, club):
            return True

        # If there's a project_id, check project membership
        if project_id:
            try:
                project = Project.objects.get(id=project_id, club=club)
                return self._is_project_member(request.user, project)
            except Project.DoesNotExist:
                return False

        return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            admin_roles = membership.roles.filter(role_name__icontains="admin")
            return admin_roles.exists()
        except Membership.DoesNotExist:
            return False

    def _is_project_member(self, user, project):
        """Check if user is a project member (includes admins)"""
        return ProjectMembership.objects.filter(user=user, project=project).exists()


# Bonus: Combined permissions for complex scenarios
class IsClubOrProjectAdmin(permissions.BasePermission):
    """
    User must be either a club admin OR a project admin
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        # Check club admin permission
        club_admin_check = IsClubAdmin().has_permission(request, view)
        if club_admin_check:
            return True

        # Check project admin permission
        project_admin_check = IsProjectAdmin().has_permission(request, view)
        return project_admin_check


class IsClubAdminOrProjectMember(permissions.BasePermission):
    """
    User must be a club admin OR at least a project member
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        # Check club admin permission
        club_admin_check = IsClubAdmin().has_permission(request, view)
        if club_admin_check:
            return True

        # Check project member permission
        project_member_check = IsProjectMember().has_permission(request, view)
        return project_member_check


class IsClubAdminOrProjectAdminReadOnly(permissions.BasePermission):
    """
    User must be a club admin (full access) OR a project admin (read-only access)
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
            return False

        # Check if user is club admin (full access)
        if self._is_club_admin(request.user, club):
            return True

        # Check if user is project admin (read-only access)
        if request.method in permissions.SAFE_METHODS and self._is_project_admin(
            request.user, club
        ):
            return True

        return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            admin_roles = membership.roles.filter(role_name__icontains="admin")
            return admin_roles.exists()
        except Membership.DoesNotExist:
            return False

    def _is_project_admin(self, user, club):
        """Check if user is a project admin for any project in this club"""
        try:
            # Get all projects for this club
            projects = Project.objects.filter(club=club)

            # Check if user is admin of any project in this club
            for project in projects:
                try:
                    membership = ProjectMembership.objects.get(
                        user=user, project=project
                    )
                    admin_roles = membership.user_role.filter(
                        role_name__icontains="admin"
                    )
                    if admin_roles.exists():
                        return True
                except ProjectMembership.DoesNotExist:
                    continue

            return False
        except Exception:
            return False


class IsClubAdminOrProjectMember(permissions.BasePermission):
    """
    User must be a club admin OR a member of any project in the club
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            print(f"Permission denied: User not authenticated")
            return False

        club_slug = view.kwargs.get("club_slug")
        if not club_slug:
            print(f"Permission denied: No club_slug in kwargs")
            return False

        try:
            club = Club.objects.get(club_slug=club_slug)
            print(f"Found club: {club.club_name} (slug: {club.club_slug})")
        except Club.DoesNotExist:
            print(f"Permission denied: Club with slug '{club_slug}' not found")
            return False

        # Check if user is club admin (full access)
        is_club_admin = self._is_club_admin(request.user, club)
        print(f"User {request.user.username} is club admin: {is_club_admin}")
        if is_club_admin:
            return True

        # Check if user is a member of any project in this club
        is_project_member = self._is_project_member(request.user, club)
        print(f"User {request.user.username} is project member: {is_project_member}")
        if is_project_member:
            return True

        print(
            f"Permission denied: User {request.user.username} is neither club admin nor project member"
        )
        return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            print(f"Found membership for user {user.username} in club {club.club_name}")
            admin_roles = membership.roles.filter(role_name__icontains="admin")
            has_admin_role = admin_roles.exists()
            print(f"User {user.username} has admin roles: {has_admin_role}")
            if has_admin_role:
                print(f"Admin roles: {[role.role_name for role in admin_roles]}")
            return has_admin_role
        except Membership.DoesNotExist:
            print(
                f"No membership found for user {user.username} in club {club.club_name}"
            )
            return False

    def _is_project_member(self, user, club):
        """Check if user is a member of any project in this club"""
        try:
            # Get all projects for this club
            projects = Project.objects.filter(club=club)
            print(f"Found {projects.count()} projects in club {club.club_name}")

            # Check if user is a member of any project in this club
            for project in projects:
                is_member = ProjectMembership.objects.filter(
                    user=user, project=project
                ).exists()
                print(
                    f"User {user.username} is member of project {project.project_name}: {is_member}"
                )
                if is_member:
                    return True

            print(
                f"User {user.username} is not a member of any project in club {club.club_name}"
            )
            return False
        except Exception as e:
            print(f"Error checking project membership: {e}")
            return False


class IsClubAdminOrProjectAdminForAddMember(permissions.BasePermission):
    """
    User must be a club admin OR a project admin to add members to projects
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
            return False

        # Check if user is club admin (full access)
        if self._is_club_admin(request.user, club):
            return True

        # Check if user is project admin
        if self._is_project_admin(request.user, project):
            return True

        return False

    def _is_club_admin(self, user, club):
        """Check if user is a club admin"""
        try:
            membership = Membership.objects.get(user=user, club=club)
            admin_roles = membership.roles.filter(role_name__icontains="admin")
            return admin_roles.exists()
        except Membership.DoesNotExist:
            return False

    def _is_project_admin(self, user, project):
        """Check if user is a project admin"""
        try:
            membership = ProjectMembership.objects.get(user=user, project=project)
            admin_roles = membership.user_role.filter(role_name__icontains="admin")
            return admin_roles.exists()
        except ProjectMembership.DoesNotExist:
            return False
