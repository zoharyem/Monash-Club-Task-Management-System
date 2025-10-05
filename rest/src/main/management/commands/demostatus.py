from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from main.models import (
    Club,
    Project,
    Task,
    TaskStatus,
    Membership,
    ProjectMembership,
)

User = get_user_model()


class Command(BaseCommand):
    help = "Show current demo database status"

    def handle(self, *args, **options):
        self.stdout.write("=" * 60)
        self.stdout.write(self.style.SUCCESS("DEMO DATABASE STATUS"))
        self.stdout.write("=" * 60)

        # Users
        users = User.objects.all()
        self.stdout.write(f'\n{self.style.WARNING("USERS:")} {users.count()}')
        for user in users:
            self.stdout.write(
                f"  • {user.username} ({user.first_name} {user.last_name})"
            )

        # Clubs
        clubs = Club.objects.all()
        self.stdout.write(f'\n{self.style.WARNING("CLUBS:")} {clubs.count()}')
        for club in clubs:
            admin_count = Membership.objects.filter(
                club=club, roles__role_name__icontains="admin"
            ).count()
            self.stdout.write(f"  • {club.club_name} ({admin_count} admins)")

        # Projects
        projects = Project.objects.all()
        active_projects = projects.filter(archived=False)
        archived_projects = projects.filter(archived=True)

        self.stdout.write(
            f'\n{self.style.WARNING("PROJECTS:")} {projects.count()} total'
        )
        self.stdout.write(f"  • Active: {active_projects.count()}")
        self.stdout.write(f"  • Archived: {archived_projects.count()}")

        for project in projects:
            status = "ARCHIVED" if project.archived else "ACTIVE"
            member_count = ProjectMembership.objects.filter(project=project).count()
            admin_count = ProjectMembership.objects.filter(
                project=project, user_role__role_name__icontains="admin"
            ).count()
            self.stdout.write(
                f"  • {project.project_name} ({status}) - {member_count} members, {admin_count} admins"
            )

        # Tasks
        tasks = Task.objects.all()
        todo_tasks = Task.objects.filter(task_status__task_status_name="todo").count()
        in_progress_tasks = Task.objects.filter(
            task_status__task_status_name="in-progress"
        ).count()
        done_tasks = Task.objects.filter(task_status__task_status_name="done").count()
        overdue_tasks = Task.objects.filter(
            task_due_date__lt=timezone.now().date()
        ).count()

        self.stdout.write(f'\n{self.style.WARNING("TASKS:")} {tasks.count()} total')
        self.stdout.write(f"  • todo: {todo_tasks}")
        self.stdout.write(f"  • in-progress: {in_progress_tasks}")
        self.stdout.write(f"  • done: {done_tasks}")
        self.stdout.write(f"  • Overdue: {overdue_tasks}")

        # Project completion rates
        self.stdout.write(f'\n{self.style.WARNING("PROJECT COMPLETION RATES:")}')
        for project in active_projects:
            total_tasks = Task.objects.filter(task_project=project).count()
            if total_tasks > 0:
                done_tasks = Task.objects.filter(
                    task_project=project, task_status__task_status_name="done"
                ).count()
                completion = round((done_tasks / total_tasks) * 100)
                self.stdout.write(
                    f"  • {project.project_name}: {completion}% ({done_tasks}/{total_tasks} tasks)"
                )
            else:
                self.stdout.write(f"  • {project.project_name}: 0% (0/0 tasks)")

        self.stdout.write("=" * 60)
