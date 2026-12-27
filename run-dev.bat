@echo off
cd /d "D:\SIT Foundation IT Club"
if not exist node_modules (
  echo First time setup - installing packages, please wait...
  call npm install
)
echo Starting the site - open http://localhost:3000 in your browser
call npm run dev
pause
