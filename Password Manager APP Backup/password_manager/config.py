import os
from dotenv import load_dotenv

load_dotenv()  # Load environment variables

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY')
    DATABASE = "database.db"
    FERNET_KEY = os.getenv('FERNET_KEY').encode()