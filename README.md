Mini E-Store is a MERN-style app with:

Client: React (React Router) — user pages, admin panel, gallery, product pages.
Server: Node.js + Express + MongoDB — REST APIs for auth, products, cart, admin.

Repo Structure

├─ /client                # React app
│   ├─ package.json
│   └─ src/
├─ /server                # Node/Express app
│   ├─ package.json
│   └─ src/


create .env file for backend 
/server/.env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/miniestore
JWT_SECRET=supersecretkey
JWT_EXPIRES_IN=7d

Create .env for frontend
/client/.env

VITE_API_URL=http://localhost:5000


Run the Backend (Server)
cd server
npm install
npm start

Run the Frontend (Client)
cd client
npm install
npm run dev



The frontend will run at:
(http://localhost:5173/)

Open http://localhost:5173
 in your browser for the frontend

API runs at http://localhost:5000/api


