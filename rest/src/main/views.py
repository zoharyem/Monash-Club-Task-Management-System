from asyncio import wait
from django.core.serializers import serialize
from django.core.serializers.base import Serializer
from django.shortcuts import render, get_object_or_404
from django.http import Http404
from django.urls import is_valid_path
from main import serializers
from main.permissions import IsClubAdmin, IsClubMember, IsOwner, IsProjectAdmin, IsProjectMember
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics
# Create your views here.
from rest_framework.authtoken.models import Token
from main.serializers import EventSerializer, MembershipSerializer, ProjectMembershipSerializer, ProjectRoleSerializer, ProjectSerializer, TaskSerializer, UserSerializer, ClubSerializer, SignupSerializer, ClubRoleSerilizer, MembershipSerializer
from main.models import Project, ProjectMembership, ProjectRole, Task, User, Club, ClubRole, Membership, Event
from rest_framework.renderers import JSONRenderer, BrowsableAPIRenderer
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework import status, viewsets
from rest_framework.permissions import IsAuthenticated, IsAdminUser


def test(request):
    return render(request, 'main/test.html')

class Signup(APIView):

    def post(self, request, format=None):
        serializer = SignupSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            token, _ = Token.objects.get_or_create(user=user)
            return Response({
                'token': token.key,
                'user_id': user.id,
                'username': user.username
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ObtainAuthTokenBrowsable(ObtainAuthToken):
    renderer_classes = [JSONRenderer, BrowsableAPIRenderer]  # Add browsable API renderer

    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        token = Token.objects.get(key=response.data['token'])
        return Response({
            'token': token.key,
            'user_id': token.user_id,
            'username': token.user.username,
        })


class UserList(APIView):
   # permission_classes = [IsAuthenticated] #removed for testing
    
    def get(self, request, format=None):
        users = User.objects.all()
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)

    def post(self, request, format=None):
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UserDetail(APIView):
    """
    Retrieve, update or delete a user instance.
    """

    permission_classes = [IsOwner, IsAuthenticated]

    def get_object(self, username):
        try:
            return User.objects.get(username=username)
        except User.DoesNotExist:
            raise Http404

    def get(self, request, username, format=None):
        user = self.get_object(username)
        serializer = UserSerializer(user)
        return Response(serializer.data)

    def put(self, request, username, format=None):
        user = self.get_object(username)
        serializer = UserSerializer(user, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, username, format=None):
        user = self.get_object(username)
        user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class ClubList(generics.ListCreateAPIView):
    
    permission_classes = [IsAuthenticated]
    queryset = Club.objects.all()
    serializer_class = ClubSerializer

class ClubDetail(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ClubSerializer
    lookup_field = 'club_slug'  
    lookup_url_kwarg = 'club_name'
    
    def get_queryset(self):
        return Club.objects.all()   


class ClubRoleList(APIView):
    

    permission_classes = [IsAuthenticated, IsClubAdmin]
    def get(self, request, club_name):
        club = get_object_or_404(Club, club_slug=club_name)
        print(club)
        roles = ClubRole.objects.filter(club=club)
        print(roles)
        serializer = ClubRoleSerilizer(roles, many=True)
        print(serializer.data)
        return Response(serializer.data)
    
    def post(self, request, club_name):
        club = get_object_or_404(Club, club_slug=club_name)
        serializer = ClubRoleSerilizer(data=request.data)
        
        if serializer.is_valid():
            serializer.save(club=club)  # This sets the club_id
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UserMembershipList(APIView):


    permission_classes = [IsAuthenticated, IsOwner]

    def get(self, request, username):
        user = get_object_or_404(User, username=username)
        
        memberships = Membership.objects.filter(user=user)
        
        serializer = MembershipSerializer(memberships, many=True)
        return Response(serializer.data)

    # I think I should remove this users should not be able to add themselves to clubs
    # maybe this can turn into the request system
    def post(self, request, username):
        user = get_object_or_404(User, username=username)
        
        # Get club name from request data
        club_name = request.data.get('club_name')
        if not club_name:
            return Response(
                {'error': 'club_name is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        club = get_object_or_404(Club, club_name=club_name)
        
        data = request.data.copy()
        data['user'] = user.id
        data['club'] = club.id
        
        data.pop('club_name', None)
        
        serializer = MembershipSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)




class ClubMembershipList(APIView):

    permission_classes = [IsAuthenticated, IsClubAdmin]

    def get(self, request, club_name):
        club = get_object_or_404(Club, club_slug=club_name)
        memberships = Membership.objects.filter(club=club)
        serializer = MembershipSerializer(memberships, many=True)
        return Response(serializer.data)
    
    def post(self, request, club_name):
        club = get_object_or_404(Club, club_slug=club_name)
        serializer = MembershipSerializer(data=request.data)
        
        if serializer.is_valid():
            serializer.save(club=club)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UserProjects(APIView):


    permission_classes = [IsAuthenticated, IsOwner]
    def get(self, request, username):
        user = get_object_or_404(User, username=username)
        projects = ProjectMembership.objects.filter(user=user)
        serializer = ProjectMembershipSerializer(projects, many=True)
        return Response(serializer.data)

class ClubProjects(APIView):

    permission_classes = [IsAuthenticated, IsClubAdmin]
    def get(self, request, club_name):
        club = get_object_or_404(Club, club_slug=club_name)
        projects = Project.objects.filter(club=club)
        serializer = ProjectSerializer(projects, many=True)
        return Response(serializer.data)

    def post(self, request, club_name):
        club = get_object_or_404(Club, club_slug=club_name)
        data = request.data.copy()
        data['club'] = club.id
        serializer = ProjectSerializer(data=data)
        print(club)
        print(serializer.is_valid())
        if serializer.is_valid():
            serializer.save(club=club)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProjectDetailView(APIView):


    permission_classes = [IsAuthenticated, IsProjectMember]
    def get(self, request, club_name, project_id):
        # club = get_object_or_404(Club, club_slug=club_name)
        # project = get_object_or_404(Project, id=project_id)

        project = Project.objects.get(id=project_id)
        serializer = ProjectSerializer(project, many=False)
        return Response(serializer.data)



class ProjectMembershipView(APIView):


    permission_classes = [IsAuthenticated, IsProjectAdmin]

    def get(self, request, club_name, project_id):
        project = get_object_or_404(Project, id=project_id)
        projectMembership = ProjectMembership.objects.filter(project=project)
        serializer = ProjectMembershipSerializer(projectMembership, many=True)
        return Response(serializer.data)

    def post(self, request, club_name, project_id):
        project = get_object_or_404(Project, id=project_id)
        #data = request.data.copy()
        #data['project'] = project_id
        serializer = ProjectMembershipSerializer(data=request.data)


        if serializer.is_valid():
            serializer.save(project=project)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, club_name, project_id):
        membership = get_object_or_404(ProjectMembership, request.membership)
        membership.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class ProjectRolesView(APIView):


    permission_classes = [IsAuthenticated, IsProjectAdmin]

    def get(self, request, club_name, project_id):
        project = get_object_or_404(Project, id=project_id)
        roles = ProjectRole.objects.filter(project=project)
        serializer = ProjectRoleSerializer(roles, many=True)
        return Response(serializer.data)

    def post(self, request, club_name, project_id):
        data = request.data.copy()
        data['project'] = project_id
        serializer = ProjectRoleSerializer(data=data)
        if serializer.is_valid():
             serializer.save()
             return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ProjectListTasksView(APIView):


    permission_classes = [IsAuthenticated, IsProjectMember]

    def get(self, request, club_name, project_id):
        project = get_object_or_404(Project, id=project_id)
        tasks = Task.objects.filter(task_project=project)
        serializer = TaskSerializer(tasks, many=True)
        return Response(serializer.data)

    def post(self, request, club_name, project_id):
        data = request.data.copy()
        data['task_project'] = project_id
        print(request.data)
        serializer = TaskSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class TaskDetailView(APIView):


    permission_classes = [IsAuthenticated, IsProjectMember]

    def get(self, request, club_name, project_id, task_id):
        task = get_object_or_404(Task, id=task_id)
        serializer = TaskSerializer(task)
        return Response(serializer.data)

class UserTaskListView(APIView):


    permission_classes = [IsAuthenticated, IsOwner]

    def get(self, request, username):
        user = get_object_or_404(User, username=username)
        tasks = Task.objects.filter(task_user=user)
        serializer = TaskSerializer(tasks, many=True)
        return Response(serializer.data)

class EventsListView(APIView):

    permission_classes = [IsAuthenticated, IsClubMember]

    def get(self, request, club_name, project_id):
        project = get_object_or_404(Project, id=project_id)
        events = Event.objects.filter(event_project=project)
        serializer = EventSerializer(events, many=True)
        return Response(serializer.data)

    def post(self, request, club_name, project_id):
        data = request.data.copy()
        data['event_project'] = project_id
        print(request.data)
        serializer = EventSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)




