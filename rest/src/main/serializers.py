from asyncio import wait

from django.db.models.query import QuerySet
from django.shortcuts import get_object_or_404
from rest_framework import serializers
from main.models import (
    Event,
    ProjectMembership,
    Task,
    TaskStatus,
    User,
    Club,
    ClubRole,
    Membership,
    Project,
    ProjectRole,
    InviteCode,
)


class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = ["username", "first_name", "last_name", "email"]


class ClubSerializer(serializers.ModelSerializer):
    class Meta:
        model = Club
        fields = ["club_name", "club_desc", "create_date", "club_slug"]


class ClubRoleSerilizer(serializers.ModelSerializer):

    class Meta:
        model = ClubRole
        fields = ["id", "role_name", "club"]


class MembershipSerializer(serializers.ModelSerializer):
    username = serializers.CharField(write_only=True)
    user = serializers.StringRelatedField(read_only=True)
    club = serializers.StringRelatedField(read_only=True)
    roles = serializers.SlugRelatedField(
        many=True, slug_field="role_name", queryset=ClubRole.objects.all()
    )

    class Meta:
        model = Membership
        fields = [
            "username",
            "user",
            "club",
            "roles",
            "joined",
            "is_new_member",
            "status_changed",
            "status",
        ]

    def create(self, validated_data):
        username = validated_data.pop("username")
        roles = validated_data.pop("roles")

        user = get_object_or_404(User, username=username)

        membership = Membership.objects.create(user=user, **validated_data)

        membership.roles.set(roles)

        return membership


class ProjectSerializer(serializers.ModelSerializer):
    club = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = Project
        fields = "__all__"


class ProjectRoleSerializer(serializers.ModelSerializer):
    project = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = ProjectRole
        fields = "__all__"


class ProjectMembershipSerializer(serializers.ModelSerializer):
    username = serializers.CharField(write_only=True)
    user = serializers.StringRelatedField(read_only=True)
    user_id = serializers.IntegerField(source="user.id", read_only=True)
    user_username = serializers.CharField(source="user.username", read_only=True)
    user_first_name = serializers.CharField(source="user.first_name", read_only=True)
    user_last_name = serializers.CharField(source="user.last_name", read_only=True)
    user_email = serializers.CharField(source="user.email", read_only=True)
    project = serializers.StringRelatedField(read_only=True)
    project_id = serializers.IntegerField(source="project.id", read_only=True)
    user_role = serializers.SlugRelatedField(
        many=True, slug_field="role_name", queryset=ProjectRole.objects.all()
    )
    roles = serializers.SerializerMethodField()
    is_admin = serializers.SerializerMethodField()

    class Meta:
        model = ProjectMembership
        fields = "__all__"

    def get_roles(self, obj):
        return [role.role_name for role in obj.user_role.all()]

    def get_is_admin(self, obj):
        roles = [role.role_name.lower() for role in obj.user_role.all()]
        return "admin" in roles or "project admin" in roles

    def create(self, validated_data):
        username = validated_data.pop("username")
        roles = validated_data.pop("user_role")

        user = get_object_or_404(User, username=username)

        membership = ProjectMembership.objects.create(user=user, **validated_data)

        membership.user_role.set(roles)

        return membership


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = "__all__"


class TaskStatusSerializer(serializers.ModelSerializer):

    class Meta:
        model = TaskStatus
        fields = "__all__"


class TaskSerializer(serializers.ModelSerializer):
    username = serializers.CharField(write_only=True)
    club_name = serializers.CharField(
        source="task_project.club.club_name", read_only=True
    )
    club_slug = serializers.CharField(
        source="task_project.club.club_slug", read_only=True
    )
    task_user = serializers.StringRelatedField(read_only=True)
    task_project = serializers.StringRelatedField(read_only=True)
    task_project_id = serializers.IntegerField(source="task_project.id", read_only=True)
    task_status = serializers.CharField(required=False, allow_blank=True)
    task_status_actual = serializers.StringRelatedField(
        source="task_status.task_status_name"
    )

    def validate_task_status_name(self, value):
        # This will be handled in the create method
        return value

    print(club_name)

    def create(self, validated_data):
        print(validated_data)
        username = validated_data.pop("username")
        task_status_name = validated_data.pop("task_status", None)

        user = get_object_or_404(User, username=username)
        project = validated_data.get("task_project")

        # CRITICAL: Validate that user is a member of the project
        if project:
            from main.models import ProjectMembership

            if not ProjectMembership.objects.filter(
                user=user, project=project
            ).exists():
                from rest_framework.exceptions import ValidationError

                raise ValidationError(
                    f"User '{username}' is not a member of project '{project.project_name}'. "
                    f"Tasks can only be assigned to project members."
                )

        status = None
        # If task_status_name is provided, find or create the TaskStatus for this project
        if task_status_name and project:
            try:
                status = TaskStatus.objects.get(
                    task_status_name=task_status_name, task_status_project=project
                )
            except TaskStatus.DoesNotExist:
                # If no TaskStatus exists for this project, create one
                status = TaskStatus.objects.create(
                    task_status_name=task_status_name, task_status_project=project
                )
            except TaskStatus.MultipleObjectsReturned:
                # If multiple exist, take the first one
                status = TaskStatus.objects.filter(
                    task_status_name=task_status_name, task_status_project=project
                ).first()

        print(user)
        task = Task.objects.create(task_user=user, task_status=status, **validated_data)

        return task

    class Meta:
        model = Task
        fields = [
            "id",
            "task_user",
            "club_name",
            "club_slug",
            "task_project",
            "task_project_id",
            "task_status",
            "task_name",
            "task_desc",
            "task_due_date",
            "task_subtasks",
            "username",
            "task_status_actual",
        ]


