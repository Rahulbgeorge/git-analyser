from django.core.management.base import BaseCommand
from accounts.models import User

class Command(BaseCommand):
    help = 'Creates a test user'

    def handle(self, *args, **kwargs):
        if not User.objects.filter(email='test@example.com').exists():
            User.objects.create_user(
                email='test@example.com',
                username='testuser',
                password='password123',
                phone='1234567890'
            )
            self.stdout.write(self.style.SUCCESS('Successfully created test user'))
        else:
            self.stdout.write(self.style.WARNING('Test user already exists'))
