# 🌍 TravelCircle AI – Never Travel Alone

An AI-powered social travel companion platform that connects travelers, helps them discover travel partners, plan trips, and explore the world together.
---

## 🚀 About the Project

**TravelCircle AI – Never Travel Alone** is a full-stack MERN application designed to make solo traveling more social, convenient, and enjoyable.

It helps travelers connect with like-minded people, create or join group trips, communicate with travel partners, manage shared expenses, and generate personalized travel itineraries using Google Gemini AI.

The platform also includes traveler profile verification and an admin dashboard to help build a more trustworthy travel community.

Whether someone wants to explore mountains, beaches, spiritual destinations, or new cities, TravelCircle AI helps them find the right travel companions.

## ✨ Key Features

### 👤 Authentication & User Profiles
- User registration and login.
- JWT-based authentication.
- Protected routes.
- Personalized traveler profiles.
- Profile photo upload using Cloudinary.
- Edit personal information, interests, languages, and travel preferences.

### 🌍 Explore & Create Trips
- Explore available group trips.
- Create and manage travel plans.
- View detailed trip information.
- Filter and discover travel opportunities.
- Choose group preferences:
  - Girls Only
  - Boys Only
  - Mixed Groups

### 🤝 Join Requests & Group Management
- Send requests to join trips.
- Manage incoming join requests.
- Accept or reject traveler requests.
- Manage your created and joined trips.

### 🤖 AI Travel Planner
- Generate personalized travel itineraries using Google Gemini AI.
- Get destination-based travel suggestions.
- Save AI-generated travel plans.
- Access previously saved itineraries.

### 💬 Real-Time Group Chat
- Communicate with trip members.
- Real-time messaging using Socket.IO.
- Trip-based group conversations.

### 💰 Split Expenses
- Manage shared trip expenses.
- Track travel-related costs.
- Make group expense management easier.

### 🛡️ Traveler Verification System
- Travelers can request account verification.
- Verification requests are reviewed by admins.
- Admins can approve or reject requests.
- Verified travelers receive a verification status on their profiles.

### 👑 Admin Dashboard
- Dedicated admin dashboard.
- View pending traveler verification requests.
- Review traveler profiles.
- Approve or reject verification requests.
- Protected admin access using role-based authorization.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT |
| AI Integration | Google Gemini API |
| Real-Time Communication | Socket.IO |
| Image Storage | Cloudinary |
| API Communication | Axios |
| Routing | React Router |
| Deployment | Vercel, Render |
| Version Control | Git & GitHub |

---

## 🏗️ Project Architecture

```text
TravelCircle-AI/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation & Setup

Follow these steps to run TravelCircle AI locally.

### 1. Clone the Repository

```bash
git clone https://github.com/saumyapandey10155/TravelCircle-AI.git
```

### 2. Navigate to the Project

```bash
cd TravelCircle-AI
```

### 3. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory.

Add your own credentials:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

GEMINI_API_KEY=your_gemini_api_key

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

CLIENT_URL=http://localhost:5173
```

Use the exact environment variable names expected by your backend configuration.

Start the backend:

```bash
npm run dev
```

### 4. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Configure the frontend API base URL to point to your local backend:

```text
http://localhost:5001/api
```

Start the frontend:

```bash
npm run dev
```

### 5. Open the Application

```text
http://localhost:5173
```

**Note:** Keep your API keys, database credentials, and other secrets private. Never commit `.env` files to GitHub.

---

## 🌐 Live Deployment

| Service | Deployment |
|---|---|
| Frontend | [TravelCircle AI – Vercel](https://travel-circle-ai.vercel.app/) |
| Backend | [TravelCircle AI – Render](https://travel-circle-ai-backend.onrender.com/) |
| Source Code | [GitHub Repository](https://github.com/saumyapandey10155/TravelCircle-AI) |

---

## 🔐 Security

- JWT-based authentication.
- Protected backend routes.
- Role-based admin authorization.
- Password hashing.
- Environment-based secret management.
- Restricted access to administrative operations.

---

## 🎯 Project Goals

TravelCircle AI aims to:

- Make solo traveling more connected and social.
- Help travelers discover compatible travel companions.
- Simplify group trip planning and management.
- Use AI to make itinerary planning easier.
- Build a more trustworthy travel community.

---

## 🔮 Future Enhancements

- Google Maps integration and interactive trip maps.
- Advanced traveler matching and recommendations.
- In-app notifications.
- More detailed traveler verification workflows.
- Enhanced trip discovery and filtering.
- Mobile application.

---

## 👩‍💻 Developed By

**Saumya Pandey**

B.Tech Student | Full-Stack MERN Developer

- GitHub: [@saumyapandey10155](https://github.com/saumyapandey10155)
- Project: [TravelCircle AI](https://travel-circle-ai.vercel.app/)

---

## ⭐ Support

If you like this project, consider giving the repository a ⭐ on GitHub!

**TravelCircle AI – Never Travel Alone. Explore Together. 🌍💙**
