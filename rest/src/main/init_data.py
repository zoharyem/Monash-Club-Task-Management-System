from main.models import Club, User, ProjectMembership, Task, Project, TaskStatus, Membership

def init_data_models(**kwargs):
    User.objects.all().delete()
    Task.objects.all().delete()
    Club.objects.all().delete()
    Project.objects.all().delete()
    Project

    user1 = User.objects.create(username="eenow_1", first_name="iain", last_name="hill-lynch", password="katy(mycat)isFat")
    User.objects.create(username="killbotvi_1", first_name="max", last_name="crosby", password="katy(mycat)isFat")
    User.objects.create(username="benji_1", first_name="benjamin", last_name="Arie Kabillo", password="katy(mycat)isFat")
    User.objects.create(username="Zohar_1", first_name="zohar", last_name="yemini", password="katy(mycat)isFat")

    club1 = Club.objects.create(
        club_name="Clubhouse", 
        club_desc="This is the potato clubber",
    )
    club2 = Club.objects.create(
        club_name="Clubhouse2", 
        club_desc="This is the apple clubber",
    )


    project = Project.objects.create(club=club1, project_name="project1",
                                     project_desc="this is the potato bakery")
    project2 = Project.objects.create(club=club1, project_name="project2",
                                     project_desc="club 1 proj 2")
    project3 = Project.objects.create(club=club2, project_name="project3",
                                     project_desc="club 2 proj 3")
    project4 = Project.objects.create(club=club2, project_name="project4",
                                     project_desc="club 2 proj 4")
    
    ProjectMembership1 = ProjectMembership.objects.create(user=user1, project=project)
    ProjectMembership2 = ProjectMembership.objects.create(user=user1, project=project2)
    ProjectMembership3 = ProjectMembership.objects.create(user=user1, project=project3)
    ProjectMembership4 = ProjectMembership.objects.create(user=user1, project=project4)

    clubMembership1 = Membership.objects.create(user = user1, club=club1)
    clubMembership2 = Membership.objects.create(user = user1, club=club2)

    # Project 1
    status_project1_todo = TaskStatus.objects.create(task_status_name="todo", task_status_project=project)
    status_project1_in_progress = TaskStatus.objects.create(task_status_name="in-progress", task_status_project=project)
    status_project1_done = TaskStatus.objects.create(task_status_name="done", task_status_project=project)

    # Project 2
    status_project2_todo = TaskStatus.objects.create(task_status_name="todo", task_status_project=project2)
    status_project2_in_progress = TaskStatus.objects.create(task_status_name="in-progress", task_status_project=project2)

    # Project 3
    status_project3_todo = TaskStatus.objects.create(task_status_name="todo", task_status_project=project3)
    status_project3_in_progress = TaskStatus.objects.create(task_status_name="in-progress", task_status_project=project3)
    status_project3_done = TaskStatus.objects.create(task_status_name="done", task_status_project=project3)

    # Project 4
    status_project4_todo = TaskStatus.objects.create(task_status_name="todo", task_status_project=project4)
    status_project4_in_progress = TaskStatus.objects.create(task_status_name="in-progress", task_status_project=project4)
    status_project4_done = TaskStatus.objects.create(task_status_name="done", task_status_project=project4)

    

    Task.objects.create(task_user=user1, task_project=project, task_name="task1", task_desc="task desc 1", task_status=status_project1_todo)
    Task.objects.create(task_user=user1, task_project=project, task_name="task2", task_desc="task desc 2", task_status=status_project1_todo)
    Task.objects.create(task_user=user1, task_project=project, task_name="task3", task_desc="task desc 3", task_status=status_project1_in_progress)
    Task.objects.create(task_user=user1, task_project=project2, task_name="task4", task_desc="task desc 4", task_status=status_project2_in_progress)
    Task.objects.create(task_user=user1, task_project=project2, task_name="task5", task_desc="task desc 5", task_status=status_project2_todo)
    Task.objects.create(task_user=user1, task_project=project3, task_name="task6", task_desc="task desc 6", task_status=status_project3_todo)
    Task.objects.create(task_user=user1, task_project=project4, task_name="task7", task_desc="task desc 7", task_status=status_project4_done)