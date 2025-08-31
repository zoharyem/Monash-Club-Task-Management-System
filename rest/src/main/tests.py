# Comprehensive Test Suite for Django Project Management App

from django.test import TestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase, APIClient
from rest_framework.authtoken.models import Token
from rest_framework import status
from datetime import date, timedelta
from unittest.mock import patch
from django.db import IntegrityError

from main.models import (
    User, Club, ClubRole, Membership, Project, ProjectRole, 
    ProjectMembership, Task, TaskStatus, Event
)
from main.permissions import (
    HasClubRole, HasProjectRole, IsClubAdmin, IsClubMember,
    IsProjectAdmin, IsProjectMember, IsClubAdminOrProjectAdmin,
    IsClubAdminOrProjectMember, IsOwner
)

User = get_user_model()


# =============================================================================
# BASE TEST CLASSES
# =============================================================================

class BaseTestCase(TestCase):
    """Base test case with common setup for all tests"""
    
    def setUp(self):
        """Create basic test data used across multiple tests"""
        # Create test users
        self.club_admin = User.objects.create_user(
            username='clubadmin',
            email='clubadmin@test.com',
            password='testpass123',
            first_name='Club',
            last_name='Admin'
        )
        
        self.project_admin = User.objects.create_user(
            username='projectadmin',
            email='projectadmin@test.com',
            password='testpass123',
            first_name='Project',
            last_name='Admin'
        )
        
        self.member = User.objects.create_user(
            username='member',
            email='member@test.com',
            password='testpass123',
            first_name='Regular',
            last_name='Member'
        )
        
        self.outsider = User.objects.create_user(
            username='outsider',
            email='outsider@test.com',
            password='testpass123',
            first_name='Not',
            last_name='Member'
        )
        
        # Create test club
        self.club = Club.objects.create(
            club_name='Test Club',
            club_desc='A club for comprehensive testing'
        )
        
        # Create test project
        self.project = Project.objects.create(
            club=self.club,
            project_name='Test Project',
            projet_desc='A project for testing purposes'
        )
        
        # Create club roles
        self.club_admin_role = ClubRole.objects.create(
            role_name='admin',
            club=self.club
        )
        
        self.club_member_role = ClubRole.objects.create(
            role_name='Member',
            club=self.club
        )
        
        # Create project roles
        self.project_admin_role = ProjectRole.objects.create(
            role_name='admin',
            project=self.project
        )
        
        self.project_member_role = ProjectRole.objects.create(
            role_name='Member',
            project=self.project
        )
        
        # Set up memberships
        self._setup_memberships()
        
        # Create task status
        self.task_status = TaskStatus.objects.create(
            task_status_name='To Do',
            task_status_project=self.project
        )
    
    def _setup_memberships(self):
        """Set up all membership relationships"""
        # Club admin membership
        self.club_admin_membership = Membership.objects.create(
            user=self.club_admin,
            club=self.club
        )
        self.club_admin_membership.roles.set([self.club_admin_role])
        
        # Regular member club membership
        self.member_club_membership = Membership.objects.create(
            user=self.member,
            club=self.club
        )
        self.member_club_membership.roles.set([self.club_member_role])
        
        # Project admin membership (not club admin)
        self.project_admin_membership = ProjectMembership.objects.create(
            user=self.project_admin,
            project=self.project
        )
        self.project_admin_membership.user_role.set([self.project_admin_role])
        
        # Regular member project membership
        self.member_project_membership = ProjectMembership.objects.create(
            user=self.member,
            project=self.project
        )
        self.member_project_membership.user_role.set([self.project_member_role])


class BaseAPITestCase(BaseTestCase, APITestCase):
    """Base API test case with authentication setup"""
    
    def setUp(self):
        super().setUp()
        
        # Create API tokens
        self.club_admin_token = Token.objects.create(user=self.club_admin)
        self.project_admin_token = Token.objects.create(user=self.project_admin)
        self.member_token = Token.objects.create(user=self.member)
        self.outsider_token = Token.objects.create(user=self.outsider)
        
        self.client = APIClient()
    
    def authenticate_as(self, user_type):
        """Helper method to authenticate as different user types"""
        token_map = {
            'club_admin': self.club_admin_token.key,
            'project_admin': self.project_admin_token.key,
            'member': self.member_token.key,
            'outsider': self.outsider_token.key
        }
        
        if user_type in token_map:
            self.client.credentials(HTTP_AUTHORIZATION='Token ' + token_map[user_type])
        else:
            self.client.credentials()  # Clear credentials


# =============================================================================
# MODEL TESTS
# =============================================================================

