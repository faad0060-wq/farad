# Auth Testing Playbook

## Step 1: MongoDB Verification
```
mongosh
use test_database
db.users.find({role: "admin"}).pretty()
```
Verify: bcrypt hash starts with `$2b$`, unique index on users.email.

## Step 2: API Testing
```
curl -c cookies.txt -X POST http://localhost:8001/api/auth/login -H "Content-Type: application/json" -d '{"email":"admin@sad.sa","password":"Sad@2026"}'
curl -b cookies.txt http://localhost:8001/api/auth/me
```

Login should return the user object and set access_token + refresh_token httpOnly cookies. The /me call should return the same user.

## Step 3: Admin protected endpoints
```
curl -b cookies.txt -X POST http://localhost:8001/api/properties -H "Content-Type: application/json" -d '{"title":"فيلا","city":"الرياض","type":"villa","price":2000000,"image":"https://example.com/img.jpg"}'
```
