from django.test import TestCase
from main.models import Club, User
# Create your tests here.
class ClubTestCase(TestCase):

    def setUp(self):
        Club.objects.create(club_name="monash judo", club_desc="the monash university judo club")
        Club.objects.create(club_name="monash hpc", club_desc="monash high performance computing")


    def test_club_exists(self):
        mon_judo = Club.objects.get(club_name="monash judo")
        all_clubs = Club.objects.all()

        self.assertEqual(mon_judo.club_name,  "monash judo")
        self.assertEqual(all_clubs[0].club_name,  "monash judo")
        
class UserTestCase(TestCase):

    def setUp(self):
        # create users
        User.objects.create(username="eenow", fname="iain", lname="hill-lynch", password="katy(mycat)isFat")
        User.objects.create(username="killbotvi", fname="max", lname="crosby", password="katy(mycat)isFat")
        User.objects.create(username="benji", fname="benjamin", lname="Arie Kabillo", password="katy(mycat)isFat")
        User.objects.create(username="Zohar", fname="zohar", lname="yemini", password="katy(mycat)isFat")

        # create club
        Club.objects.create(club_name="monash judo", club_desc="the monash university judo club")
        
    #def user_can_join_club(self):
        