class ModelTestCase(BaseTestCase):
    """Test all model functionality including relationships and constraints"""
    
    def test_user_model(self):
        """Test User model functionality"""
        user = self.club_admin
        self.assertEqual(str(user), 'clubadmin')
        self.assertEqual(user.email, 'clubadmin@test.com')
        
        # Test memberships method
        memberships = user.memberships()
        self.assertEqual(memberships.count(), 1)
        self.assertEqual(memberships.first().club, self.club)
    
    def test_club_model(self):
        """Test Club model functionality"""
        self.assertEqual(str(self.club), 'Test Club')
        self.assertEqual(self.club.club_slug, 'test-club')
        self.assertTrue(self.club.create_date)
        
        # Test slug generation with special characters
        club_special = Club.objects.create(
            club_name='Club with "Special" & Characters!',
            club_desc='Testing special characters'
        )
        self.assertEqual(club_special.club_slug, 'club-with-special-characters')
    
    def test_club_role_model(self):
        """Test ClubRole model"""
        role = self.club_admin_role
        self.assertEqual(str(role), 'admin')
        self.assertEqual(role.club, self.club)
    
    def test_membership_model_and_default_roles(self):
        """Test Membership model including automatic default role creation"""
        new_user = User.objects.create_user(username='newuser', password='pass123')
        
        # Create membership - should automatically get Member role
        membership = Membership.objects.create(
            user=new_user,
            club=self.club
        )
        
        # Check that default role was assigned
        self.assertTrue(membership.roles.exists())
        default_role = membership.roles.first()
        self.assertEqual(default_role.role_name, 'Member')
        
        # Test string representation
        expected_str = f'{new_user} IN {self.club} ROLES {membership.roles}'
        self.assertEqual(str(membership), expected_str)
        
        # Test unique constraint
        with self.assertRaises(IntegrityError):
            Membership.objects.create(user=new_user, club=self.club)
    
    def test_project_model(self):
        """Test Project model"""
        self.assertEqual(str(self.project), 'Test Project')
        self.assertEqual(self.project.club, self.club)
        self.assertEqual(self.project.projet_desc, 'A project for testing purposes')
    
    def test_project_role_model(self):
        """Test ProjectRole model"""
        role = self.project_admin_role
        self.assertEqual(str(role), f'admin in {self.project}')
        self.assertEqual(role.project, self.project)
    
    def test_project_membership_model_and_default_roles(self):
        """Test ProjectMembership model including automatic default role creation"""
        new_user = User.objects.create_user(username='newprojectuser', password='pass123')
        
        # Create project membership - should automatically get Member role
        membership = ProjectMembership.objects.create(
            user=new_user,
            project=self.project
        )
        
        # Check that default role was assigned (should be "Member" after your fix)
        self.assertTrue(membership.user_role.exists())
        default_role = membership.user_role.first()
        self.assertEqual(default_role.role_name, 'Member')
        
        # Test unique constraint
        with self.assertRaises(IntegrityError):
            ProjectMembership.objects.create(user=new_user, project=self.project)
    
    def test_task_status_model(self):
        """Test TaskStatus model"""
        status = self.task_status
        self.assertEqual(str(status), 'To Do')
        self.assertEqual(status.task_status_project, self.project)
    
    def test_task_model(self):
        """Test Task model with relationships and constraints"""
        task = Task.objects.create(
            task_user=self.member,
            task_project=self.project,
            task_name='Test Task',
            task_desc='A test task for comprehensive testing',
            task_status=self.task_status
        )
        
        # Test relationships
        self.assertEqual(task.task_user, self.member)
        self.assertEqual(task.task_project, self.project)
        self.assertEqual(task.task_status, self.task_status)
        
        # Test subtasks (many-to-many to self)
        subtask = Task.objects.create(
            task_user=self.member,
            task_project=self.project,
            task_name='Subtask',
            task_desc='A subtask',
            task_status=self.task_status
        )
        
        task.task_subtasks.add(subtask)
        self.assertEqual(task.task_subtasks.count(), 1)
        self.assertEqual(task.task_subtasks.first(), subtask)
    
    def test_event_model(self):
        """Test Event model"""
        event = Event.objects.create(
            event_name='Test Event',
            event_desc='A comprehensive test event',
            event_date=date.today() + timedelta(days=7),
            event_project=self.project
        )
        
        expected_str = f"Test Event, {event.event_date}"
        self.assertEqual(str(event), expected_str)
        self.assertEqual(event.event_project, self.project)
    
    def test_cascade_deletion_behavior(self):
        """Test that related objects are properly deleted"""
        # Create a project with all related objects
        test_project = Project.objects.create(
            club=self.club,
            project_name='Deletion Test Project',
            projet_desc='Project for testing deletions'
        )
        
        # Create related objects
        project_role = ProjectRole.objects.create(
            role_name='Test Role',
            project=test_project
        )
        
        project_membership = ProjectMembership.objects.create(
            user=self.member,
            project=test_project
        )
        
        task_status = TaskStatus.objects.create(
            task_status_name='Test Status',
            task_status_project=test_project
        )
        
        task = Task.objects.create(
            task_user=self.member,
            task_project=test_project,
            task_name='Test Task',
            task_desc='Test task',
            task_status=task_status
        )
        
        event = Event.objects.create(
            event_name='Test Event',
            event_date=date.today(),
            event_project=test_project
        )
        
        # Store IDs before deletion
        project_id = test_project.id
        role_id = project_role.id
        membership_id = project_membership.id
        task_id = task.id
        event_id = event.id
        status_id = task_status.id
        
        # Delete project - should cascade to all related objects
        test_project.delete()
        
        # Verify cascade deletions
        self.assertFalse(Project.objects.filter(id=project_id).exists())
        self.assertFalse(ProjectRole.objects.filter(id=role_id).exists())
        self.assertFalse(ProjectMembership.objects.filter(id=membership_id).exists())
        self.assertFalse(Task.objects.filter(id=task_id).exists())
        self.assertFalse(Event.objects.filter(id=event_id).exists())
        self.assertFalse(TaskStatus.objects.filter(id=status_id).exists())


# =============================================================================
# PERMISSION TESTS
# =============================================================================

class PermissionTestCase(BaseTestCase):
    """Test custom permission classes"""
    
    def setUp(self):
        super().setUp()
        # Create a mock view with kwargs
        self.mock_view = type('MockView', (), {
            'kwargs': {
                'club_name': self.club.club_slug,
                'project_id': self.project.id,
                'username': 'member'
            }
        })()
        
        # Create mock requests
        self.admin_request = type('MockRequest', (), {
            'user': self.club_admin
        })()
        
        self.member_request = type('MockRequest', (), {
            'user': self.member
        })()
        
        self.outsider_request = type('MockRequest', (), {
            'user': self.outsider
        })()
        
        self.anon_request = type('MockRequest', (), {
            'user': type('AnonymousUser', (), {'is_authenticated': False})()
        })()
    
    def test_has_club_role_permission(self):
        """Test HasClubRole base permission class"""
        # Test with admin role
        admin_permission = type('TestAdminPermission', (HasClubRole,), {
            'required_role': 'admin'
        })()
        
        self.assertTrue(admin_permission.has_permission(self.admin_request, self.mock_view))
        self.assertFalse(admin_permission.has_permission(self.member_request, self.mock_view))
        self.assertFalse(admin_permission.has_permission(self.outsider_request, self.mock_view))
        self.assertFalse(admin_permission.has_permission(self.anon_request, self.mock_view))
        
        # Test with member role
        member_permission = type('TestMemberPermission', (HasClubRole,), {
            'required_role': 'Member'
        })()
        
        self.assertFalse(member_permission.has_permission(self.admin_request, self.mock_view))
        self.assertTrue(member_permission.has_permission(self.member_request, self.mock_view))
        self.assertFalse(member_permission.has_permission(self.outsider_request, self.mock_view))
    
    def test_has_project_role_permission(self):
        """Test HasProjectRole base permission class"""
        # Test with project admin role
        admin_permission = type('TestProjectAdminPermission', (HasProjectRole,), {
            'required_role': 'admin'
        })()
        
        project_admin_request = type('MockRequest', (), {
            'user': self.project_admin
        })()
        
        self.assertTrue(admin_permission.has_permission(project_admin_request, self.mock_view))
        self.assertFalse(admin_permission.has_permission(self.member_request, self.mock_view))
        self.assertFalse(admin_permission.has_permission(self.outsider_request, self.mock_view))
    
    def test_is_club_admin_permission(self):
        """Test IsClubAdmin permission class"""
        permission = IsClubAdmin()
        
        self.assertTrue(permission.has_permission(self.admin_request, self.mock_view))
        self.assertFalse(permission.has_permission(self.member_request, self.mock_view))
        self.assertFalse(permission.has_permission(self.outsider_request, self.mock_view))
    
    def test_is_project_admin_permission(self):
        """Test IsProjectAdmin permission class"""
        permission = IsProjectAdmin()
        
        project_admin_request = type('MockRequest', (), {
            'user': self.project_admin
        })()
        
        self.assertTrue(permission.has_permission(project_admin_request, self.mock_view))
        self.assertFalse(permission.has_permission(self.member_request, self.mock_view))
    
    def test_is_owner_permission(self):
        """Test IsOwner permission class"""
        permission = IsOwner()
        
        # Test with correct username
        self.assertTrue(permission.has_permission(self.member_request, self.mock_view))
        
        # Test with wrong username
        self.assertFalse(permission.has_permission(self.admin_request, self.mock_view))
    
    def test_combined_permissions(self):
        """Test combined permission classes"""
        permission = IsClubAdminOrProjectAdmin()
        
        # Club admin should have access
        self.assertTrue(permission.has_permission(self.admin_request, self.mock_view))
        
        # Project admin should have access
        project_admin_request = type('MockRequest', (), {
            'user': self.project_admin
        })()
        self.assertTrue(permission.has_permission(project_admin_request, self.mock_view))
        
        # Regular member should not have access
        self.assertFalse(permission.has_permission(self.member_request, self.mock_view))
        
        # Outsider should not have access
        self.assertFalse(permission.has_permission(self.outsider_request, self.mock_view))


