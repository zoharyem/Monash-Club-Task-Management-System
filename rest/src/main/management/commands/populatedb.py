# management/commands/populate_db.py
import random
from datetime import date, timedelta
from django.core.management.base import BaseCommand
from django.db import transaction
from faker import Faker
from main.models import (
    User, Club, ClubRole, Membership, Project, ProjectRole, 
    ProjectMembership, Event, TaskStatus, Task
)
from rest_framework.authtoken.models import Token

fake = Faker()

class Command(BaseCommand):
    help = 'Populate database with comprehensive test data'

    def add_arguments(self, parser):
        parser.add_argument('--users', type=int, default=25, help='Number of users to create')
        parser.add_argument('--clubs', type=int, default=6, help='Number of clubs to create')
        parser.add_argument('--projects', type=int, default=18, help='Number of projects to create')
        parser.add_argument('--tasks', type=int, default=50, help='Number of tasks to create')
        parser.add_argument('--events', type=int, default=15, help='Number of events to create')
        parser.add_argument('--clear', action='store_true', help='Clear existing data first')
        parser.add_argument('--show-tokens', action='store_true', help='Show API tokens for users')
        parser.add_argument('--seed', type=int, default=42, help='Random seed for deterministic output')
        parser.add_argument('--random', action='store_true', help='Use random seed instead of fixed seed')

    def handle(self, *args, **options):
        # Set seeds for deterministic output
        if not options['random']:
            random.seed(options['seed'])
            fake = Faker()
            fake.seed_instance(options['seed'])
            self.fake = fake
            self.stdout.write(f'Using deterministic seed: {options["seed"]}')
        else:
            self.fake = Faker()
            self.stdout.write('Using random seed - output will vary between runs')
        
        if options['clear']:
            self.stdout.write('Clearing existing data...')
            self.clear_data()

        with transaction.atomic():
            users = self.create_users(options['users'])
            clubs = self.create_clubs(options['clubs'])
            club_roles = self.create_club_roles(clubs)
            memberships = self.create_memberships(clubs, users, club_roles)
            projects = self.create_projects(options['projects'], clubs)
            project_roles = self.create_project_roles(projects)
            project_memberships = self.create_project_memberships(projects, users, project_roles)
            task_statuses = self.create_task_statuses(projects)
            tasks = self.create_tasks(options['tasks'], projects, users, task_statuses)
            events = self.create_events(options['events'], projects)
            tokens = self.create_tokens(users)

        self.show_summary(show_tokens=options['show_tokens'])

    def clear_data(self):
        """Clear all test data in correct order (respecting foreign keys)"""
        models_to_clear = [
            Task, Event, TaskStatus, ProjectMembership, ProjectRole,
            Project, Membership, ClubRole, Club
        ]
        
        for model in models_to_clear:
            count = model.objects.all().delete()[0]
            self.stdout.write(f'  Deleted {count} {model.__name__} objects')
        
        # Clear non-superuser users
        user_count = User.objects.filter(is_superuser=False).delete()[0]
        self.stdout.write(f'  Deleted {user_count} users')
        
        # Clear tokens for deleted users
        Token.objects.filter(user__is_superuser=False).delete()

    def create_users(self, count):
        """Create test users with realistic data"""
        self.stdout.write(f'Creating {count} users...')
        users = []
        
        # Create some predefined test users for easy testing
        test_users = [
            {'username': 'alice_admin', 'first': 'Alice', 'last': 'Anderson'},
            {'username': 'bob_dev', 'first': 'Bob', 'last': 'Builder'},
            {'username': 'charlie_pm', 'first': 'Charlie', 'last': 'Cooper'},
            {'username': 'diana_designer', 'first': 'Diana', 'last': 'Davis'},
        ]
        
        # Create predefined users first
        for i, user_data in enumerate(test_users[:min(count, len(test_users))]):
            user = User.objects.create_user(
                username=user_data['username'],
                email=f"{user_data['username']}@testclub.com",
                first_name=user_data['first'],
                last_name=user_data['last'],
                password='testpass123'
            )
            users.append(user)
        
        # Create remaining users with fake data
        for i in range(len(test_users), count):
            username = self.fake.user_name()
            while User.objects.filter(username=username).exists():
                username = self.fake.user_name()
            
            user = User.objects.create_user(
                username=username,
                email=self.fake.email(),
                first_name=self.fake.first_name(),
                last_name=self.fake.last_name(),
                password='testpass123'
            )
            users.append(user)
            
            if i % 10 == 0:
                self.stdout.write(f'  Created {i+1}/{count} users')
        
        return users

    def create_clubs(self, count):
        """Create test clubs"""
        self.stdout.write(f'Creating {count} clubs...')
        clubs = []
        
        club_templates = [
            {'name': 'Tech Innovators Club', 'desc': 'Building the future with cutting-edge technology'},
            {'name': 'Creative Arts Society', 'desc': 'Expressing creativity through various art forms'},
            {'name': 'Business Leaders Network', 'desc': 'Developing entrepreneurial and business skills'},
            {'name': 'Environmental Action Group', 'desc': 'Working towards a sustainable future'},
            {'name': 'Sports & Fitness Club', 'desc': 'Promoting health and fitness through sports'},
            {'name': 'Academic Research Circle', 'desc': 'Advancing knowledge through collaborative research'},
        ]
        
        for i in range(count):
            if i < len(club_templates):
                template = club_templates[i]
                club_name = template['name']
                club_desc = template['desc']
            else:
                club_types = ['Innovation', 'Development', 'Creative', 'Professional', 'Academic', 'Social']
                club_focus = ['Technology', 'Arts', 'Business', 'Science', 'Sports', 'Community']
                club_name = f"{random.choice(club_types)} {random.choice(club_focus)} Club"
                club_desc = self.fake.text(max_nb_chars=100)
            
            club = Club.objects.create(
                club_name=club_name,
                club_desc=club_desc
            )
            clubs.append(club)
        
        return clubs

    def create_club_roles(self, clubs):
        """Create club roles that match permission system expectations"""
        self.stdout.write('Creating club roles...')
        
        # Core roles that your permission system expects
        core_roles = ['admin', 'member']
        
        # Additional roles for variety and hierarchy
        additional_roles = ['owner', 'moderator', 'contributor']
        
        club_roles = {}
        for club in clubs:
            club_roles[club.id] = []
            
            # Always create the core roles your permission system needs
            for role_name in core_roles:
                role = ClubRole.objects.create(
                    role_name=role_name,
                    club=club
                )
                club_roles[club.id].append(role)
            
            # Add some additional roles for variety (1-3 extra roles per club)
            num_extra = random.randint(1, 3)
            extra_roles = random.sample(additional_roles, min(num_extra, len(additional_roles)))
            
            for role_name in extra_roles:
                role = ClubRole.objects.create(
                    role_name=role_name,
                    club=club
                )
                club_roles[club.id].append(role)
        
        return club_roles

    def create_memberships(self, clubs, users, club_roles):
        """Create club memberships with roles matching permission system"""
        self.stdout.write('Creating club memberships...')
        memberships = []
        
        for club in clubs:
            available_users = list(users)
            club_role_list = club_roles[club.id]
            
            # Get specific roles by name
            admin_role = next((r for r in club_role_list if r.role_name == 'admin'), None)
            member_role = next((r for r in club_role_list if r.role_name == 'member'), None)
            owner_role = next((r for r in club_role_list if r.role_name == 'owner'), None)
            moderator_role = next((r for r in club_role_list if r.role_name == 'moderator'), None)
            
            # Each club has 4-12 members
            member_count = random.randint(4, min(12, len(available_users)))
            club_members = random.sample(available_users, member_count)
            
            for i, user in enumerate(club_members):
                membership = Membership.objects.create(
                    user=user,
                    club=club
                )
                
                # Strategic role assignment for testing different permission scenarios
                if i == 0:  # First member - always gets admin role for testing
                    if admin_role:
                        membership.roles.add(admin_role)
                    # Sometimes also owner
                    if owner_role and random.random() < 0.5:
                        membership.roles.add(owner_role)
                        
                elif i == 1:  # Second member - also gets admin (multiple admins scenario)
                    if admin_role and random.random() < 0.6:  # 60% chance
                        membership.roles.add(admin_role)
                    else:
                        if member_role:
                            membership.roles.add(member_role)
                            
                elif i == 2:  # Third member - moderator or member
                    if moderator_role and random.random() < 0.7:
                        membership.roles.add(moderator_role)
                    if member_role:  # Can have both moderator and member
                        membership.roles.add(member_role)
                        
                else:  # Remaining members - mostly members with occasional admin
                    if member_role:
                        membership.roles.add(member_role)
                    
                    # Small chance of being admin (creates good test scenarios)
                    if admin_role and random.random() < 0.15:  # 15% chance
                        membership.roles.add(admin_role)
                
                # Some users get multiple roles (good for testing)
                if random.random() < 0.25:  # 25% chance of additional role
                    available_roles = [r for r in club_role_list 
                                     if not membership.roles.filter(id=r.id).exists()]
                    if available_roles:
                        membership.roles.add(random.choice(available_roles))
                
                memberships.append(membership)
        
        return memberships

    def create_projects(self, count, clubs):
        """Create test projects"""
        self.stdout.write(f'Creating {count} projects...')
        projects = []
        
        project_templates = [
            'Website Redesign', 'Mobile App Development', 'Data Analytics Platform',
            'Community Outreach Program', 'Annual Conference', 'Research Publication',
            'Fundraising Campaign', 'Skills Workshop Series', 'Mentorship Program',
            'Innovation Challenge', 'Social Media Campaign', 'Partnership Initiative'
        ]
        
        for i in range(count):
            club = random.choice(clubs)
            
            if i < len(project_templates):
                project_name = f"{club.club_name} {project_templates[i]}"
            else:
                adjectives = ['Smart', 'Advanced', 'Innovative', 'Collaborative', 'Strategic', 'Digital']
                nouns = ['Platform', 'Initiative', 'Program', 'System', 'Campaign', 'Project']
                project_name = f"{random.choice(adjectives)} {random.choice(nouns)}"
            
            project = Project.objects.create(
                club=club,
                project_name=project_name[:40],  # Respect max_length
                project_desc=self.fake.text(max_nb_chars=100)
            )
            projects.append(project)
        
        return projects

    def create_project_roles(self, projects):
        """Create project roles that match permission system expectations"""
        self.stdout.write('Creating project roles...')
        
        # Core roles that match your permission system
        core_project_roles = ['admin', 'member']
        
        # Additional roles for variety
        additional_project_roles = ['owner', 'contributor', 'viewer']
        
        project_roles = {}
        for project in projects:
            project_roles[project.id] = []
            
            # Always create core roles
            for role_name in core_project_roles:
                role = ProjectRole.objects.create(
                    role_name=role_name,
                    project=project
                )
                project_roles[project.id].append(role)
            
            # Add 1-3 additional roles
            num_extra = random.randint(1, 3)
            extra_roles = random.sample(additional_project_roles, min(num_extra, len(additional_project_roles)))
            
            for role_name in extra_roles:
                role = ProjectRole.objects.create(
                    role_name=role_name,
                    project=project
                )
                project_roles[project.id].append(role)
        
        return project_roles

    def create_project_memberships(self, projects, users, project_roles):
        """Create project memberships with permission-system compatible roles"""
        self.stdout.write('Creating project memberships...')
        project_memberships = []
        
        for project in projects:
            # Get club members for this project's club
            club_members = [m.user for m in Membership.objects.filter(club=project.club)]
            
            if not club_members:
                continue
            
            # 30-80% of club members work on each project
            participation_rate = random.uniform(0.3, 0.8)
            num_participants = max(1, int(len(club_members) * participation_rate))
            project_members = random.sample(club_members, min(num_participants, len(club_members)))
            
            available_roles = project_roles[project.id]
            
            # Get specific roles by name for strategic assignment
            admin_role = next((r for r in available_roles if r.role_name == 'admin'), None)
            member_role = next((r for r in available_roles if r.role_name == 'member'), None)
            owner_role = next((r for r in available_roles if r.role_name == 'owner'), None)
            contributor_role = next((r for r in available_roles if r.role_name == 'contributor'), None)
            
            for i, user in enumerate(project_members):
                membership = ProjectMembership.objects.create(
                    user=user,
                    project=project
                )
                
                # Strategic role assignment for testing permissions
                if i == 0:  # First member becomes admin
                    if admin_role:
                        membership.user_role.add(admin_role)
                    # Sometimes also owner
                    if owner_role and random.random() < 0.6:
                        membership.user_role.add(owner_role)
                        
                elif i == 1:  # Second member - another admin or member
                    if admin_role and random.random() < 0.4:  # 40% chance of admin
                        membership.user_role.add(admin_role)
                    else:
                        if member_role:
                            membership.user_role.add(member_role)
                            
                else:  # Other members
                    if member_role:
                        membership.user_role.add(member_role)
                    
                    # Small chance of being project admin
                    if admin_role and random.random() < 0.1:  # 10% chance
                        membership.user_role.add(admin_role)
                    
                    # Add contributor role sometimes
                    if contributor_role and random.random() < 0.3:
                        membership.user_role.add(contributor_role)
                
                project_memberships.append(membership)
        
        return project_memberships

    def create_task_statuses(self, projects):
        """Create task statuses for projects"""
        self.stdout.write('Creating task statuses...')
        
        standard_statuses = ['todo', 'in-progress', 'done']
        
        task_statuses = {}
        for project in projects:
            task_statuses[project.id] = []
            for status_name in standard_statuses:
                status = TaskStatus.objects.create(
                    task_status_name=status_name,
                    task_status_project=project
                )
                task_statuses[project.id].append(status)
        
        return task_statuses

    def create_tasks(self, count, projects, users, task_statuses):
        """Create tasks with realistic assignments"""
        self.stdout.write(f'Creating {count} tasks...')
        tasks = []
        
        task_templates = [
            'Design user interface', 'Set up database', 'Write documentation',
            'Implement authentication', 'Create test cases', 'Deploy to production',
            'Conduct user research', 'Optimize performance', 'Fix reported bugs',
            'Plan project timeline', 'Coordinate team meeting', 'Review code changes'
        ]
        
        for i in range(count):
            project = random.choice(projects)
            
            # Get users who work on this project
            project_members = [pm.user for pm in ProjectMembership.objects.filter(project=project)]
            if not project_members:
                continue
            
            task_user = random.choice(project_members)
            project_task_statuses = task_statuses[project.id]
            
            if i < len(task_templates):
                task_name = task_templates[i]
            else:
                actions = ['Implement', 'Design', 'Test', 'Review', 'Update', 'Create', 'Fix', 'Optimize']
                objects = ['feature', 'component', 'module', 'interface', 'system', 'process', 'workflow']
                task_name = f"{random.choice(actions)} {random.choice(objects)}"
            
            # Create future due dates (auto_now=True gives current date, but we want future dates)
            future_date = self.fake.date_between(start_date='today', end_date='+2M')
            
            task = Task.objects.create(
                task_user=task_user,
                task_project=project,
                task_name=task_name[:40],
                task_desc=self.fake.text(max_nb_chars=150),
                task_status=random.choice(project_task_statuses),
                task_due_date=future_date
            )
            tasks.append(task)
        
        # Create some subtask relationships
        self.stdout.write('Creating subtask relationships...')
        for task in random.sample(tasks, min(15, len(tasks))):
            # Some tasks have 1-3 subtasks
            if random.random() < 0.3:  # 30% chance of having subtasks
                potential_subtasks = [t for t in tasks if t.task_project == task.task_project and t != task]
                if potential_subtasks:
                    num_subtasks = random.randint(1, min(3, len(potential_subtasks)))
                    subtasks = random.sample(potential_subtasks, num_subtasks)
                    for subtask in subtasks:
                        task.task_subtasks.add(subtask)
        
        return tasks

    def create_events(self, count, projects):
        """Create events for projects"""
        self.stdout.write(f'Creating {count} events...')
        events = []
        
        event_templates = [
            'Kickoff Meeting', 'Sprint Review', 'Demo Day', 'Team Building',
            'Progress Presentation', 'Stakeholder Review', 'Planning Session',
            'Workshop', 'Conference Call', 'Milestone Celebration'
        ]
        
        for i in range(count):
            project = random.choice(projects)
            
            if i < len(event_templates):
                event_name = f"{project.project_name} {event_templates[i]}"
            else:
                event_name = f"{project.project_name} {random.choice(event_templates)}"
            
            # Events happen within the next 3 months
            event_date = self.fake.date_between(start_date='today', end_date='+3M')
            
            event = Event.objects.create(
                event_name=event_name[:40],
                event_desc=self.fake.text(max_nb_chars=150),
                event_date=event_date,
                event_project=project
            )
            events.append(event)
        
        return events

    def create_tokens(self, users):
        """Create API tokens for all users"""
        self.stdout.write('Creating API tokens...')
        tokens = []
        
        for user in users:
            token, created = Token.objects.get_or_create(user=user)
            tokens.append(token)
        
        return tokens

    def show_summary(self, show_tokens=False):
        """Display comprehensive summary of created data"""
        self.stdout.write('\n' + '='*60)
        self.stdout.write('DATABASE POPULATION SUMMARY')
        self.stdout.write('='*60)
        
        # Counts
        self.stdout.write(f'Users: {User.objects.count()}')
        self.stdout.write(f'Clubs: {Club.objects.count()}')
        self.stdout.write(f'Club Roles: {ClubRole.objects.count()}')
        self.stdout.write(f'Club Memberships: {Membership.objects.count()}')
        self.stdout.write(f'Projects: {Project.objects.count()}')
        self.stdout.write(f'Project Roles: {ProjectRole.objects.count()}')
        self.stdout.write(f'Project Memberships: {ProjectMembership.objects.count()}')
        self.stdout.write(f'Tasks: {Task.objects.count()}')
        self.stdout.write(f'Task Statuses: {TaskStatus.objects.count()}')
        self.stdout.write(f'Events: {Event.objects.count()}')
        
        # Sample data for testing
        self.stdout.write('\n' + '-'*40)
        self.stdout.write('SAMPLE TEST DATA')
        self.stdout.write('-'*40)
        
        self.stdout.write('\nTest Users for Permission Testing (password: testpass123):')
        for user in User.objects.filter(is_superuser=False)[:8]:
            clubs_data = []
            for membership in Membership.objects.filter(user=user):
                roles = [role.role_name for role in membership.roles.all()]
                clubs_data.append(f"{membership.club.club_name}({','.join(roles)})")
            
            projects_data = []
            for pm in ProjectMembership.objects.filter(user=user):
                roles = [role.role_name for role in pm.user_role.all()]
                projects_data.append(f"{pm.project.project_name}({','.join(roles)})")
            
            self.stdout.write(f'  {user.username}:')
            if clubs_data:
                self.stdout.write(f'    Clubs: {" | ".join(clubs_data)}')
            if projects_data:
                self.stdout.write(f'    Projects: {" | ".join(projects_data[:2])}{"..." if len(projects_data) > 2 else ""}')
        
        self.stdout.write('\nPermission Test Scenarios Created:')
        admin_count = Membership.objects.filter(roles__role_name='admin').distinct().count()
        member_count = Membership.objects.filter(roles__role_name='member').distinct().count()
        self.stdout.write(f'  Club admins: {admin_count} users')
        self.stdout.write(f'  Club members: {member_count} users')
        
        proj_admin_count = ProjectMembership.objects.filter(user_role__role_name='admin').distinct().count()
        proj_member_count = ProjectMembership.objects.filter(user_role__role_name='member').distinct().count()
        self.stdout.write(f'  Project admins: {proj_admin_count} users')
        self.stdout.write(f'  Project members: {proj_member_count} users')
        
        self.stdout.write('\nSample Clubs:')
        for club in Club.objects.all()[:3]:
            member_count = Membership.objects.filter(club=club).count()
            project_count = Project.objects.filter(club=club).count()
            self.stdout.write(f'  {club.club_name} - {member_count} members, {project_count} projects')
        
        if show_tokens:
            self.stdout.write('\nAPI Tokens (first 5 users):')
            for user in User.objects.filter(is_superuser=False)[:5]:
                try:
                    token = Token.objects.get(user=user)
                    self.stdout.write(f'  {user.username}: {token.key}')
                except Token.DoesNotExist:
                    self.stdout.write(f'  {user.username}: No token')
        
        self.stdout.write('\n' + '='*60)
        self.stdout.write('READY FOR TESTING!')
        self.stdout.write('Use --show-tokens flag to see API tokens')
        self.stdout.write('='*60)
