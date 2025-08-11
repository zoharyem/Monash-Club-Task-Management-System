from rest_framework import serializers 
from main.models import User, Club, ClubRole, Membership, Project, Project


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['username', 'first_name', 'last_name', 'email']


class ClubSerializer(serializers.ModelSerializer):
    class Meta:
        model = Club
        fields = ['club_name', 'club_desc', 'create_date']
