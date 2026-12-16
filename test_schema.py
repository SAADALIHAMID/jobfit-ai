from app.schemas.user import UserCreate
from pydantic import ValidationError

# Sahi data
user = UserCreate(name="Saad Ali", email="saad@example.com", password="secret123")
print("Sahi data pass:", user)

# Galat email
try:
    UserCreate(name="Saad Ali", email="galat-email", password="secret123")
    print("Galat email pass ho gaya - ye nahi hona chahiye tha")
except ValidationError:
    print("Galat email roka gaya - sahi hai")

# Chhota password
try:
    UserCreate(name="Saad Ali", email="saad@example.com", password="123")
    print("Chhota password pass ho gaya - ye nahi hona chahiye tha")
except ValidationError:
    print("Chhota password roka gaya - sahi hai")
