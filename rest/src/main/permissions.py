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
            
        club_name = view.kwargs.get('club_name')
        if not club_name:
            return False 
        
        try:
            club = Club.objects.get(club_slug=club_name)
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
            print(f"Club '{club_name}' not found")
            return False
        except Membership.DoesNotExist:
            print(f"User '{request.user.username}' not a member of club '{club_name}'")
            return False

class HasProjectRole(permissions.BasePermission):
    """
    Custom permission to check if user has a specific project role.
    """
    required_role = None  # Override in subclasses
    
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
            
        # Get project identifier from URL (could be project name or ID)
        project_name = view.kwargs.get('project_name')
        project_id = view.kwargs.get('project_id')
        club_name = view.kwargs.get('club_name')  # Often projects are nested under clubs
        
        if not (project_name or project_id):
            return False
        
        try:
            # Find the project
            if project_name and club_name:
                # URL pattern like: /clubs/tech-club/projects/website-redesign/
                club = Club.objects.get(club_name=club_name)
                project = Project.objects.get(project_name=project_name, club=club)
            elif project_name:
                # URL pattern like: /projects/website-redesign/
                project = Project.objects.get(project_name=project_name)
            elif project_id:
                # URL pattern like: /projects/123/
                project = Project.objects.get(id=project_id)
            
            # Check if user has membership in this project
            project_membership = ProjectMembership.objects.get(
                user=request.user, 
                project=project
            )
            
            # Check if user has the required role
            has_role = project_membership.user_role.filter(role_name=self.required_role).exists()
            
            # Debug prints (remove these in production)
            print(f"User: {request.user.username}")
            print(f"Project: {project.project_name}")
            print(f"Required role: {self.required_role}")
            print(f"User roles: {[role.role_name for role in project_membership.user_role.all()]}")
            print(f"Has required role: {has_role}")
            
            return has_role
            
        except Club.DoesNotExist:
            print(f"Club '{club_name}' not found")
            return False
        except Project.DoesNotExist:
            print(f"Project not found")
            return False
        except ProjectMembership.DoesNotExist:
            print(f"User '{request.user.username}' not a member of project '{project.project_name}'")
            return False

class IsOwner(permissions.BasePermission):
    """
    Custom permission: only allow owners of an object to view/edit it.
    """

    def has_permission(self, request, view):
        # assumes your model has a `user` field

        print(view.kwargs.get('username'))
        print(request.user.username)
        return view.kwargs.get('username') == request.user.username

# Club permission subclasses
class IsClubAdmin(HasClubRole):
    required_role = 'admin'

class IsClubMember(HasClubRole):
    required_role = 'member'

# Project permission subclasses  
class IsProjectAdmin(HasProjectRole):
    required_role = 'admin'

class IsProjectMember(HasProjectRole):
    required_role = 'member'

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
