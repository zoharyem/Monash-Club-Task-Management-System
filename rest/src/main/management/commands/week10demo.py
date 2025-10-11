from django.core.management.base import BaseCommand
from django.db import transaction
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import date, timedelta
import random

from main.models import (
    User,
    Club,
    ClubRole,
    Membership,
    Project,
    ProjectRole,
    ProjectMembership,
    Task,
    TaskStatus,
    Event,
)

User = get_user_model()


class Command(BaseCommand):
    help = "Create a comprehensive demo database for Week 10 demonstration"

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Reset the database before populating",
        )

    def handle(self, *args, **options):
        # Set seed for reproducible results
        random.seed(42)

        if options["reset"]:
            self.stdout.write("Resetting database...")
            self.reset_database()

        self.stdout.write("Creating Week 10 demo data...")

        with transaction.atomic():
            # Create users first
            users = self.create_users()

            # Create clubs
            clubs = self.create_clubs()

            # Create club roles and memberships
            self.create_club_structure(clubs, users)

            # Create projects
            projects = self.create_projects(clubs)

            # Create project roles and memberships (with proper admin inheritance)
            self.create_project_structure(projects, clubs, users)

            # Create task statuses
            self.create_task_statuses(projects)

            # Create tasks with realistic dates and completion levels
            self.create_tasks(projects, users)

            # Create events
            self.create_events(projects)

        self.stdout.write(self.style.SUCCESS("Successfully created Week 10 demo data!"))
        self.print_login_credentials(users)

    def reset_database(self):
        """Reset the database by deleting all data"""
        # Delete in reverse order of dependencies
        Event.objects.all().delete()
        Task.objects.all().delete()
        TaskStatus.objects.all().delete()
        ProjectMembership.objects.all().delete()
        ProjectRole.objects.all().delete()
        Project.objects.all().delete()
        Membership.objects.all().delete()
        ClubRole.objects.all().delete()
        Club.objects.all().delete()
        User.objects.all().delete()

    def create_users(self):
        """Create demo users with easy login credentials"""
        users_data = [
            # Club Admins (distributed across different clubs)
            {
                "username": "sarah_admin",
                "email": "sarah.johnson@monash.edu",
                "first_name": "Sarah",
                "last_name": "Johnson",
                "password": "123",
                "role": "club_admin",
            },
            {
                "username": "michael_admin",
                "email": "michael.chen@monash.edu",
                "first_name": "Michael",
                "last_name": "Chen",
                "password": "123",
                "role": "club_admin",
            },
            {
                "username": "alex_admin",
                "email": "alex.kim@monash.edu",
                "first_name": "Alex",
                "last_name": "Kim",
                "password": "123",
                "role": "club_admin",
            },
            {
                "username": "emma_admin",
                "email": "emma.williams@monash.edu",
                "first_name": "Emma",
                "last_name": "Williams",
                "password": "123",
                "role": "club_admin",
            },
            # Project Admins (not club admins)
            {
                "username": "david_lead",
                "email": "david.brown@monash.edu",
                "first_name": "David",
                "last_name": "Brown",
                "password": "123",
                "role": "project_admin",
            },
            {
                "username": "jessica_lead",
                "email": "jessica.davis@monash.edu",
                "first_name": "Jessica",
                "last_name": "Davis",
                "password": "123",
                "role": "project_admin",
            },
            {
                "username": "james_lead",
                "email": "james.wilson@monash.edu",
                "first_name": "James",
                "last_name": "Wilson",
                "password": "123",
                "role": "project_admin",
            },
            # Regular Members
            {
                "username": "emily_member",
                "email": "emily.taylor@monash.edu",
                "first_name": "Emily",
                "last_name": "Taylor",
                "password": "123",
                "role": "member",
            },
            {
                "username": "lisa_member",
                "email": "lisa.anderson@monash.edu",
                "first_name": "Lisa",
                "last_name": "Anderson",
                "password": "123",
                "role": "member",
            },
            {
                "username": "robert_member",
                "email": "robert.taylor@monash.edu",
                "first_name": "Robert",
                "last_name": "Taylor",
                "password": "123",
                "role": "member",
            },
            {
                "username": "maria_member",
                "email": "maria.garcia@monash.edu",
                "first_name": "Maria",
                "last_name": "Garcia",
                "password": "123",
                "role": "member",
            },
            {
                "username": "kevin_member",
                "email": "kevin.martinez@monash.edu",
                "first_name": "Kevin",
                "last_name": "Martinez",
                "password": "123",
                "role": "member",
            },
            {
                "username": "olivia_member",
                "email": "olivia.rodriguez@monash.edu",
                "first_name": "Olivia",
                "last_name": "Rodriguez",
                "password": "123",
                "role": "member",
            },
            {
                "username": "liam_member",
                "email": "liam.white@monash.edu",
                "first_name": "Liam",
                "last_name": "White",
                "password": "123",
                "role": "member",
            },
        ]

        users = {}
        for user_data in users_data:
            user = User.objects.create_user(
                username=user_data["username"],
                email=user_data["email"],
                password=user_data["password"],
                first_name=user_data["first_name"],
                last_name=user_data["last_name"],
            )
            users[user_data["role"]] = users.get(user_data["role"], [])
            users[user_data["role"]].append(user)
            users[user_data["username"]] = user

        return users

    def create_clubs(self):
        """Create realistic clubs with proper names and descriptions"""
        clubs_data = [
            {
                "name": "Monash Engineering Society",
                "desc": "Promoting engineering excellence and innovation at Monash University. We organize technical workshops, industry talks, and networking events.",
                "admin_users": ["sarah_admin"],
            },
            {
                "name": "Monash Computer Science Club",
                "desc": "Connecting computer science students through coding competitions, hackathons, and tech meetups. Building the future of technology together.",
                "admin_users": ["michael_admin"],
            },
            {
                "name": "Monash Robotics Society",
                "desc": "Exploring the intersection of robotics, AI, and automation. We build robots, participate in competitions, and share knowledge.",
                "admin_users": ["alex_admin", "emma_admin"],
            },
            {
                "name": "Monash Data Science Group",
                "desc": "Advancing data science and machine learning through collaborative projects, research, and industry partnerships.",
                "admin_users": ["emma_admin"],
            },
            {
                "name": "Monash Cybersecurity Club",
                "desc": "Protecting digital infrastructure through ethical hacking, security research, and awareness campaigns.",
                "admin_users": ["alex_admin"],
            },
        ]

        clubs = {}
        for club_data in clubs_data:
            club = Club.objects.create(
                club_name=club_data["name"], club_desc=club_data["desc"]
            )
            clubs[club.club_slug] = {
                "object": club,
                "admin_users": club_data["admin_users"],
            }

        return clubs

    def create_club_structure(self, clubs, users):
        """Create club roles and memberships with realistic distribution"""
        # Define realistic membership patterns
        club_membership_patterns = {
            "monash-engineering-society": {
                "members": [
                    "david_lead",
                    "jessica_lead",
                    "emily_member",
                    "lisa_member",
                    "robert_member",
                ],
                "project_admins": ["david_lead", "jessica_lead"],
            },
            "monash-computer-science-club": {
                "members": [
                    "james_lead",
                    "maria_member",
                    "kevin_member",
                    "olivia_member",
                ],
                "project_admins": ["james_lead"],
            },
            "monash-robotics-society": {
                "members": [
                    "david_lead",
                    "emily_member",
                    "lisa_member",
                    "robert_member",
                    "liam_member",
                ],
                "project_admins": ["david_lead"],
            },
            "monash-data-science-group": {
                "members": [
                    "jessica_lead",
                    "maria_member",
                    "kevin_member",
                    "olivia_member",
                    "liam_member",
                ],
                "project_admins": ["jessica_lead"],
            },
            "monash-cybersecurity-club": {
                "members": [
                    "james_lead",
                    "robert_member",
                    "maria_member",
                    "kevin_member",
                ],
                "project_admins": ["james_lead"],
            },
        }

        for club_slug, club_data in clubs.items():
            club = club_data["object"]

            # Create club roles
            admin_role = ClubRole.objects.create(role_name="admin", club=club)
            member_role = ClubRole.objects.create(role_name="member", club=club)

            # Add club admins
            for admin_username in club_data["admin_users"]:
                admin_user = users[admin_username]
                membership = Membership.objects.create(user=admin_user, club=club)
                membership.roles.set([admin_role])

            # Add members based on realistic patterns
            if club_slug in club_membership_patterns:
                pattern = club_membership_patterns[club_slug]

                # Add regular members
                for member_username in pattern["members"]:
                    if member_username in users:
                        member_user = users[member_username]
                        membership, created = Membership.objects.get_or_create(
                            user=member_user, club=club
                        )
                        if created:
                            membership.roles.set([member_role])
            else:
                # Fallback: add some random members
                all_members = users["member"] + users["project_admin"]
                for member in all_members[:3]:
                    membership, created = Membership.objects.get_or_create(
                        user=member, club=club
                    )
                    if created:
                        membership.roles.set([member_role])

    def create_projects(self, clubs):
        """Create realistic projects for each club"""
        projects_data = [
            # Engineering Society Projects
            {
                "club_slug": "monash-engineering-society",
                "name": "Smart Campus IoT Network",
                "desc": "Deploying IoT sensors across campus to monitor environmental conditions and optimize energy usage.",
                "completion": 75,
            },
            {
                "club_slug": "monash-engineering-society",
                "name": "Student Workshop Series",
                "desc": "Organizing hands-on workshops for engineering students to learn practical skills.",
                "completion": 90,
            },
            {
                "club_slug": "monash-engineering-society",
                "name": "Industry Partnership Program",
                "desc": "Building connections with local engineering firms for internships and job opportunities.",
                "completion": 60,
            },
            # Computer Science Club Projects
            {
                "club_slug": "monash-computer-science-club",
                "name": "Monash Hackathon 2024",
                "desc": "Annual 48-hour coding competition with industry sponsors and prizes.",
                "completion": 95,
            },
            {
                "club_slug": "monash-computer-science-club",
                "name": "Open Source Contribution Initiative",
                "desc": "Encouraging students to contribute to open source projects and build portfolios.",
                "completion": 40,
            },
            {
                "club_slug": "monash-computer-science-club",
                "name": "Tech Talk Series",
                "desc": "Monthly talks by industry professionals on cutting-edge technology topics.",
                "completion": 80,
            },
            # Robotics Society Projects
            {
                "club_slug": "monash-robotics-society",
                "name": "Autonomous Drone Project",
                "desc": "Building and programming drones for search and rescue operations.",
                "completion": 30,
            },
            {
                "club_slug": "monash-robotics-society",
                "name": "RoboCup Competition Team",
                "desc": "Preparing for international robotics competition with soccer-playing robots.",
                "completion": 70,
            },
            {
                "club_slug": "monash-robotics-society",
                "name": "Educational Robot Kits",
                "desc": "Creating affordable robot kits for high school students to learn programming.",
                "completion": 85,
            },
            # Data Science Group Projects
            {
                "club_slug": "monash-data-science-group",
                "name": "Campus Analytics Dashboard",
                "desc": "Analyzing student data to improve campus services and student experience.",
                "completion": 50,
            },
            {
                "club_slug": "monash-data-science-group",
                "name": "Climate Data Visualization",
                "desc": "Creating interactive visualizations of climate change data for public awareness.",
                "completion": 65,
            },
            # Cybersecurity Club Projects
            {
                "club_slug": "monash-cybersecurity-club",
                "name": "Security Awareness Campaign",
                "desc": "Educating students about cybersecurity best practices and threats.",
                "completion": 90,
            },
            {
                "club_slug": "monash-cybersecurity-club",
                "name": "Capture The Flag Competition",
                "desc": "Organizing cybersecurity competitions to test students' hacking skills.",
                "completion": 25,
            },
        ]

        projects = {}
        for project_data in projects_data:
            club = clubs[project_data["club_slug"]]["object"]
            project = Project.objects.create(
                club=club,
                project_name=project_data["name"],
                project_desc=project_data["desc"],
                archived=project_data["completion"] == 100,
            )
            projects[project.id] = {
                "object": project,
                "completion": project_data["completion"],
            }

        return projects

    def create_project_structure(self, projects, clubs, users):
        """Create project roles and memberships with realistic distribution"""
        # Define realistic project membership patterns
        # Each project gets different members and different project admins
        # Project leads are distributed across projects, not leading everything
        project_membership_patterns = {
            # Engineering Society Projects
            "Smart Campus IoT Network": {
                "project_admins": ["david_lead"],
                "members": ["emily_member", "lisa_member"],
            },
            "Student Workshop Series": {
                "project_admins": ["jessica_lead"],
                "members": ["robert_member", "emily_member"],
            },
            "Industry Partnership Program": {
                "project_admins": [],  # Only club admins lead this one
                "members": ["david_lead", "jessica_lead", "lisa_member"],
            },
            # Computer Science Club Projects
            "Monash Hackathon 2024": {
                "project_admins": ["james_lead"],
                "members": ["maria_member", "kevin_member"],
            },
            "Open Source Contributions": {
                "project_admins": [],  # Only club admins lead this one
                "members": ["james_lead", "olivia_member"],
            },
            "Programming Tutorials Series": {
                "project_admins": [],  # Only club admins lead this one
                "members": ["kevin_member", "maria_member"],
            },
            # Robotics Society Projects
            "Autonomous Drone Project": {
                "project_admins": ["david_lead"],
                "members": ["emily_member", "robert_member"],
            },
            "Robotic Arm Design": {
                "project_admins": [],  # Only club admins lead this one
                "members": ["david_lead", "lisa_member", "liam_member"],
            },
            "Competition Preparation": {
                "project_admins": [],  # Only club admins lead this one
                "members": ["robert_member", "emily_member"],
            },
            # Data Science Group Projects
            "Machine Learning Workshop": {
                "project_admins": ["jessica_lead"],
                "members": ["maria_member", "olivia_member"],
            },
            "Kaggle Competition Team": {
                "project_admins": [],  # Only club admins lead this one
                "members": ["jessica_lead", "kevin_member", "liam_member"],
            },
            "Data Visualization Portal": {
                "project_admins": [],  # Only club admins lead this one
                "members": ["olivia_member", "maria_member"],
            },
            # Cybersecurity Club Projects
            "Security Awareness Campaign": {
                "project_admins": ["james_lead"],
                "members": ["robert_member", "maria_member"],
            },
            "Capture The Flag Competition": {
                "project_admins": [],  # Only club admins lead this one
                "members": ["kevin_member", "maria_member"],
            },
        }

        for project_id, project_data in projects.items():
            project = project_data["object"]
            club = project.club

            # Create project roles
            admin_role = ProjectRole.objects.create(role_name="admin", project=project)
            member_role = ProjectRole.objects.create(
                role_name="member", project=project
            )

            # Add all club admins as project admins
            club_admins = []
            for club_slug, club_data in clubs.items():
                if club_data["object"] == club:
                    for admin_username in club_data["admin_users"]:
                        admin_user = users[admin_username]
                        club_admins.append(admin_user)
                    break

            for admin_user in club_admins:
                membership, created = ProjectMembership.objects.get_or_create(
                    user=admin_user, project=project
                )
                if (
                    created
                    or not membership.user_role.filter(role_name="admin").exists()
                ):
                    membership.user_role.add(admin_role)

            # Add project-specific admins and members based on project name
            project_name = project.project_name

            if project_name in project_membership_patterns:
                pattern = project_membership_patterns[project_name]

                # Add project admins
                for admin_username in pattern["project_admins"]:
                    if admin_username in users:
                        admin_user = users[admin_username]
                        membership, created = ProjectMembership.objects.get_or_create(
                            user=admin_user, project=project
                        )
                        if (
                            created
                            or not membership.user_role.filter(
                                role_name="admin"
                            ).exists()
                        ):
                            membership.user_role.add(admin_role)

                # Add regular members
                for member_username in pattern["members"]:
                    if member_username in users:
                        member_user = users[member_username]
                        membership, created = ProjectMembership.objects.get_or_create(
                            user=member_user, project=project
                        )
                        if created:
                            membership.user_role.add(member_role)
            else:
                # Fallback: add some random members
                all_members = users["member"] + users["project_admin"]
                num_members = random.randint(1, 3)  # Fewer members for variety
                selected_members = random.sample(
                    all_members, min(num_members, len(all_members))
                )
                for member in selected_members:
                    membership, created = ProjectMembership.objects.get_or_create(
                        user=member, project=project
                    )
                    if created:
                        membership.user_role.add(member_role)

    def create_task_statuses(self, projects):
        """Create standard task statuses for each project"""
        statuses = ["todo", "in-progress", "done"]

        for project_id, project_data in projects.items():
            project = project_data["object"]
            for status_name in statuses:
                TaskStatus.objects.create(
                    task_status_name=status_name, task_status_project=project
                )

    def create_tasks(self, projects, users):
        """Create realistic tasks with various completion levels and dates

        IMPORTANT:
        - All subtasks MUST be assigned to the same user as their parent task.
        - Tasks can ONLY be assigned to users who are members of that project.
        This is enforced in both frontend and backend.
        """
        task_templates = [
            # High-level project tasks
            "Project planning and requirements gathering",
            "Research and analysis phase",
            "Design and architecture planning",
            "Implementation and development",
            "Testing and quality assurance",
            "Documentation and user guides",
            "Deployment and launch preparation",
            "Post-launch monitoring and maintenance",
            "Stakeholder communication and updates",
            "Budget and resource management",
            # Technical tasks
            "Set up development environment",
            "Configure version control and CI/CD",
            "Implement core functionality",
            "Write unit tests and integration tests",
            "Code review and refactoring",
            "Performance optimization",
            "Security audit and vulnerability assessment",
            "Database design and optimization",
            "API development and documentation",
            "Frontend user interface development",
            # Administrative tasks
            "Schedule team meetings and standups",
            "Prepare project presentations",
            "Coordinate with external partners",
            "Manage project timeline and milestones",
            "Handle budget approvals and procurement",
            "Organize training sessions",
            "Prepare status reports",
            "Risk assessment and mitigation planning",
            "Team building and collaboration activities",
            "Final project evaluation and lessons learned",
        ]

        for project_id, project_data in projects.items():
            project = project_data["object"]
            completion = project_data["completion"]

            # CRITICAL: Get only members of THIS specific project
            project_members = ProjectMembership.objects.filter(project=project)
            project_member_users = [pm.user for pm in project_members]

            # Skip if no members (shouldn't happen, but safety check)
            if not project_member_users:
                self.stdout.write(
                    self.style.WARNING(
                        f"Skipping tasks for project '{project.project_name}' - no members found"
                    )
                )
                continue

            # Get task statuses for this project
            statuses = {
                status.task_status_name: status
                for status in TaskStatus.objects.filter(task_status_project=project)
            }

            # Create 8-15 tasks per project
            num_tasks = random.randint(8, 15)

            for i in range(num_tasks):
                # Determine task status based on project completion
                if completion >= 90:
                    # Project almost done - most tasks should be done
                    status_weights = {"done": 0.7, "in-progress": 0.2, "todo": 0.1}
                elif completion >= 70:
                    # Project well underway
                    status_weights = {"done": 0.4, "in-progress": 0.4, "todo": 0.2}
                elif completion >= 40:
                    # Project in progress
                    status_weights = {"done": 0.2, "in-progress": 0.5, "todo": 0.3}
                else:
                    # Project just started
                    status_weights = {"done": 0.1, "in-progress": 0.3, "todo": 0.6}

                # Select status based on weights
                status_name = random.choices(
                    list(status_weights.keys()), weights=list(status_weights.values())
                )[0]

                task_status = statuses.get(status_name, statuses["todo"])

                # Create task with realistic dates
                task_name = random.choice(task_templates)
                task_desc = f"Detailed description for {task_name.lower()}. This task involves specific deliverables and requirements."

                # Set due date - mostly in the future, some overdue
                today = timezone.now().date()
                random_val = random.random()
                if random_val < 0.2:  # 20% chance of overdue task
                    days_offset = random.randint(1, 30)
                    due_date = today - timedelta(days=days_offset)
                else:
                    days_offset = random.randint(1, 90)
                    due_date = today + timedelta(days=days_offset)

                # Assign to random member of THIS PROJECT (not all members!)
                assigned_user = random.choice(project_member_users)

                task = Task.objects.create(
                    task_user=assigned_user,
                    task_project=project,
                    task_name=task_name,
                    task_desc=task_desc,
                    task_due_date=due_date,
                    task_status=task_status,
                )

                # Create some subtasks
                if random.random() < 0.3:  # 30% chance of having subtasks
                    subtask_names = [
                        f"Research {task_name.lower()}",
                        f"Plan {task_name.lower()}",
                        f"Review {task_name.lower()}",
                        f"Test {task_name.lower()}",
                    ]

                    for subtask_name in random.sample(
                        subtask_names, random.randint(1, 2)
                    ):
                        # Subtask must be assigned to same user as parent task
                        # Subtask status should be related to parent status
                        if status_name == "done":
                            # If parent is done, subtasks are likely done too
                            subtask_status = statuses.get("done", task_status)
                        elif status_name == "in-progress":
                            # If parent is in-progress, subtasks are mixed
                            subtask_status = random.choice(
                                [
                                    statuses["todo"],
                                    statuses["in-progress"],
                                    statuses["done"],
                                ]
                            )
                        else:
                            # If parent is todo, subtasks are likely todo or in-progress
                            subtask_status = random.choice(
                                [statuses["todo"], statuses["in-progress"]]
                            )

                        subtask = Task.objects.create(
                            task_user=assigned_user,  # MUST be same as parent task
                            task_project=project,
                            task_name=subtask_name,
                            task_desc=f"Subtask for {task_name}",
                            task_due_date=due_date
                            - timedelta(
                                days=random.randint(0, 3)
                            ),  # Subtasks due before or on parent due date
                            task_status=subtask_status,
                        )
                        task.task_subtasks.add(subtask)

    def create_events(self, projects):
        """Create realistic events for projects"""
        event_templates = [
            "Team meeting and progress review",
            "Client presentation and demo",
            "Technical workshop and training",
            "Project milestone celebration",
            "Stakeholder feedback session",
            "Code review and collaboration session",
            "Testing and quality assurance checkpoint",
            "Project planning and sprint planning",
            "Industry expert guest talk",
            "Project showcase and exhibition",
        ]

        for project_id, project_data in projects.items():
            project = project_data["object"]

            # Create 2-4 events per project
            num_events = random.randint(2, 4)

            for i in range(num_events):
                event_name = random.choice(event_templates)
                event_desc = (
                    f"Event related to {project.project_name}: {event_name.lower()}"
                )

                # Events mostly in the future, some in the past
                if random.random() < 0.3:  # 30% chance of past event
                    event_date = date.today() - timedelta(days=random.randint(1, 60))
                else:
                    event_date = date.today() + timedelta(days=random.randint(1, 60))

                Event.objects.create(
                    event_name=event_name,
                    event_desc=event_desc,
                    event_date=event_date,
                    event_project=project,
                )

    def print_login_credentials(self, users):
        """Print login credentials for easy demo access"""
        self.stdout.write("\n" + "=" * 60)
        self.stdout.write(self.style.SUCCESS("DEMO LOGIN CREDENTIALS"))
        self.stdout.write("=" * 60)
        self.stdout.write("Password for all users: 123")
        self.stdout.write("")

        self.stdout.write(self.style.WARNING("CLUB ADMINS:"))
        for user in users["club_admin"]:
            self.stdout.write(
                f"  Username: {user.username} | Name: {user.first_name} {user.last_name}"
            )

        self.stdout.write("")
        self.stdout.write(self.style.WARNING("PROJECT ADMINS:"))
        for user in users["project_admin"]:
            self.stdout.write(
                f"  Username: {user.username} | Name: {user.first_name} {user.last_name}"
            )

        self.stdout.write("")
        self.stdout.write(self.style.WARNING("REGULAR MEMBERS:"))
        for user in users["member"]:
            self.stdout.write(
                f"  Username: {user.username} | Name: {user.first_name} {user.last_name}"
            )

        self.stdout.write("")
        self.stdout.write(self.style.SUCCESS("DEMO FEATURES:"))
        self.stdout.write("• Club admins can manage all projects in their clubs")
        self.stdout.write("• Project admins can manage specific projects")
        self.stdout.write("• Tasks have realistic completion levels and due dates")
        self.stdout.write("• Some projects are archived (100% complete)")
        self.stdout.write("• Mix of overdue, current, and future tasks")
        self.stdout.write("• Realistic club names and project descriptions")
        self.stdout.write("=" * 60)
