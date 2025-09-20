from django.core.management.base import BaseCommand
from main.task_email_service import TaskEmailService

class Command(BaseCommand):
    help = 'Send daily task due notifications to users'

    def handle(self, *args, **options):
        service = TaskEmailService()
        results = service.send_due_today()


