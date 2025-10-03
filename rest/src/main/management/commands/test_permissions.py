from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from main.models import Club, Membership, ClubRole
from main.permissions import IsClubAdmin


class Command(BaseCommand):
    help = "Test club admin permissions for debugging"

    def add_arguments(self, parser):
        parser.add_argument("username", type=str, help="Username to test")
        parser.add_argument("club_slug", type=str, help="Club slug to test")

    def handle(self, *args, **options):
        username = options["username"]
        club_slug = options["club_slug"]

        try:
            user = User.objects.get(username=username)
            club = Club.objects.get(club_slug=club_slug)

            self.stdout.write(f"Testing permissions for user: {username}")
            self.stdout.write(f"Club: {club.club_name} (slug: {club.club_slug})")

            # Get membership
            try:
                membership = Membership.objects.get(user=user, club=club)
                self.stdout.write(f"Membership found: {membership}")

                # Get roles
                roles = membership.roles.all()
                self.stdout.write(f"User roles: {[role.role_name for role in roles]}")

                # Check if user has admin role
                has_admin = roles.filter(role_name="admin").exists()
                self.stdout.write(f"Has admin role: {has_admin}")

                # Test the permission class
                class MockView:
                    def __init__(self, club_slug):
                        self.kwargs = {"club_slug": club_slug}

                mock_view = MockView(club_slug)
                permission = IsClubAdmin()

                # Create a mock request
                class MockRequest:
                    def __init__(self, user):
                        self.user = user

                mock_request = MockRequest(user)

                has_permission = permission.has_permission(mock_request, mock_view)
                self.stdout.write(f"Permission check result: {has_permission}")

            except Membership.DoesNotExist:
                self.stdout.write(
                    f"User {username} is not a member of club {club.club_name}"
                )

        except User.DoesNotExist:
            self.stdout.write(f"User {username} not found")
        except Club.DoesNotExist:
            self.stdout.write(f"Club with slug {club_slug} not found")
