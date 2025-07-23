from config import Config
from cryptography.fernet import Fernet

fernet = Fernet(Config.FERNET_KEY)  # Access FERNET_KEY through Config class

def encrypt_password(password: str) -> str:
    """Encrypt a password using Fernet symmetric encryption"""
    return fernet.encrypt(password.encode()).decode()

def decrypt_password(encrypted_password: str) -> str:
    """Decrypt a password using Fernet symmetric encryption"""
    return fernet.decrypt(encrypted_password.encode()).decode()