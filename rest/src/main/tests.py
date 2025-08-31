from django.db.models import QuerySet
from django.test import TestCase
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from main.models import Club, User, Membership
from main.validators import PasswordComplexityValidator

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
        # create users with proper hashed passwords
        User.objects.create_user(username="eenow", first_name="iain", last_name="hill-lynch", password="SecurePass123!")
        User.objects.create_user(username="killbotvi", first_name="max", last_name="crosby", password="SecurePass123!")
        User.objects.create_user(username="benji", first_name="benjamin", last_name="Arie Kabillo", password="SecurePass123!")
        User.objects.create_user(username="Zohar", first_name="zohar", last_name="yemini", password="SecurePass123!")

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


class PasswordValidationTestCase(TestCase):
    """Test cases for password validation"""
    
    def setUp(self):
        self.validator = PasswordComplexityValidator()
    
    def test_valid_password(self):
        """Test that a valid password passes all checks"""
        valid_password = "SecurePass123!"
        try:
            self.validator.validate(valid_password)
        except ValidationError:
            self.fail("Valid password should not raise ValidationError")
    
    def test_password_no_uppercase(self):
        """Test that password without uppercase fails"""
        invalid_password = "securepass123!"
        with self.assertRaises(ValidationError) as context:
            self.validator.validate(invalid_password)
        self.assertIn('uppercase', str(context.exception))
    
    def test_password_no_lowercase(self):
        """Test that password without lowercase fails"""
        invalid_password = "SECUREPASS123!"
        with self.assertRaises(ValidationError) as context:
            self.validator.validate(invalid_password)
        self.assertIn('lowercase', str(context.exception))
    
    def test_password_no_number(self):
        """Test that password without number fails"""
        invalid_password = "SecurePass!"
        with self.assertRaises(ValidationError) as context:
            self.validator.validate(invalid_password)
        self.assertIn('number', str(context.exception))
    
    def test_password_no_special_character(self):
        """Test that password without special character fails"""
        invalid_password = "SecurePass123"
        with self.assertRaises(ValidationError) as context:
            self.validator.validate(invalid_password)
        self.assertIn('special', str(context.exception))
    
    def test_django_password_validation_integration(self):
        """Test that Django's validate_password function works with our custom validator"""
        # This should work with our custom validator
        valid_password = "SecurePass123!"
        try:
            validate_password(valid_password)
        except ValidationError:
            self.fail("Django validate_password should work with our custom validator")
        
        # This should fail
        invalid_password = "weak"
        with self.assertRaises(ValidationError):
            validate_password(invalid_password)


class EmailValidationTestCase(TestCase):
    """Test cases for email validation"""
    
    def test_email_required(self):
        """Test that email is required during user creation"""
        from main.serializers import SignupSerializer
        from django.core.exceptions import ValidationError
        
        # Test data without email
        data = {
            'username': 'testuser',
            'password': 'SecurePass123!'
        }
        
        serializer = SignupSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('email', serializer.errors)
    
    def test_email_uniqueness(self):
        """Test that duplicate emails are rejected"""
        from main.serializers import SignupSerializer
        
        # Create first user
        User.objects.create_user(
            username='user1',
            email='test@example.com',
            password='SecurePass123!'
        )
        
        # Try to create second user with same email
        data = {
            'username': 'user2',
            'email': 'test@example.com',
            'password': 'SecurePass123!'
        }
        
        serializer = SignupSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('email', serializer.errors)
        self.assertIn('already exists', str(serializer.errors['email'][0]))
    
    def test_valid_email_format(self):
        """Test that invalid email formats are rejected"""
        from main.serializers import SignupSerializer
        
        data = {
            'username': 'testuser',
            'email': 'invalid-email',
            'password': 'SecurePass123!'
        }
        
        serializer = SignupSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('email', serializer.errors)
        


        
