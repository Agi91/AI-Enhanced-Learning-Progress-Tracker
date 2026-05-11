- 🤖 **AI Summarization** – Generate summaries using AI  
- 📝 **Quiz Generation** – Automatic MCQ generation from content  
- 📊 **Analytics Dashboard** – Track learning progress visually  
- 🏆 **Gamification** – Earn badges and track milestones  
- 🛠️ **Admin Panel** – Manage users and content  

---

## 🛠️ Tech Stack

| Layer | Technologies |
|------|-------------|
| Frontend | React, Tailwind CSS, Vite |
| Backend | Flask, REST APIs |
| AI | Gemini API |
| Database | SQLite |

---

## 📂 Project Structure


AI-Enhanced-Learning-Progress-Tracker/
├── backend/
│ ├── models/
│ ├── routes/
│ ├── services/
│ ├── utils/
│ ├── config.py
│ ├── requirements.txt
│ └── app.py
├── frontend/
│ ├── src/
│ ├── package.json
│ └── vite.config.js
└── README.md


---

## ⚙️ Installation Guide

### 🔹 Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt

Create .env file:

SECRET_KEY=your_secret_key
DATABASE_URL=sqlite:///database.db
JWT_SECRET_KEY=your_jwt_key
GOOGLE_API_KEY=your_api_key

Run backend:

python app.py
🔹 Frontend Setup
cd frontend
npm install
npm run dev
🖥️ Usage
Register/Login
Upload PDF / YouTube link
Generate AI summary
Attempt quiz
Track progress in dashboard
🔌 API Endpoints
Method	Endpoint	Description
POST	/auth/register	Register user
POST	/auth/login	Login user
POST	/quiz/generate	Generate quiz
GET	/dashboard/stats	Get progress
POST	/ai/summarize	Generate summary
📸 Screenshots

(Add screenshots here)

🎯 Why This Project?
Solves real-world learning problem
Combines AI + Full Stack Development
Automates learning process
Scalable architecture
⚡ Challenges Faced
Handling multiple content types (PDF, YouTube, Web)
Integrating AI APIs
Managing authentication securely
Designing scalable backend
📚 Key Learnings
Full-stack development
API integration
AI-based systems
Clean architecture
🔮 Future Improvements
Mobile app version
AI chatbot tutor
Real-time collaboration
Advanced analytics
🤝 Contribution
Fork the repository
Create branch (git checkout -b feature/new-feature)
Commit changes
Push to branch
Open Pull Request
👤 Author


Umashankar Sahu
sanket singh 

GitHub: https://github.com/Agi91
