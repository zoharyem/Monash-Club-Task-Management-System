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
        print(overdue_tasks)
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
        
        # Send emails to users with tasks due today
        if len(user_tasks) > 0: 
            for user, tasks in user_tasks.items():
                overdue = overdue_user_tasks.get(user, [])
                html_content = self.create_email_html(user, tasks, overdue)
                print(html_content)
                email_service.send_email(
                    user.email, 
                    "📋 Task Reminder: Items Due Today", 
                    message="", 
                    html_content=html_content
                )
        
        # Send emails to users with only overdue tasks
        for user, tasks in overdue_user_tasks.items():
            if user not in user_tasks:  # Only if they didn't already get an email
                html_content = self.create_email_html(user, [], tasks)
                print(html_content)
                email_service.send_email(
                    user.email, 
                    "⚠️ Task Reminder: Overdue Items", 
                    message="", 
                    html_content=html_content
                )
    
    def create_email_html(self, user, due_today_tasks, overdue_tasks):
        """Create a beautiful HTML email template"""
        
        # Build task sections
        due_today_html = ""
        if due_today_tasks:
            due_today_html = f"""
            <div class="section">
                <h2 style="color: #2563eb; margin-top: 0; font-size: 20px; font-weight: 600;">
                    📅 Due Today
                </h2>
                <div class="task-list">
                    {self.format_tasks_html(due_today_tasks, "#eff6ff")}
                </div>
            </div>
            """
        
        overdue_html = ""
        if overdue_tasks:
            overdue_html = f"""
            <div class="section">
                <h2 style="color: #dc2626; margin-top: 0; font-size: 20px; font-weight: 600;">
                    ⚠️ Overdue Tasks
                </h2>
                <div class="task-list">
                    {self.format_tasks_html(overdue_tasks, "#fef2f2")}
                </div>
            </div>
            """
        
        html = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
                body {{
                    margin: 0;
                    padding: 0;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                    background-color: #f3f4f6;
                }}
                .container {{
                    max-width: 600px;
                    margin: 0 auto;
                    background-color: #ffffff;
                }}
                .header {{
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    padding: 40px 30px;
                    text-align: center;
                    color: white;
                }}
                .header h1 {{
                    margin: 0;
                    font-size: 28px;
                    font-weight: 700;
                }}
                .header p {{
                    margin: 10px 0 0 0;
                    font-size: 16px;
                    opacity: 0.9;
                }}
                .content {{
                    padding: 30px;
                }}
                .greeting {{
                    font-size: 18px;
                    color: #374151;
                    margin-bottom: 25px;
                    font-weight: 500;
                }}
                .section {{
                    margin-bottom: 30px;
                }}
                .task-list {{
                    margin-top: 15px;
                }}
                .task-item {{
                    padding: 15px;
                    margin-bottom: 10px;
                    border-radius: 8px;
                    border-left: 4px solid;
                    font-size: 14px;
                    line-height: 1.6;
                }}
                .footer {{
                    background-color: #f9fafb;
                    padding: 25px 30px;
                    text-align: center;
                    color: #6b7280;
                    font-size: 13px;
                    border-top: 1px solid #e5e7eb;
                }}
                .footer p {{
                    margin: 5px 0;
                }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>📋 Task Reminder</h1>
                    <p>Stay on top of your tasks</p>
                </div>
                
                <div class="content">
                    <div class="greeting">
                        Hello {user.get_full_name() if hasattr(user, 'get_full_name') else user}! 👋
                    </div>
                    
                    {due_today_html}
                    {overdue_html}
                    
                    <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
                        Keep up the great work! 💪
                    </p>
                </div>
                
                <div class="footer">
                    <p>This is an automated reminder from your task management system.</p>
                    <p style="margin-top: 10px;">© {timezone.now().year} </p>
                </div>
            </div>
        </body>
        </html>
        """
        
        return html
    
    def format_tasks_html(self, tasks, bg_color):
        """Format tasks as HTML list items"""
        if not tasks:
            return '<p style="color: #9ca3af; font-style: italic;">No tasks</p>'
        
        task_items = []
        for task in tasks:
            border_color = "#dc2626" if bg_color == "#fef2f2" else "#2563eb"
            task_str = str(task)
            task_items.append(f'''
                <div class="task-item" style="background-color: {bg_color}; border-left-color: {border_color};">
                    {task_str}
                </div>
            ''')
        
        return ''.join(task_items)   
