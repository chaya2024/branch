# Before running this script, ensure you have migrated your database.
# In your terminal, from the project's root directory, run:
# python manage.py makemigrations api
# python manage.py migrate

# To run this script, from the backend directory, use:
# python api/scripts/populate_db.py

import os
import sys
import django
import json

# Add the backend directory to the Python path
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, backend_dir)

# Set up Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'rightly_backend.settings')

# Add the parent directory to sys.path to find rightly_backend
parent_dir = os.path.dirname(backend_dir)
sys.path.insert(0, parent_dir)

django.setup()

# Now we can import Django models
from api.models import NewIntakeConfiguration

# Get the absolute path to the current directory (where this script is located).
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Construct the relative path to the questions.json file.
# We are assuming the file is located in a 'data' directory within the 'api' app.
QUESTIONS_FILE_PATH = os.path.join(BASE_DIR, '..', 'data', 'intake_questions.json')

try:
    # Open and load the JSON data from the file
    with open(QUESTIONS_FILE_PATH, 'r', encoding='utf-8') as f:
        config_data = json.load(f)
    
    # Check if a configuration with the default key already exists
    if not NewIntakeConfiguration.objects.filter(key='default_config').exists():
        # Create a new entry in the database with the JSON data
        NewIntakeConfiguration.objects.create(
            key='default_config',
            config_data=config_data
        )
        print("Data successfully migrated to the database.")
    else:
        print("A configuration with the key 'default_config' already exists. Skipping data migration.")

except FileNotFoundError:
    print(f"Error: The file at {QUESTIONS_FILE_PATH} was not found.")
except json.JSONDecodeError:
    print(f"Error: The file at {QUESTIONS_FILE_PATH} is not a valid JSON file.")
except Exception as e:
    print(f"An unexpected error occurred: {e}")