#  ecific endpoints
class SignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    email = serializers.EmailField(
        required=True,
        error_messages={
            "required": "Email is required.",
            "invalid": "Enter a valid email address.",
            "blank": "Email cannot be blank.",
        },
    )

    class Meta:
        model = User
        fields = ("username", "password", "email")

    def validate_email(self, value):
        """
        Check that the email is not already in use.
        """
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
        )
        return user


class ProjectWithMembersSerializer(serializers.ModelSerializer):
    club = serializers.StringRelatedField(read_only=True)
    members = serializers.SerializerMethodField()
    member_count = serializers.SerializerMethodField()
    completion_percentage = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            "id",
            "project_name",
            "project_desc",
            "club",
            "members",
            "member_count",
            "archived",
            "completion_percentage",
        ]

    def get_members(self, obj):
        # Get all project memberships for this project
        memberships = ProjectMembership.objects.filter(project=obj).select_related(
            "user"
        )

        members_data = []
        for membership in memberships:
            # Get all roles for this membership
            roles = [role.role_name for role in membership.user_role.all()]

            members_data.append(
                {
                    "user_id": membership.user.id,
                    "username": membership.user.username,
                    "first_name": membership.user.first_name,
                    "last_name": membership.user.last_name,
                    "email": membership.user.email,
                    "roles": roles,
                    "is_admin": "admin" in [role.lower() for role in roles]
                    or "project admin" in [role.lower() for role in roles],
                }
            )

        return members_data

    def get_member_count(self, obj):
        return ProjectMembership.objects.filter(project=obj).count()

    def get_completion_percentage(self, obj):
        from main.models import Task, TaskStatus

        # Get all tasks for this project
        total_tasks = Task.objects.filter(task_project=obj).count()

        if total_tasks == 0:
            return 0

        # Get tasks with 'done' status
        try:
            done_status = TaskStatus.objects.get(
                task_status_name="done", task_status_project=obj
            )
            completed_tasks = Task.objects.filter(
                task_project=obj, task_status=done_status
            ).count()
        except TaskStatus.DoesNotExist:
            # If no 'done' status exists, assume no tasks are completed
            completed_tasks = 0

        return round((completed_tasks / total_tasks) * 100)


class InviteCodeSerializer(serializers.ModelSerializer):
    club_name = serializers.CharField(source="club.club_name", read_only=True)
    created_by_username = serializers.CharField(
        source="created_by.username", read_only=True
    )
    used_by_username = serializers.CharField(source="used_by.username", read_only=True)
    is_expired = serializers.SerializerMethodField()

    class Meta:
        model = InviteCode
        fields = [
            "id",
            "code",
            "club",
            "club_name",
            "created_by",
            "created_by_username",
            "created_at",
            "expires_at",
            "is_used",
            "used_by",
            "used_by_username",
            "used_at",
            "is_expired",
        ]
        read_only_fields = [
            "id",
            "code",
            "created_at",
            "is_used",
            "used_by",
            "used_at",
            "expires_at",
        ]

    def get_is_expired(self, obj):
        from django.utils import timezone

        return timezone.now() > obj.expires_at

    def create(self, validated_data):
        import secrets
        import string
        from datetime import datetime, timedelta
        from django.utils import timezone

        # Generate a unique invite code
        while True:
            code = "".join(
                secrets.choice(string.ascii_uppercase + string.digits) for _ in range(8)
            )
            if not InviteCode.objects.filter(code=code).exists():
                break

        # Set expiration to 7 days from now
        expires_at = timezone.now() + timedelta(days=7)

        # Add the generated fields to validated_data
        validated_data["code"] = code
        validated_data["expires_at"] = expires_at

        return super().create(validated_data)


class JoinClubSerializer(serializers.Serializer):
    invite_code = serializers.CharField(max_length=20)

    def validate_invite_code(self, value):
        try:
            invite_code = InviteCode.objects.get(code=value)
            if invite_code.is_used:
                raise serializers.ValidationError(
                    "This invite code has already been used."
                )

            from django.utils import timezone

            if timezone.now() > invite_code.expires_at:
                raise serializers.ValidationError("This invite code has expired.")

            return value
        except InviteCode.DoesNotExist:
            raise serializers.ValidationError("Invalid invite code.")
