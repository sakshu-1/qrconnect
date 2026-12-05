# Phase 1: run it on your computer
Need: Node.js 20 (LTS), Docker Desktop (running), Git, VS Code.

1. Copy the files from the Phase 1 zip into your qrconnect folder (allow overwrite).
2. In the qrconnect folder make your settings file:
   - Windows (Command Prompt):  copy .env.example .env
   - Mac / Linux:               cp .env.example .env
3. Start the database (in the qrconnect folder):   docker compose up -d
4. In a terminal inside the backend folder:
      npm install
      npm run migrate
      npm run start:dev
   You should see: "API running on http://localhost:3000"
5. Open a SECOND terminal in the backend folder and run:   node scripts/smoke.js
   Expect 200/201 for most lines, 401 for the two lines marked "should fail".
6. Also open http://localhost:3000/health in a browser. It should show {"ok":true}.

If something fails, copy the full error text and send it to me.
Common: Docker not running -> start Docker Desktop; port 5432 busy -> stop other Postgres;
"Missing setting" -> step 2 not done.
