# CircleUp – Community-Based Social Networking Platform

**CircleUp** is a full-stack social networking platform designed to bring people together through shared interests and communities. It provides an interactive space where users can discover communities, participate in discussions, share content, and build meaningful connections.

Built using the **MERN stack**, CircleUp combines modern frontend technologies with a RESTful backend architecture, secure authentication, and cloud-based media storage.

The project is currently in its **Phase 1 release**, establishing the core platform and its essential social networking features. Further development and new capabilities are planned as the project evolves.

## 🌐 Live Application

**[Visit CircleUp](https://circle-up-3b2t-delta.vercel.app/)**

**GitHub Repository:** [Parthrookie/CircleUp](https://github.com/Parthrookie/CircleUp)

---

## ✨ Features

### 1. Authentication & User Management
- User registration and login.
- Google OAuth authentication.
- JWT-based authentication using HTTP-only cookies.
- Protected routes and role-based access control.
- Profile management with customizable bio, interests, avatar, and cover image.

### 2. Community Management
- Create, explore, and manage communities.
- Join and leave existing communities.
- Support for public and private communities.
- Private community membership requests with owner approval and rejection.
- Community details and membership information.

### 3. Posts & Personalized Feed
- Create, edit, and delete posts.
- Multiple post formats: text, images, videos, and polls.
- Upload multiple images within a single post.
- Like, bookmark, and share posts.
- Four feed categories: For You, Following, Trending, and Discover.
- Paginated feed APIs with MongoDB aggregation and engagement-based ranking.
- Link previews and spoiler support.

### 4. Comments & Discussions
- Create, edit, and delete comments.
- Reply to existing comments.
- Like comments.
- Interactive discussions within communities.

### 5. Media Management
- Image and video uploads using Cloudinary.
- Media previews and optimized delivery.
- Video thumbnail support and media metadata.
- Full-page media viewing experience.

### 6. User Experience
- Responsive user interface.
- Smooth animations and interactive components.
- Dynamic community and profile experiences.
- Context-based application state management.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| UI & Icons | Lucide React |
| Animations | Framer Motion |
| State Management | React Context API |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, Google OAuth |
| Media Storage | Cloudinary |
| File Uploads | Multer |
| API Architecture | REST APIs |
| Development Tools | Git, GitHub, VS Code, Thunder Client |

---

## 🏗️ Project Architecture

CircleUp follows a client-server architecture with separate frontend and backend applications.

```text
CircleUp/
│
├── Backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── server.js
│
├── Frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       ├── services/
│       └── types/
│
└── README.md
```

---

## 🚀 Getting Started

Follow these instructions to run CircleUp locally.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- npm
- MongoDB Atlas account or local MongoDB installation
- Cloudinary account
- Google OAuth credentials (for Google authentication)

### 1. Clone the Repository

```bash
git clone https://github.com/Parthrookie/CircleUp.git

cd CircleUp
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd Backend
npm install
```

Create a `.env` file inside the `Backend` directory.

Configure the required environment variables:

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

**Note:** These are representative configuration variables. Use the exact variable names required by your backend implementation.

Start the backend server using the script configured in `Backend/package.json`:

```bash
npm run dev
```

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd Frontend
npm install
```

Create a `.env` file inside the `Frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Configure the API URL according to your backend configuration.

Start the frontend development server:

```bash
npm run dev
```

Open the local URL provided by Vite, typically:

```text
http://localhost:5173
```

---

## ⚙️ Application Configuration

- The frontend communicates with the backend through RESTful APIs.
- Authenticated requests use HTTP-only cookies.
- Backend CORS configuration supports credential-based cross-origin requests.
- MongoDB Atlas provides cloud database hosting.
- Cloudinary handles image and video storage.
- Sensitive credentials are managed through environment variables.

---

## 🚀 Deployment

The first phase of CircleUp is publicly accessible.

| Component | Technology / Service |
|---|---|
| Frontend Hosting | Vercel |
| Database | MongoDB Atlas |
| Media Storage | Cloudinary |
| Backend | Node.js & Express.js |

Production environment variables, API endpoints, CORS origins, and authentication cookie settings are configured for the deployed environment.

---

## 🗺️ Project Roadmap

CircleUp is an actively evolving project. Phase 1 establishes the foundation for a broader community-driven social platform.

Future development will focus on:

- Expanding community interaction and engagement.
- Enhancing content discovery and feed personalization.
- Introducing additional social networking capabilities.
- Improving user experience and platform performance.
- Strengthening application security and scalability.

More features and improvements will be introduced in subsequent development phases.

---

## 👨‍💻 Author

**Parth Rane**

Computer Science & Engineering Student | Full-Stack Developer

- **GitHub:** [Parthrookie](https://github.com/Parthrookie)
- **LinkedIn:** [Parth Rane](https://www.linkedin.com/in/parth-rane23)

---

## 📄 License

This project is currently developed for educational, learning, and portfolio purposes. No open-source license has been specified.