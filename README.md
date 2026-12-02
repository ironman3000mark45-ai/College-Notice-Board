# College Digital Notice Board (MERN)

Roles: **Student** (view notices, notifications) and **Admin** (manage notices, view students).

## Setup
1. Install Node.js 18+ and MongoDB (local) or use a MongoDB Atlas connection string.
2. Backend:
   ```
   cd server
   npm install
   cp .env.example .env      # edit MONGO_URI / JWT_SECRET if needed (Atlas: paste your connection string)
   npm run seed              # creates admin, a demo student and sample notices
   npm run dev               # http://localhost:5000
   ```
3. Frontend (new terminal):
   ```
   cd client
   npm install
   npm run dev               # http://localhost:5173
   ```
## Accounts
- Demo Admin: `admin@college.edu` / `admin123` (created only by the seed script)
- Demo student: `student@college.edu` / `student123` 
- More students: use the **Register** page.


