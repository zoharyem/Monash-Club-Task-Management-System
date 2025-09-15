from main.models import User, Task
from main.alerts import email_service
from django.utils import timezone


class TaskEmailService:

    def __init__(self):
        pass

    def send_due_today(self):
        today = timezone.now().date()
        print(today)
        due_today_tasks = Task.objects.filter(task_due_date=today)
        print(due_today_tasks)

        user_tasks = {}
        for task in due_today_tasks:
            if task.task_user not in user_tasks:
                user_tasks[task.task_user] = []
            user_tasks[task.task_user].append(task)

        for user, tasks in user_tasks.items():
            print(user)
            print(tasks)
            email_service.send_email(user.email, "tasks due today", tasks.__str__())
            
            
    
