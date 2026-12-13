# Local Tourist Day Visit Planner — How to Run

## 1. Database
Start MySQL and create the database:
```sql
CREATE DATABASE traveldb;
```
Update your password in `v1/src/main/resources/application.properties`:
```properties
spring.datasource.password=yourpassword
```

## 2. Backend
```bash
cd v1
./mvnw spring-boot:run
```
Runs on: http://localhost:8080

## 3. Frontend
```bash
cd next-web-ui
npm install
npm run dev
```
Runs on: http://localhost:3000

## Admin Access
Register an account, then run:
```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your@email.com';
```
