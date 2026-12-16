from app.services.security import hash_password, verify_password

h = hash_password("saad123")
print("Hash:", h)
print("Sahi password:", verify_password("saad123", h))
print("Galat password:", verify_password("galat123", h))
print("Doosra hash:", hash_password("saad123"))