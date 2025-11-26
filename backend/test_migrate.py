import os
import django
import sys

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from django.core.management import call_command

try:
    call_command('migrate', verbosity=2)
    print("\n✓ Migrations completed successfully!")
except Exception as e:
    with open('migration_error.txt', 'w') as f:
        import traceback
        f.write(f"Error: {str(e)}\n\n")
        f.write(traceback.format_exc())
    print(f"\n✗ Migration error written to migration_error.txt")
    print(f"Error: {e}")
