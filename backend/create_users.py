import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from lms.models import User

# Create superuser
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser(
        username='admin',
        email='admin@waffle.com',
        password='admin123',
        role='admin',
        first_name='Admin',
        last_name='User'
    )
    print("✓ Superuser 'admin' created (password: admin123)")
else:
    print("✓ Superuser 'admin' already exists")

# Create sample instructor
if not User.objects.filter(username='instructor').exists():
    User.objects.create_user(
        username='instructor',
        email='instructor@waffle.com',
        password='instructor123',
        role='instructor',
        first_name='John',
        last_name='Baker'
    )
    print("✓ Instructor 'instructor' created (password: instructor123)")
else:
    print("✓ Instructor already exists")

# Create sample student
if not User.objects.filter(username='student').exists():
    User.objects.create_user(
        username='student',
        email='student@waffle.com',
        password='student123',
        role='student',
        first_name='Jane',
        last_name='Doe'
    )
    print("✓ Student 'student' created (password: student123)")
else:
    print("✓ Student already exists")

print("\n✓ Database setup complete!")