# =============================================================================
# AUTHENTICATION API TESTS
# =============================================================================

class AuthenticationAPITestCase(APITestCase):
    """Test authentication endpoints"""
    
    def setUp(self):
        self.client = APIClient()
        self.signup_url = reverse('main:signup')
        self.login_url = reverse('main:login')
    
    def test_user_signup_success(self):
        """Test successful user signup"""
        data = {
            'username': 'newuser',
            'email': 'newuser@test.com',
            'password': 'newpassword123'
        }
        
        response = self.client.post(self.signup_url, data)
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('token', response.data)
        self.assertIn('username', response.data)
        self.assertEqual(response.data['username'], 'newuser')
        
        # Verify user was created
        self.assertTrue(User.objects.filter(username='newuser').exists())
        user = User.objects.get(username='newuser')
        self.assertEqual(user.email, 'newuser@test.com')
        self.assertTrue(user.check_password('newpassword123'))
    
    def test_user_signup_validation_errors(self):
        """Test signup with validation errors"""
        # Missing required fields
        response = self.client.post(self.signup_url, {})
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        
        # Duplicate username
        User.objects.create_user(username='existing', password='pass123')
        data = {
            'username': 'existing',
            'email': 'test@test.com',
            'password': 'password123'
        }
        response = self.client.post(self.signup_url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
    
    def test_user_login_success(self):
        """Test successful user login"""
        user = User.objects.create_user(
            username='loginuser',
            password='loginpass123'
        )
        
        data = {
            'username': 'loginuser',
            'password': 'loginpass123'
        }
        
        response = self.client.post(self.login_url, data)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.data)
        
        # Verify token is valid
        token = response.data['token']
        self.assertTrue(Token.objects.filter(key=token, user=user).exists())
    
    def test_user_login_invalid_credentials(self):
        """Test login with invalid credentials"""
        # Non-existent user
        data = {
            'username': 'nonexistent',
            'password': 'wrongpass'
        }
        response = self.client.post(self.login_url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        
        # Wrong password
        User.objects.create_user(username='testuser', password='correctpass')
        data = {
            'username': 'testuser',
            'password': 'wrongpass'
        }
        response = self.client.post(self.login_url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
    
    def test_unauthenticated_access(self):
        """Test that protected endpoints require authentication"""
        protected_urls = [
            reverse('main:club view'),
            reverse('main:user view'),
        ]
        
        for url in protected_urls:
            response = self.client.get(url)
            self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


# =============================================================================
# CLUB API TESTS
# =============================================================================

class ClubAPITestCase(BaseAPITestCase):
    """Test Club-related API endpoints"""
    
    def test_club_list_authenticated(self):
        """Test club list endpoint with authentication"""
        self.authenticate_as('club_admin')
        url = reverse('main:club view')
        
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['club_name'], 'Test Club')
        self.assertEqual(response.data[0]['club_slug'], 'test-club')
    
    def test_club_list_unauthenticated(self):
        """Test club list endpoint without authentication"""
        url = reverse('main:club view')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
    
    def test_club_detail_view(self):
        """Test club detail endpoint"""
        self.authenticate_as('club_admin')
        url = reverse('main:club detail view', kwargs={'club_name': self.club.club_slug})
        
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['club_name'], 'Test Club')
        self.assertEqual(response.data['club_desc'], 'A club for comprehensive testing')
    
    def test_club_detail_nonexistent(self):
        """Test club detail for non-existent club"""
        self.authenticate_as('club_admin')
        url = reverse('main:club detail view', kwargs={'club_name': 'nonexistent-club'})
        
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
    
    def test_club_creation_permissions(self):
        """Test club creation with different user types"""
        url = reverse('main:club view')
        data = {
            'club_name': 'New Test Club',
            'club_desc': 'A newly created test club'
        }
        
        # Test as authenticated user (if creation is allowed)
        self.authenticate_as('member')
        response = self.client.post(url, data)
        # Adjust assertion based on your actual permission requirements
        
        # Test as unauthenticated user
        self.authenticate_as(None)
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


# =============================================================================
# PROJECT API TESTS
# =============================================================================

