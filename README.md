# Job Portal Application 🚀

A full-stack **Job Portal Web Application** built using **Node.js, Express, MongoDB, and Vanilla JavaScript**, supporting **role-based access** for **Job Seekers** and **Employers**.

Employers can post jobs and manage applications, while job seekers can browse jobs, apply, and track their application status.

---

## 🔥 Features

### 👤 Authentication & Authorization
- User registration and login using **JWT authentication**
- Role-based access control:
  - **Seeker**
  - **Employer**

### 👨‍💼 Employer Features
- Post new jobs
- View applications for jobs posted by them
- Accept or reject job applications
- View applications grouped by job title

### 👨‍🎓 Job Seeker Features
- View all available jobs
- Apply to jobs (only once per job)
- View **My Applications** with real-time status updates (Pending / Accepted / Rejected)

### 🛡️ Security
- Password hashing using **bcrypt**
- Protected routes using JWT middleware
- Role-restricted API access

---

## 🛠️ Tech Stack

### Frontend
- HTML
- CSS
- JavaScript (Vanilla)

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT (JSON Web Tokens)

---

## 📁 Project Structure
job-portal/
│
├── backend/
│ ├── models/
│ ├── routes/
│ ├── middleware/
│ ├── controllers/
│ ├── server.js
│ └── package.json
│
├── frontend/
│ ├── index.html
│ ├── employer.html
│ ├── post-job.html
│ ├── my-applications.html
│ ├── login.html
│ ├── register.html
│ ├── script.js
│ └── style.css
│
└── README.md

---

🔗 API Endpoints
Auth
Method	Endpoint	Description
POST	/api/auth/register	Register user
POST	/api/auth/login	Login user
Jobs
Method	Endpoint	Role
GET	/api/jobs	Seeker
POST	/api/jobs/create	Employer
POST	/api/jobs/:jobId/apply	Seeker
Applications
Method	Endpoint	Role
GET	/api/jobs/my-applications	Seeker
GET	/api/jobs/applications	Employer
PUT	/api/jobs/applications/:id/status	Employer
📸 Screens (Optional)
Add screenshots of your UI here for better presentation

🎯 Learning Outcomes
Role-based authentication & authorization

REST API design

MongoDB schema relationships

Frontend ↔ Backend integration

Real-world application flow

🙋‍♀️ Author
Shravanthi K
Final-year BE student | AIML
GitHub: https://github.com/Shravanthi-K

⭐ If you like this project
Give it a star ⭐ — it motivates me to build more!
## ⚙️ How to Run Locally

### 1️⃣ Clone the repository
```bash
git clone https://github.com/Shravanthi-K/job-portal.git
cd job-portal
2️⃣ Backend Setup
cd backend
npm install
Create a .env file inside backend/:

MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key
Run the backend:

npm run dev
Backend runs on:

http://localhost:5000
3️⃣ Frontend Setup
Open any HTML file from the frontend folder using Live Server or directly in browser:

frontend/login.html
