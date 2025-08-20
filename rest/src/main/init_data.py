from main.models import Club, User, Membership, Task, Project, TaskStatus

def init_data_models():
    User.objects.all().delete()
    Task.objects.all().delete()
    Club.objects.all().delete()
    Project.objects.all().delete()

    user1 = User.objects.create(username="eenow_1", first_name="iain", last_name="hill-lynch", password="katy(mycat)isFat")
    User.objects.create(username="killbotvi_1", first_name="max", last_name="crosby", password="katy(mycat)isFat")
    User.objects.create(username="benji_1", first_name="benjamin", last_name="Arie Kabillo", password="katy(mycat)isFat")
    User.objects.create(username="Zohar_1", first_name="zohar", last_name="yemini", password="katy(mycat)isFat")

    club = Club.objects.create(
        club_name="Clubhouse", 
        club_desc="This is the potato clubber",
    )

    project = Project.objects.create(club=club, project_name="project1",
                                     project_desc="this is the potato bakery")
    

    status = TaskStatus.objects.create(task_status_name="todo", task_status_project=project)

    Task.objects.create(
        task_user=user1,
        task_project=project,
        task_name='task1',
        task_desc='i like to bake potatos',
        task_status=status,
     )