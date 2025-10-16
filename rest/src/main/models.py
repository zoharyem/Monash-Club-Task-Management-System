from django.db import models
from django.db.models import CASCADE, Q, ForeignKey, QuerySet
from django.contrib.auth.models import AbstractUser
from django.db.models.constraints import CheckConstraint
from django.utils.text import slugify

# Create your models here.

# TODO
# - [x] Club
# - [x] ClubRole
# - [x] Task
# - [x] TaskStatus
# - [x] TaskList
# - [x] User Django user
# - [x] ProjectAssignment
# - [x] Project
# - [x] ClubMembership
# - [x] ProjectRole
# - [x] Event


class User(AbstractUser):

    def __str__(self):
        return self.username

    def memberships(self) -> QuerySet["Membership"]:
        return Membership.objects.filter(user=self)

    def get_tasks(self) -> QuerySet["Task"]:
        return Task.objects.filter(task_user=self)


class Club(models.Model):
    club_name = models.CharField(max_length=100, unique=True)
    club_desc = models.CharField(max_length=400)
    create_date = models.DateField(auto_now_add=True)
    club_slug = models.SlugField(unique=True, max_length=100, blank=True)

    def save(self, *args, **kwargs):
        if not self.club_slug:
            self.club_slug = slugify(self.club_name)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.club_name}"


class ClubRole(models.Model):
    role_name = models.CharField(max_length=40)
    club = models.ForeignKey(Club, on_delete=models.CASCADE)

    def __str__(self):
        return self.role_name


class Membership(models.Model):
    STATUS_CHOICES = [
        ("active", "Active"),
        ("pending", "Pending"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    club = models.ForeignKey(Club, on_delete=models.CASCADE)
    roles = models.ManyToManyField(ClubRole, blank=False, null=False)
    joined = models.DateField(auto_now_add=True)
    is_new_member = models.BooleanField(default=True)
    status_changed = models.BooleanField(default=False)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="active")

    def save(self, *args, **kwargs):
        is_new = self.pk is None
        super().save(*args, **kwargs)

        if is_new and self.roles.count() == 0:
            default_role, _ = ClubRole.objects.get_or_create(
                club=self.club, role_name="Member"  # or whatever your default should be
            )
            self.roles.add(default_role)

        # Set is_new_member flag for new memberships
        if is_new:
            self.is_new_member = True
            self.status_changed = True

    def __str__(self):
        return f"{self.user} IN {self.club} ROLES {self.roles}"

    class Meta:
        unique_together = [["club", "user"]]


class Project(models.Model):
    club = models.ForeignKey(Club, on_delete=models.CASCADE)
    project_name = models.CharField(max_length=100)
    project_desc = models.CharField(max_length=400)
    archived = models.BooleanField(default=False)

    def __str__(self):
        return self.project_name


class ProjectRole(models.Model):
    role_name = models.CharField(max_length=40)
    project = models.ForeignKey(Project, on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.role_name} in {self.project}"


class ProjectMembership(models.Model):
    user = models.ForeignKey(
        User, on_delete=models.CASCADE
    )  # I think doing cascade is bad but well see
    project = models.ForeignKey(Project, on_delete=models.CASCADE)
    user_role = models.ManyToManyField(ProjectRole, blank=False, null=False)
    is_new_member = models.BooleanField(default=True)
    status_changed = models.BooleanField(default=False)

    def save(self, *args, **kwargs):
        is_new = self.pk is None
        super().save(*args, **kwargs)

        if is_new and self.user_role.count() == 0:
            default_role, _ = ProjectRole.objects.get_or_create(
                project=self.project,
                role_name="Member",  # or whatever your default should be
            )
            self.user_role.add(default_role)

        # Set is_new_member flag for new memberships
        if is_new:
            self.is_new_member = True
            self.status_changed = True

    def __str__(self):
        return f"{self.user}, in: {self.project} with role: {self.user_role}"

    class Meta:
        unique_together = [["project", "user"]]


class Event(models.Model):
    event_name = models.CharField(max_length=100)
    event_desc = models.CharField(max_length=400, blank=True)
    event_date = models.DateField()
    event_project = models.ForeignKey(Project, on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.event_name}, {self.event_date}"


class TaskStatus(models.Model):
    task_status_name = models.CharField(max_length=15)
    task_status_project = models.ForeignKey(Project, on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.task_status_name}"


class Task(models.Model):
    task_user = models.ForeignKey(User, on_delete=models.CASCADE)
    task_project = models.ForeignKey(Project, on_delete=models.CASCADE)
    task_name = models.CharField(max_length=100)
    task_desc = models.CharField(max_length=400)
    task_due_date = models.DateField()
    task_subtasks = models.ManyToManyField("self", symmetrical=False, blank=True)
    task_status = models.ForeignKey(
        TaskStatus, blank=True, null=True, on_delete=models.CASCADE
    )

    def __str__(self):
        return f"Task: {self.task_name}\n Due: {self.task_due_date}\n Description: {self.task_desc}\n"

    def delete(self, *args, **kwargs):
        """Override delete to cascade deletion to all subtasks"""
        # Get all subtasks before deleting parent
        subtasks = self.task_subtasks.all()

        # Delete all subtasks
        for subtask in subtasks:
            subtask.delete()

        # Call parent delete method
        super().delete(*args, **kwargs)

    class Meta:
        constraints = [
            models.CheckConstraint(
                check=Q(task_user__isnull=False) & Q(task_project__isnull=False),
                name="Needs to have a user or a project",
            ),
        ]


class InviteCode(models.Model):
    code = models.CharField(max_length=20, unique=True)
    club = models.ForeignKey(Club, on_delete=models.CASCADE)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)
    used_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="used_invite_codes",
    )
    used_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"Invite code: {self.code} for {self.club.club_name}"

    class Meta:
        unique_together = [["code"]]
