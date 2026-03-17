# RTISaathi — AI-Powered RTI Assistant

RTISaathi helps Indian citizens file RTI (Right to Information) applications under the RTI Act 2005. Describe your problem in plain language and the AI generates a legally formatted RTI application — ready to print and file.

## Tech Stack

| Layer     | Technology                              |
| --------- | --------------------------------------- |
| Frontend  | React 18 + Tailwind CSS 3 (Vite)       |
| Backend   | FastAPI (Python)                        |
| Database  | Firebase Firestore                      |
| Auth      | Firebase Authentication (Email + Google)|
| AI        | Google Gemini API (gemini-1.5-flash)    |
| PDF       | fpdf2                                   |

## Project Structure

```
RTISaathi/
├── backend/
│   ├── data/departments.json        # Department keyword mappings
│   ├── prompts/rti_prompt.txt       # AI system prompt
│   ├── services/
│   │   ├── ai_service.py            # Gemini AI integration
│   │   ├── department_mapper.py     # Complaint → department classifier
│   │   └── pdf_generator.py         # PDF generation (fpdf2)
│   ├── main.py                      # FastAPI app & routes
│   ├── requirements.txt
│   └── .env                         # API keys (fill in)
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   └── ProtectedRoute.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Chat.jsx                 # Core RTI generation page
│   │   ├── RTI.jsx                  # Single RTI detail view
│   │   └── Track.jsx                # RTI tracker dashboard
│   ├── firebase/firebase.js
│   ├── styles/global.css
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── .env                             # Firebase config (fill in)
```

## Setup Instructions

### Prerequisites

- Node.js 18+
- Python 3.10+
- Firebase project with Auth & Firestore enabled
- Google Gemini API key (free tier)

### 1. Clone & Install Frontend

```bash
cd RTISaathi
npm install
```

### 2. Configure Frontend Environment

Edit `.env` in the project root:

```env
VITE_API_URL=http://localhost:8000
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 3. Install Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 4. Configure Backend Environment

Edit `backend/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
```

### 5. Run the App

**Backend** (terminal 1):
```bash
cd backend
uvicorn main:app --reload --port 8000
```

**Frontend** (terminal 2):
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Endpoints

| Method | Endpoint            | Description                        |
| ------ | ------------------- | ---------------------------------- |
| POST   | `/api/generate-rti` | Generate RTI from complaint text   |
| POST   | `/api/download-pdf` | Download RTI as formatted PDF      |

## Firebase Setup

1. Create a project at [Firebase Console](https://console.firebase.google.com)
2. Enable **Authentication** → Email/Password + Google sign-in
3. Create a **Firestore Database** in production mode
4. Add a web app and copy the config values to `.env`

### Firestore Security Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /rtis/{rtiId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null;
    }
  }
}
```

## License

MIT
