# CircleUp

**CircleUp** is a full-stack social community platform that helps people connect through shared interests. Users can discover and join communities, create posts, participate in discussions, interact with other members, and build meaningful connections.

The project is built with the **MERN stack** and integrates authentication, media storage, and real-time features.

## Features

### Authentication & User Profiles
- User registration and login
- Google authentication
- JWT-based authentication using HTTP-only cookies
- Protected routes and role-based access control
- Profile management, including bio, interests, avatar, and cover image

### Communities
- Create and discover communities
- Join and leave communities
- Support for public and private communities
- Private-community join requests and owner moderation
- View community details and member activity

### Posts & Feed
- Create, edit, and delete posts
- Support for text posts, polls, image posts, and video posts
- Upload multiple images in a single post
- Like, save, and share posts
- Feed categories: For You, Following, Trending, and Discover
- Paginated feed APIs with MongoDB aggregation and engagement-based ranking
- Link previews and spoiler support

### Comments & Discussions
- Add, edit, and delete comments
- Reply to comments
- Like comments
- Interact with discussions within communities

### Media Handling
- Image and video uploads through Cloudinary
- Image and video previews
- Media metadata and video thumbnails
- Full-page media viewing experience

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| UI & Animation | Lucide React, Framer Motion |
| State Management | React Context API |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, Google OAuth |
| Media Storage | Cloudinary |
| File Uploads | Multer |
| Real-time Communication | Socket.IO |
| API Communication | REST APIs |

## Project Structure

The repository is organized into frontend and backend applications:

```text
CircleUp/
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

*The folder names above describe the main application areas; your actual repository may contain additional folders or use slightly different names.*

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB database (local MongoDB or MongoDB Atlas)
- Cloudinary account for media uploads
- Google OAuth credentials if Google sign-in is enabled

### 1. Clone the Repository

```bash
git clone https://github.com/Parthrookie/CircleUp.git
cd CircleUp
```

### 2. Set Up the Backend

```bash
cd Backend
npm install
```

Create a `.env` file in the `Backend` directory and add the environment variables required by your backend configuration.

Typical configuration values may include:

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

Use the exact variable names expected by your backend source code. Do not commit your `.env` file or expose secret credentials.

Start the backend:

```bash
npm run dev
```

If your project does not define a `dev` script, use the start command configured in `Backend/package.json` (the server can also be started with `node server.js`).

### 3. Set Up the Frontend

Open a new terminal:

```bash
cd Frontend
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Set the URL to match the API base URL configured by your backend.

Start the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite in your terminal, usually:

```text
http://localhost:5173
```

## API & Configuration Notes

- The frontend communicates with the backend through REST APIs.
- Authenticated requests use credentials so the browser can send the HTTP-only authentication cookie.
- Configure CORS on the backend to allow the frontend origin and credentials.
- Configure MongoDB and Cloudinary credentials before testing database or media features.
- Keep API keys, OAuth secrets, and JWT secrets in environment variables.

## Future Improvements

Potential areas for continued development include:

- Notifications and activity updates
- Further feed personalization
- Improved search and discovery
- Additional testing and performance optimization
- Deployment and production monitoring

## Author

**Parth Rane**

- GitHub: [Parthrookie](https://github.com/Parthrookie)
- LinkedIn: [Parth Rane](https://www.linkedin.com/in/parth-rane-b984263a8/)

## License

This project is currently available for learning and portfolio purposes.
