import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from django.conf import settings
import logging

logger = logging.getLogger(__name__)

class EmailService:
    def __init__(self):
        self.smtp_server = getattr(settings, 'EMAIL_HOST', 'smtp.gmail.com')
        self.smtp_port = getattr(settings, 'EMAIL_PORT', 587)
        self.email = getattr(settings, 'EMAIL_HOST_USER', '')
        self.password = getattr(settings, 'EMAIL_HOST_PASSWORD', '')
        self.use_tls = getattr(settings, 'EMAIL_USE_TLS', True)
        
        if not self.email or not self.password:
            logger.error("Email credentials not configured in settings")
    
    def send_email(self, to_email, subject, message, html_content=None, from_email=None):
        """Send email using SMTP"""
        try:
            if not from_email:
                from_email = self.email
            
            # Create message
            if html_content:
                msg = MIMEMultipart('alternative')
                text_part = MIMEText(message, 'plain')
                html_part = MIMEText(html_content, 'html')
                msg.attach(text_part)
                msg.attach(html_part)
            else:
                msg = MIMEMultipart()
                msg.attach(MIMEText(message, 'plain'))
            
            msg['From'] = from_email
            msg['To'] = to_email
            msg['Subject'] = subject
            
            # Connect to server and send email
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            
            if self.use_tls:
                server.starttls()
            
            server.login(self.email, self.password)
            text = msg.as_string()
            server.sendmail(from_email, to_email, text)
            server.quit()
            
            logger.info(f"Email sent successfully to {to_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send email: {str(e)}")
            return False
    
    def send_bulk_email(self, recipients, subject, message, html_content=None):
        """Send email to multiple recipients"""
        success_count = 0
        for recipient in recipients:
            if self.send_email(recipient, subject, message, html_content):
              success_count += 1
        
        logger.info(f"Bulk email sent to {success_count}/{len(recipients)} recipients")
        return success_count
    
    def send_bulk_task_notifications(self, user_task_data):
        """
        Send task due notifications to multiple users
        
        Args:
            user_task_data: Dict with user emails as keys and user data as values
            
        Returns:
            Dict mapping user emails to success status
        """
        results = {}
        
        for email, data in user_task_data.items():
            success = self.send_task_due_email(
                user_email=email,
                user_name=data['name'],
                tasks=data['tasks']
            )
            results[email] = success
            
        return results
email_service = EmailService()
