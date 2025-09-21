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
        overdue_tasks = Task.objects.filter(task_due_date__lt=today)
        print(due_today_tasks)

        user_tasks = {}
        for task in due_today_tasks:
            if task.task_user not in user_tasks:
                user_tasks[task.task_user] = []
            user_tasks[task.task_user].append(task)

        overdue_user_tasks = {}
        for task in overdue_tasks:
            if task.task_user not in overdue_user_tasks:
                overdue_user_tasks[task.task_user] = []
            overdue_user_tasks[task.task_user].append(task)


        for user, tasks in user_tasks.items():
            overdue_tasks = overdue_user_tasks[user]
            formatted_text = f"Hello {user}\nTasks due today:\n{self.format_tasts(tasks)
}\nOverdue Tasks:\n{self.format_tasts(overdue_tasks)}"
            print(formatted_text)
            email_service.send_email(user.email, "tasks due today", formatted_text)
            
    def format_tasts(self, tasks):
        return '\n'.join([tasks[i].__str__() for i in range(len(tasks))])
                  
        
    
