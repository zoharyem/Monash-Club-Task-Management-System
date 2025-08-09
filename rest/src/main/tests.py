from django.db.models import QuerySet
from django.test import TestCase
from main.models import Club, User, Membership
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
        User.objects.create(username="eenow", first_name="iain", last_name="hill-lynch", password="katy(mycat)isFat")
        User.objects.create(username="killbotvi", first_name="max", last_name="crosby", password="katy(mycat)isFat")
        User.objects.create(username="benji", first_name="benjamin", last_name="Arie Kabillo", password="katy(mycat)isFat")
        User.objects.create(username="Zohar", first_name="zohar", last_name="yemini", password="katy(mycat)isFat")

        # create club
        Club.objects.create(club_name="monash judo", club_desc="the monash university judo club")
        
        # Join a club
    def test_user_can_join_club(self):
        iain = User.objects.get(username="eenow")
        club = Club.objects.get(club_name="monash judo")

        membershipM = Membership.objects.create(user=iain, club=club)
        membership = iain.memberships()

        self.assertIsInstance(membership, QuerySet)
        self.assertEqual(membership.model, Membership)
        self.assertEqual(membership.first(), membershipM)



        