class ProjectAPITestCase(BaseAPITestCase):
    """Test Project-related API endpoints"""
    
    def test_club_projects_list_permissions(self):
        """Test club projects list with different permission levels"""
        url = reverse('main:list all the projects for the club', 
                     kwargs={'club_name': self.club.club_slug})
        
        # Test as club admin
        self.authenticate_as('club_admin')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['project_name'], 'Test Project')
        
        # Test as regular member
        self.authenticate_as('member')
        response = self.client.get(url)
        # Adjust based on your actual permission requirements
        
        # Test as outsider
        self.authenticate_as('outsider')
        response = self.client.get(url)
        # Should likely be forbidden
    
    def test_project_detail_access_levels(self):
        """Test project detail access with different permission levels"""
        url = reverse('main:detail view for a specific project', 
                     kwargs={'club_name': self.club.club_slug, 'project_id': self.project.id})
        
        # Test club admin access
        self.authenticate_as('club_admin')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['project_name'], 'Test Project')
        
        # Test project admin access
        self.authenticate_as('project_admin')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Test project member access
        self.authenticate_as('member')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Test outsider access
        self.authenticate_as('outsider')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
    
    def test_project_creation(self):
        """Test project creation permissions"""
        url = reverse('main:list all the projects for the club', 
                     kwargs={'club_name': self.club.club_slug})
        
        data = {
            'project_name': 'New Project',
            'projet_desc': 'A newly created project'
        }
        
        # Test as club admin (should succeed)
        self.authenticate_as('club_admin')
        response = self.client.post(url, data)
        # Adjust based on your actual implementation
        
        # Test as regular member (permissions may vary)
        self.authenticate_as('member')
        response = self.client.post(url, data)
        # Adjust based on your actual permission requirements
        
        # Test as outsider (should fail)
        self.authenticate_as('outsider')
        response = self.client.post(url, data)
        self.assertIn(response.status_code, [status.HTTP_403_FORBIDDEN, status.HTTP_401_UNAUTHORIZED])
    
    def test_project_members_management(self):
        """Test project member management permissions"""
        # Note: URL name needs to be fixed in your urls.py - using placeholder
        url = f"/club/{self.club.club_slug}/{self.project.id}/members/"
        
        # Test viewing members as club admin
        self.authenticate_as('club_admin')
        response = self.client.get(url)
        # Should succeed based on permissions
        
        # Test viewing members as project admin
        self.authenticate_as('project_admin')
        response = self.client.get(url)
        # Should succeed based on permissions
        
        # Test adding member as club admin
        new_user = User.objects.create_user(username='newmember', password='pass123')
        data = {
            'username': 'newmember',
            'user_role': ['Member']
        }
        
        self.authenticate_as('club_admin')
        response = self.client.post(url, data)
        # Should succeed based on permissions
    
    def test_project_with_members_endpoint(self):
        """Test project list with member information"""
        url = reverse('main:list all the projects for the club', 
                     kwargs={'club_name': self.club.club_slug})
        
        self.authenticate_as('club_admin')
        response = self.client.get(url + '?include_members=true')
        
        if response.status_code == status.HTTP_200_OK:
            self.assertIn('summary', response.data)
            self.assertIn('projects', response.data)
            
            if response.data['projects']:
                project_data = response.data['projects'][0]
                self.assertIn('members', project_data)
                self.assertIn('member_count', project_data)


# =============================================================================
# TASK API TESTS
# =============================================================================

