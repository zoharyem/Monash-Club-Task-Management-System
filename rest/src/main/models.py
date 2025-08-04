from django.db import models
from django.contrib.auth.models import User
# Create your models here.


class Club(models.Model):
    club_name = models.CharField(max_length=40, unique=True)
    club_desc = models.CharField(max_length=100)
    create_date = models.DateField(auto_now_add=True)
    
    def __str__(self):
        return f'{self.club_name}'

class ClubRole(models.Model):
    role_name = models.CharField(max_length=40)
    club = models.ForeignKey(Club, on_delete=models.CASCADE)

    def __str__(self):
        return self.role_name


class Membership(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    club = models.ForeignKey(Club, on_delete=models.CASCADE)
    roles = models.ManyToManyField(ClubRole, blank=False, null=False)
    joined = models.DateField(auto_now_add=True)

    def __str__(self):
        return f'{self.user} IN {self.club} ROLES {self.roles}'


class Project(models.Model):
    club = models.ForeignKey(Club, on_delete=models.CASCADE)
    project_name = models.CharField(max_length=40)
    projet_desc = models.CharField(max_length=100)


    def __str__(self):
        return self.project_name

class ProjectRole(models.Model):
    role_name = models.CharField(max_length=40)
    project = models.ForeignKey(Project, on_delete=models.CASCADE)

    def __str__(self):
        return f'{self.role_name} in {self.project}'

# class ProjectMembership(models.Model):