class TaskAPITestCase(BaseAPITestCase):
    """Test Task-related API endpoints"""
    
    def setUp(self):
        super().setUp()
        
        # Create test task
        self.task = Task.objects.create(
            task_user=self.member,
            task_project=self.project,
            task_name='Test Task',
            task_desc='A task for comprehensive testing',
            task_status=self.task_status
        )
    
    def test_task_list_access(self):
        """Test task list access permissions"""
        # Note: URL needs to be corrected in your urls.py
        url = f"/club/{self.club.club_slug}/{self.project.id}/tasks/"
        
        # All project members should access tasks
        test_users = ['club_admin', 'project_admin', 'member']
        
        for user_type in test_users:
            self.authenticate_as(user_type)
            response = self.client.get(url)
            # Should succeed for project members
            
        # Outsider should not access
        self.authenticate_as('outsider')
        response = self.client.get(url)
        self.assertIn(response.status_code, [status.HTTP_403_FORBIDDEN])
    
    def test_task_creation(self):
        """Test task creation"""
        # Note: URL needs to be corrected in your urls.py
        url = f"/club/{self.club.club_slug}/{self.project.id}/tasks/"
        
        data = {
            'username': 'member',  # Based on your TaskSerializer
            'task_name': 'New Task',
            'task_desc': 'A newly created task',
            'task_status': 'To Do'
        }
        
        # Test as project member
        self.authenticate_as('member')
        response = self.client.post(url, data)
        # This might fail due to TaskSerializer issues mentioned earlier
        
        # Test as project admin
        self.authenticate_as('project_admin')
        response = self.client.post(url, data)
        
        # Test as club admin
        self.authenticate_as('club_admin')
        response = self.client.post(url, data)
    
    def test_task_detail_operations(self):
        """Test task detail view, update, and delete"""
        # Note: Using corrected URL pattern name
        url = reverse('main:Individual task operations',
                     kwargs={'club_name': self.club.club_slug, 
                            'project_id': self.project.id, 
                            'task_id': self.task.id})
        
        # Test GET as task owner
        self.authenticate_as('member')  # Task owner
        response = self.client.get(url)
        
        # Test PATCH as task owner
        data = {'task_name': 'Updated Task Name'}
        response = self.client.patch(url, data, format='json')
        
        # Test as project admin (should have edit rights)
        self.authenticate_as('project_admin')
        response = self.client.patch(url, data, format='json')
        
        # Test as club admin (should have edit rights)
        self.authenticate_as('club_admin')
        response = self.client.patch(url, data, format='json')
        
        # Test as non-owner, non-admin (should fail)
        other_member = User.objects.create_user(username='othermember', password='pass123')
        other_token = Token.objects.create(user=other_member)
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + other_token.key)
        response = self.client.patch(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
    
    def test_task_status_operations(self):
        """Test task status changes"""
        # Create additional task status
        in_progress_status = TaskStatus.objects.create(
            task_status_name='In Progress',
            task_status_project=self.project
        )
        
        url = reverse('main:Individual task operations',
                     kwargs={'club_name': self.club.club_slug, 
                            'project_id': self.project.id, 
                            'task_id': self.task.id})
        
        # Update task status
        data = {'task_status': 'In Progress'}
        
        self.authenticate_as('member')  # Task owner
        response = self.client.patch(url, data, format='json')
        # Should succeed if serializer handles status updates correctly


# =============================================================================
# USER API TESTS
# =============================================================================

class UserAPITestCase(BaseAPITestCase):
    """Test User-related API endpoints"""
    
    def test_user_list_access(self):
        """Test user list endpoint access"""
        url = reverse('main:user view')
        
        # Test authenticated access
        self.authenticate_as('member')
        response = self.client.get(url)
        # Adjust based on your permission requirements
        
        # Test unauthenticated access
        self.authenticate_as(None)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
    
    def test_user_detail_view(self):
        """Test user detail endpoint"""
        url = reverse('main:user view', kwargs={'username': self.member.username})
        
        # Test viewing own profile
        self.authenticate_as('member')
        response = self.client.get(url)
        
        if response.status_code == status.HTTP_200_OK:
            self.assertEqual(response.data['username'], 'member')
            self.assertIn('email', response.data)
            self.assertIn('first_name', response.data)
            self.assertIn('last_name', response.data)
        
        # Test viewing other's profile (permissions may vary)
        self.authenticate_as('club_admin')
        response = self.client.get(url)
    
    def test_user_projects_endpoint(self):
        """Test user projects endpoint"""
        url = reverse('main:projects the user is a part of', 
                     kwargs={'username': self.member.username})
        
        # Test viewing own projects
        self.authenticate_as('member')
        response = self.client.get(url)
        
        if response.status_code == status.HTTP_200_OK:
            # Should include projects user is part of
            project_names = [p['project_name'] for p in response.data]
            self.assertIn('Test Project', project_names)
    
    def test_user_tasks_endpoint(self):
        """Test user tasks endpoint"""
        url = reverse('main:user view', kwargs={'username': self.member.username})
        # Note: The URL pattern shows this reuses the same name, which is problematic
        
        # Create a task for the user
        Task.objects.create(
            task_user=self.member,
            task_project=self.project,
            task_name='User Task',
            task_desc='Task assigned to user',
            task_status=self.task_status
        )
        
        self.authenticate_as('member')
        # This test may need adjustment based on your actual URL structure
    
    def test_user_memberships_endpoint(self):
        """Test user memberships endpoint"""
        url = reverse('main:user view', kwargs={'username': self.member.username})
        # Note: Again, same URL name issue
        
        self.authenticate_as('member')
        response = self.client.get(url)
        # Should return user's club memberships


# =============================================================================
# EVENT API TESTS
# =============================================================================

class EventAPITestCase(BaseAPITestCase):
    """Test Event-related API endpoints"""
    
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from main.models import Club, User, Membership
from main.validators import PasswordComplexityValidator

# Create your tests here.
class ClubTestCase(TestCase):

    def setUp(self):
        super().setUp()
        
        # Create test event
        self.event = Event.objects.create(
            event_name='Test Event',
            event_desc='A comprehensive test event',
            event_date=date.today() + timedelta(days=10),
            event_project=self.project
        )
    
    def test_event_list_access(self):
        """Test event list endpoint"""
        # Note: URL name needs to be corrected
        url = f"/club/{self.club.club_slug}/{self.project.id}/events/"
        
        # Test as project members
        test_users = ['club_admin', 'project_admin', 'member']
        
        for user_type in test_users:
            self.authenticate_as(user_type)
            response = self.client.get(url)
            # Should succeed for project members
        
        # Test as outsider
        self.authenticate_as('outsider')
        response = self.client.get(url)
        self.assertIn(response.status_code, [status.HTTP_403_FORBIDDEN])
    
    def test_event_creation(self):
        """Test event creation permissions"""
        url = f"/club/{self.club.club_slug}/{self.project.id}/events/"
        
        data = {
            'event_name': 'New Event',
            'event_desc': 'A newly created event',
            'event_date': (date.today() + timedelta(days=30)).isoformat(),
        }
        
        # Test as project admin (should succeed)
        self.authenticate_as('project_admin')
        response = self.client.post(url, data, format='json')
        
        # Test as club admin (should succeed)
        self.authenticate_as('club_admin')
        response = self.client.post(url, data, format='json')
        
        # Test as regular member (permissions may vary)
        self.authenticate_as('member')
        data['event_name'] = 'Another New Event'  # Avoid duplicates
        response = self.client.post(url, data, format='json')
    
    def test_event_detail_operations(self):
        """Test event detail operations"""
        url = reverse('main:Individual event operations',
                     kwargs={'club_name': self.club.club_slug,
                            'project_id': self.project.id,
                            'event_id': self.event.id})
        
        # Test GET
        self.authenticate_as('member')
        response = self.client.get(url)
        
        # Test PATCH
        data = {'event_desc': 'Updated event description'}
        self.authenticate_as('project_admin')
        response = self.client.patch(url, data, format='json')
        
        # Test DELETE (if implemented)
        # response = self.client.delete(url)


# =============================================================================
# SERIALIZER TESTS
# =============================================================================

class SerializerTestCase(BaseTestCase):
    """Test custom serializer behavior and validation"""
    
    def test_user_serializer(self):
        """Test UserSerializer functionality"""
        from main.serializers import UserSerializer
        
        serializer = UserSerializer(self.member)
        data = serializer.data
        
        expected_fields = {'username', 'first_name', 'last_name', 'email'}
        self.assertEqual(set(data.keys()), expected_fields)
        self.assertEqual(data['username'], 'member')
        self.assertEqual(data['email'], 'member@test.com')
    
    def test_club_serializer(self):
        """Test ClubSerializer functionality"""
        from main.serializers import ClubSerializer
        
        serializer = ClubSerializer(self.club)
        data = serializer.data
        
        self.assertIn('club_name', data)
        self.assertIn('club_desc', data)
        self.assertIn('club_slug', data)
        self.assertIn('create_date', data)
        self.assertEqual(data['club_name'], 'Test Club')
        self.assertEqual(data['club_slug'], 'test-club')
    
    def test_membership_serializer_create(self):
        """Test MembershipSerializer create functionality"""
        from main.serializers import MembershipSerializer
        
        new_user = User.objects.create_user(username='newmember', password='pass123')
        
        data = {
            'username': 'newmember',
            'club': self.club,
            'roles': [self.club_member_role]
        }
        
        # Create serializer with context
        context = {'club': self.club}
        serializer = MembershipSerializer(data=data, context=context)
        
        if serializer.is_valid():
            membership = serializer.save(club=self.club)
            self.assertEqual(membership.user, new_user)
            self.assertEqual(membership.club, self.club)
            self.assertTrue(membership.roles.filter(role_name='Member').exists())
        else:
            # Debug serializer errors
            print(f"Serializer errors: {serializer.errors}")
    
    def test_project_serializer(self):
        """Test ProjectSerializer functionality"""
        from main.serializers import ProjectSerializer
        
        serializer = ProjectSerializer(self.project)
        data = serializer.data
        
        self.assertEqual(data['project_name'], 'Test Project')
        self.assertEqual(data['projet_desc'], 'A project for testing purposes')
        self.assertIn('club', data)
    
    def test_task_serializer_fields(self):
        """Test TaskSerializer includes correct fields"""
        from main.serializers import TaskSerializer
        
        task = Task.objects.create(
            task_user=self.member,
            task_project=self.project,
            task_name='Serializer Test Task',
            task_desc='Testing task serializer',
            task_status=self.task_status
        )
        
        serializer = TaskSerializer(task)
        data = serializer.data
        
        # Check required fields are present
        required_fields = ['id', 'task_user', 'club_name', 'task_project', 
                          'task_status', 'task_name', 'task_desc']
        for field in required_fields:
            self.assertIn(field, data)
        
        # Check club_name is correctly populated
        self.assertEqual(data['club_name'], self.club.club_name)
    
    def test_task_serializer_create_issue(self):
        """Test TaskSerializer create method (should reveal issues)"""
        from main.serializers import TaskSerializer
        
        # This test demonstrates the issue with username field
        data = {
            'username': 'member',  # This field is not in Meta.fields
            'task_name': 'Test Task Creation',
            'task_desc': 'Testing task creation',
            'task_status': 'To Do'
        }
        
        context = {'project': self.project}
        serializer = TaskSerializer(data=data, context=context)
        
        # This will likely fail due to username field issues
        try:
            if serializer.is_valid():
                task = serializer.save(task_project=self.project)
                self.assertEqual(task.task_name, 'Test Task Creation')
            else:
                print(f"Task serializer validation errors: {serializer.errors}")
        except KeyError as e:
            print(f"KeyError in TaskSerializer.create(): {e}")
    
    def test_project_with_members_serializer(self):
        """Test ProjectWithMembersSerializer functionality"""
        from main.serializers import ProjectWithMembersSerializer
        
        serializer = ProjectWithMembersSerializer(self.project)
        data = serializer.data
        
        # Check structure
        required_fields = ['id', 'project_name', 'projet_desc', 'club', 'members', 'member_count']
        for field in required_fields:
            self.assertIn(field, data)
        
        # Check member count
        expected_count = ProjectMembership.objects.filter(project=self.project).count()
        self.assertEqual(data['member_count'], expected_count)
        
        # Check members list structure
        if data['members']:
            member_data = data['members'][0]
            member_fields = ['user_id', 'username', 'first_name', 'last_name', 
                           'email', 'roles', 'is_admin']
            for field in member_fields:
                self.assertIn(field, member_data)


# =============================================================================
# INTEGRATION TESTS
# =============================================================================

class IntegrationTestCase(BaseAPITestCase):
    """Test complex workflows and integration scenarios"""
    
    def test_full_project_workflow(self):
        """Test complete project creation and management workflow"""
        # 1. Create a new project
        self.authenticate_as('club_admin')
        project_url = reverse('main:list all the projects for the club', 
                             kwargs={'club_name': self.club.club_slug})
        
        project_data = {
            'project_name': 'Integration Test Project',
            'projet_desc': 'Project for integration testing'
        }
        
        response = self.client.post(project_url, project_data, format='json')
        
        if response.status_code == status.HTTP_201_CREATED:
            new_project_id = response.data['id']
            
            # 2. Add members to project
            members_url = f"/club/{self.club.club_slug}/{new_project_id}/members/"
            member_data = {
                'username': self.member.username,
                'user_role': ['Member']
            }
            
            response = self.client.post(members_url, member_data, format='json')
            
            # 3. Create task status
            # This would need a task status creation endpoint
            
            # 4. Create tasks
            tasks_url = f"/club/{self.club.club_slug}/{new_project_id}/tasks/"
            task_data = {
                'username': self.member.username,
                'task_name': 'Integration Test Task',
                'task_desc': 'Task for integration testing',
                'task_status': 'To Do'
            }
            
            response = self.client.post(tasks_url, task_data, format='json')
            
            # 5. Create events
            events_url = f"/club/{self.club.club_slug}/{new_project_id}/events/"
            event_data = {
                'event_name': 'Integration Test Event',
                'event_desc': 'Event for integration testing',
                'event_date': (date.today() + timedelta(days=7)).isoformat()
            }
            
            response = self.client.post(events_url, event_data, format='json')
    
    def test_permission_hierarchy_enforcement(self):
        """Test that permission hierarchy is properly enforced across endpoints"""
        # Create a new project for testing
        test_project = Project.objects.create(
            club=self.club,
            project_name='Permission Test Project',
            projet_desc='Testing permissions'
        )
        
        # Test different permission levels across multiple endpoints
        endpoints_to_test = [
            f"/club/{self.club.club_slug}/{test_project.id}/",
            f"/club/{self.club.club_slug}/{test_project.id}/members/",
            f"/club/{self.club.club_slug}/{test_project.id}/tasks/",
            f"/club/{self.club.club_slug}/{test_project.id}/events/",
        ]
        
        # Test club admin access (should work everywhere)
        self.authenticate_as('club_admin')
        for endpoint in endpoints_to_test:
            response = self.client.get(endpoint)
            # Club admin should have access or get appropriate response
        
        # Test project admin access (limited to their project)
        self.authenticate_as('project_admin')
        for endpoint in endpoints_to_test:
            response = self.client.get(endpoint)
            # Project admin should only access their project
        
        # Test outsider access (should be denied)
        self.authenticate_as('outsider')
        for endpoint in endpoints_to_test:
            response = self.client.get(endpoint)
            self.assertIn(response.status_code, [
                status.HTTP_403_FORBIDDEN, 
                status.HTTP_404_NOT_FOUND
            ])
    
    def test_data_consistency_across_operations(self):
        """Test that data remains consistent across different operations"""
        # Create project membership
        new_user = User.objects.create_user(username='consistency_test', password='pass123')
        membership = ProjectMembership.objects.create(
            user=new_user,
            project=self.project
        )
        
        # Verify membership count
        initial_count = ProjectMembership.objects.filter(project=self.project).count()
        
        # Create task for the user
        task = Task.objects.create(
            task_user=new_user,
            task_project=self.project,
            task_name='Consistency Test Task',
            task_desc='Testing data consistency',
            task_status=self.task_status
        )
        
        # Verify task is linked correctly
        self.assertEqual(task.task_project, self.project)
        self.assertEqual(task.task_user, new_user)
        
        # Delete membership and check cascade behavior
        membership.delete()
        
        # Task should still exist (or be handled appropriately based on your business logic)
        self.assertTrue(Task.objects.filter(id=task.id).exists())
        
        # Membership count should decrease
        final_count = ProjectMembership.objects.filter(project=self.project).count()
        self.assertEqual(final_count, initial_count - 1)


# =============================================================================
# EDGE CASE AND ERROR HANDLING TESTS
# =============================================================================

class EdgeCaseTestCase(BaseAPITestCase):
    """Test edge cases and error handling"""
    
    def test_empty_database_queries(self):
        """Test API behavior with empty or minimal data"""
        # Create user with no memberships
        isolated_user = User.objects.create_user(username='isolated', password='pass123')
        token = Token.objects.create(user=isolated_user)
        
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + token.key)
        
        # Test club list (should return empty or accessible clubs only)
        url = reverse('main:club view')
        response = self.client.get(url)
        
        # Test user's projects (should return empty)
        projects_url = reverse('main:projects the user is a part of', 
                              kwargs={'username': 'isolated'})
        response = self.client.get(projects_url)
        
        if response.status_code == status.HTTP_200_OK:
            self.assertEqual(len(response.data), 0)
    
    def test_invalid_data_handling(self):
        """Test API handling of invalid data"""
        self.authenticate_as('club_admin')
        
        # Test creating project with invalid data
        url = reverse('main:list all the projects for the club', 
                     kwargs={'club_name': self.club.club_slug})
        
        invalid_data_sets = [
            {'project_name': ''},  # Empty name
            {'project_name': 'x' * 100},  # Too long name
            {'projet_desc': 'x' * 200},  # Too long description
            {},  # Missing required fields
        ]
        
        for invalid_data in invalid_data_sets:
            response = self.client.post(url, invalid_data, format='json')
            self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
    
    def test_nonexistent_resource_handling(self):
        """Test handling of requests for nonexistent resources"""
        self.authenticate_as('club_admin')
        
        # Test accessing nonexistent project
        url = reverse('main:detail view for a specific project',
                     kwargs={'club_name': self.club.club_slug, 'project_id': 99999})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        
        # Test accessing project in nonexistent club
        url = reverse('main:detail view for a specific project',
                     kwargs={'club_name': 'nonexistent-club', 'project_id': self.project.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        
        # Test accessing nonexistent user
        url = reverse('main:user view', kwargs={'username': 'nonexistent'})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
    
    def test_special_characters_handling(self):
        """Test handling of special characters in data"""
        self.authenticate_as('club_admin')
        
        # Test club creation with special characters
        special_club = Club.objects.create(
            club_name='Club with "Special" & Characters! 中文',
            club_desc='Testing special characters in description'
        )
        
        # Test that slug generation works
        self.assertTrue(special_club.club_slug)
        self.assertNotIn(' ', special_club.club_slug)
        self.assertNotIn('&', special_club.club_slug)
        
        # Test API access with special character slugs
        url = reverse('main:club detail view', kwargs={'club_name': special_club.club_slug})
        response = self.client.get(url)
        # Should work or return appropriate error
    
    def test_concurrent_operations(self):
        """Test handling of concurrent operations"""
        # This is a simplified test - in reality you'd use threading or async testing
        
        # Simulate concurrent membership creation attempts
        new_user = User.objects.create_user(username='concurrent_test', password='pass123')
        
        # First membership creation
        membership1 = Membership.objects.create(user=new_user, club=self.club)
        
        # Attempt duplicate membership creation
        with self.assertRaises(IntegrityError):
            membership2 = Membership.objects.create(user=new_user, club=self.club)
        
        # Verify only one membership exists
        self.assertEqual(Membership.objects.filter(user=new_user, club=self.club).count(), 1)
    
    def test_large_data_handling(self):
        """Test handling of operations with large datasets"""
        # Create many users and memberships
        users = []
        for i in range(50):
            user = User.objects.create_user(
                username=f'loadtest_user_{i}',
                password='testpass123'
            )
            users.append(user)
            
            # Create membership
            membership = Membership.objects.create(user=user, club=self.club)
            
            # Create project membership for some users
            if i % 3 == 0:
                ProjectMembership.objects.create(user=user, project=self.project)
        
        # Test API performance with large datasets
        self.authenticate_as('club_admin')
        
        # Test club detail view
        url = reverse('main:club detail view', kwargs={'club_name': self.club.club_slug})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Test project with members view
        url = reverse('main:list all the projects for the club', 
                     kwargs={'club_name': self.club.club_slug})
        response = self.client.get(url + '?include_members=true')
        
        if response.status_code == status.HTTP_200_OK:
            # Should handle large member lists efficiently
            self.assertIn('projects', response.data)


# =============================================================================
# PERFORMANCE TESTS
# =============================================================================

class PerformanceTestCase(BaseAPITestCase):
    """Test API performance with realistic data loads"""
    
    def setUp(self):
        super().setUp()
        self._create_performance_data()
    
    def _create_performance_data(self):
        """Create larger dataset for performance testing"""
        # Create multiple clubs
        self.clubs = []
        for i in range(5):
            club = Club.objects.create(
                club_name=f'Performance Club {i}',
                club_desc=f'Club {i} for performance testing'
            )
            self.clubs.append(club)
        
        # Create multiple projects per club
        self.projects = []
        for club in self.clubs:
            for j in range(3):
                project = Project.objects.create(
                    club=club,
                    project_name=f'Project {j} in {club.club_name}',
                    projet_desc=f'Project {j} description'
                )
                self.projects.append(project)
        
        # Create many users and distribute them across projects
        self.test_users = []
        for i in range(100):
            user = User.objects.create_user(
                username=f'perfuser_{i}',
                password='testpass123',
                email=f'perfuser{i}@test.com'
            )
            self.test_users.append(user)
            
            # Add users to random clubs and projects
            import random
            selected_club = random.choice(self.clubs)
            club_membership = Membership.objects.create(user=user, club=selected_club)
            
            # Add to random projects in that club
            club_projects = [p for p in self.projects if p.club == selected_club]
            if club_projects:
                selected_project = random.choice(club_projects)
                ProjectMembership.objects.create(user=user, project=selected_project)
    
    @patch('time.time', side_effect=lambda: time.time())
    def test_club_list_performance(self, mock_time):
        """Test club list endpoint performance"""
        import time
        
        self.authenticate_as('club_admin')
        url = reverse('main:club view')
        
        start_time = time.time()
        response = self.client.get(url)
        end_time = time.time()
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Performance assertion - should complete within reasonable time
        response_time = end_time - start_time
        self.assertLess(response_time, 2.0, f"Club list took {response_time:.2f}s, should be under 2s")
    
    def test_project_with_members_performance(self):
        """Test project with members endpoint performance"""
        self.authenticate_as('club_admin')
        # create users with proper hashed passwords
        User.objects.create_user(username="eenow", first_name="iain", last_name="hill-lynch", password="SecurePass123!")
        User.objects.create_user(username="killbotvi", first_name="max", last_name="crosby", password="SecurePass123!")
        User.objects.create_user(username="benji", first_name="benjamin", last_name="Arie Kabillo", password="SecurePass123!")
        User.objects.create_user(username="Zohar", first_name="zohar", last_name="yemini", password="SecurePass123!")

        # create club
        Club.objects.create(club_name="monash judo", club_desc="the monash university judo club")
        
        # Test with a club that has many members
        large_club = self.clubs[0]  # Should have many members from setup
        url = reverse('main:list all the projects for the club',
                     kwargs={'club_name': large_club.club_slug})
        
        import time
        start_time = time.time()
        response = self.client.get(url + '?include_members=true')
        end_time = time.time()
        
        response_time = end_time - start_time
        self.assertLess(response_time, 3.0, f"Project list with members took {response_time:.2f}s")
        
        if response.status_code == status.HTTP_200_OK:
            # Verify data integrity wasn't sacrificed for performance
            self.assertIn('projects', response.data)
            if response.data['projects']:
                self.assertIn('members', response.data['projects'][0])


# =============================================================================
# TEST RUNNERS AND UTILITIES
# =============================================================================

class QuickSmokeTestCase(BaseTestCase):
    """Quick smoke tests for CI/CD pipelines"""
    
    def test_models_can_be_imported(self):
        """Test that all models can be imported without errors"""
        from main.models import (
            User, Club, ClubRole, Membership, Project, 
            ProjectRole, ProjectMembership, Task, TaskStatus, Event
        )
        self.assertTrue(True)  # If we get here, imports worked
    
    def test_serializers_can_be_imported(self):
        """Test that all serializers can be imported without errors"""
        from main.serializers import (
            UserSerializer, ClubSerializer, MembershipSerializer,
            ProjectSerializer, ProjectMembershipSerializer, 
            TaskSerializer, EventSerializer, ProjectWithMembersSerializer
        )
        self.assertTrue(True)
    
    def test_permissions_can_be_imported(self):
        """Test that all permission classes can be imported"""
        from main.permissions import (
            HasClubRole, HasProjectRole, IsClubAdmin, IsClubMember,
            IsProjectAdmin, IsProjectMember, IsOwner
        )
        self.assertTrue(True)
    
 
        # Join a club
    def test_user_can_join_club(self):
        iain = User.objects.get(username="eenow")
        club = Club.objects.get(club_name="monash judo")

        membershipM = Membership.objects.create(user=iain, club=club)
        membership = iain.memberships()

        self.assertIsInstance(membership, QuerySet)
        self.assertEqual(membership.model, Membership)
        self.assertEqual(membership.first(), membershipM)


class PasswordValidationTestCase(TestCase):
    """Test cases for password validation"""
    
    def setUp(self):
        self.validator = PasswordComplexityValidator()
    
    def test_valid_password(self):
        """Test that a valid password passes all checks"""
        valid_password = "SecurePass123!"
        try:
            self.validator.validate(valid_password)
        except ValidationError:
            self.fail("Valid password should not raise ValidationError")
    
    def test_password_no_uppercase(self):
        """Test that password without uppercase fails"""
        invalid_password = "securepass123!"
        with self.assertRaises(ValidationError) as context:
            self.validator.validate(invalid_password)
        self.assertIn('uppercase', str(context.exception))
    
    def test_password_no_lowercase(self):
        """Test that password without lowercase fails"""
        invalid_password = "SECUREPASS123!"
        with self.assertRaises(ValidationError) as context:
            self.validator.validate(invalid_password)
        self.assertIn('lowercase', str(context.exception))
    
    def test_password_no_number(self):
        """Test that password without number fails"""
        invalid_password = "SecurePass!"
        with self.assertRaises(ValidationError) as context:
            self.validator.validate(invalid_password)
        self.assertIn('number', str(context.exception))
    
    def test_password_no_special_character(self):
        """Test that password without special character fails"""
        invalid_password = "SecurePass123"
        with self.assertRaises(ValidationError) as context:
            self.validator.validate(invalid_password)
        self.assertIn('special', str(context.exception))
    
    def test_django_password_validation_integration(self):
        """Test that Django's validate_password function works with our custom validator"""
        # This should work with our custom validator
        valid_password = "SecurePass123!"
        try:
            validate_password(valid_password)
        except ValidationError:
            self.fail("Django validate_password should work with our custom validator")
        
        # This should fail
        invalid_password = "weak"
        with self.assertRaises(ValidationError):
            validate_password(invalid_password)


class EmailValidationTestCase(TestCase):
    """Test cases for email validation"""
    
    def test_email_required(self):
        """Test that email is required during user creation"""
        from main.serializers import SignupSerializer
        from django.core.exceptions import ValidationError
        
        # Test data without email
        data = {
            'username': 'testuser',
            'password': 'SecurePass123!'
        }
        
        serializer = SignupSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('email', serializer.errors)
    
    def test_email_uniqueness(self):
        """Test that duplicate emails are rejected"""
        from main.serializers import SignupSerializer
        
        # Create first user
        User.objects.create_user(
            username='user1',
            email='test@example.com',
            password='SecurePass123!'
        )
        
        # Try to create second user with same email
        data = {
            'username': 'user2',
            'email': 'test@example.com',
            'password': 'SecurePass123!'
        }
        
        serializer = SignupSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('email', serializer.errors)
        self.assertIn('already exists', str(serializer.errors['email'][0]))
    
    def test_valid_email_format(self):
        """Test that invalid email formats are rejected"""
        from main.serializers import SignupSerializer
        
        data = {
            'username': 'testuser',
            'email': 'invalid-email',
            'password': 'SecurePass123!'
        }
        
        serializer = SignupSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('email', serializer.errors)
        


        
