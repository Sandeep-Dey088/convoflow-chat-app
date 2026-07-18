# ConvoFlow – Real-Time Chat Application

**ConvoFlow** is a portfolio-grade, full-stack real-time chat application built using the MERN stack (MongoDB, Express, React, Node.js) and styled using Tailwind CSS v4. It features instant message delivery, user search, active typing indicators, unread message alerts, and live online presence tracking, all wrapped inside a beautiful, responsive dark-mode glassmorphism user interface.

---

## Key Features

- **Real-Time Communication:** Fast message dispatch and receipt via Socket.io.
- **Dynamic User Directory & Search:** Instantly look up registered users by name in the sidebar search.
- **Seen Receipts & Read Confirmations:** Checkmarks update in real-time when the receiver reads a message.
- **Typing Status Indicators:** Visual feedback ("typing...") shown dynamically.
- **Online Presence Badging:** Live online/offline tags driven by socket handshake mapping.
- **Activity-Based Sorting:** Sidebar conversation lists dynamically bubble the most active chats to the top.
- **Smart Date Formatting:** Message timestamps are cleanly formatted (e.g. `10:35 AM`, `Yesterday`, or `15 Jul`).
- **Secure Password Hashing & Auth:** Hashed user passwords using bcryptjs with standard JSON Web Token (JWT) session authorization headers.
- **Responsive Layout:** A two-column setup that seamlessly fits desktop, tablet, and mobile screens (with back-navigation).
- **Empty Chat State:** A professional splash placeholder displaying when no active chat room is selected.

---

## Technology Stack

- **Frontend:** React, Vite, Tailwind CSS v4, Lucide-react (icons), Axios (API client), Socket.io-client, React Router.
- **Backend:** Node.js, Express, MongoDB (Mongoose schemas), Socket.io.
- **Database:** MongoDB (using Mongoose schemas with `timestamps: true`).

---

## Database Schema Design

The project uses three separate, connected collections in MongoDB:

### 1. User
- `name`: String (required)
- `email`: String (required, unique, lowcase)
- `password`: String (required, hashed)
- `profilePicture`: String (default avatar URL)
- `onlineStatus`: Boolean (default: `false`)
- `createdAt` & `updatedAt`: Auto-managed via `timestamps: true`

### 2. Conversation
- `participants`: Array of User ObjectId references (limit 2)
- `lastMessage`: Message ObjectId reference (updated dynamically)
- `createdAt` & `updatedAt`: Auto-managed via `timestamps: true`

### 3. Message
- `conversationId`: Conversation ObjectId reference (required)
- `sender`: User ObjectId reference (required)
- `receiver`: User ObjectId reference (required)
- `text`: String (required)
- `seen`: Boolean (default: `false`)
- `createdAt` & `updatedAt`: Auto-managed via `timestamps: true`

---

## RESTful Routing API

All endpoints are prefixed with `/api` and authenticate via `Authorization: Bearer <JWT_TOKEN>`.

### Authentication
- `POST /api/auth/register` - Create account, returns signed JWT and user profiles.
- `POST /api/auth/login` - Validate credentials, returns signed JWT.
- `GET /api/auth/me` - Resolves details for the logged-in user.

### Users
- `GET /api/users` - Return all users. Supports `?search=name` to filter entries by keyword.
- `GET /api/users/:id` - Fetch target user profiles.

### Conversations
- `GET /api/conversations` - Fetch list of user conversations, sorted by active times (`updatedAt` descending).
- `POST /api/conversations` - Retrieve or create a 1-to-1 conversation with a target user.

### Messages
- `GET /api/messages/:conversationId` - Return chronologically sorted history of messages for a chat.
- `POST /api/messages` - Send a message, logging message details and updating the conversation's `lastMessage` reference.

---

## Socket.io Message Exchange Orchestration

WebSockets handle lightweight real-time triggers using these event labels:

- `connection`: Fired when a client socket attaches, mapping the user ID to their socket ID and broadcasting presence status.
- `joinConversation`: Joins a room keyed by the current conversation ID.
- `sendMessage` / `receiveMessage`: Relays text messages to active conversation rooms and user socket connections.
- `typing` / `stopTyping`: Dispatches and clears typing indicator indicators.
- `onlineUsers`: Broadcasts the active list of online user IDs.
- `messageSeen`: Updates message `seen` fields in MongoDB and emits alerts back to the sender.
- `disconnect`: Fired when a client leaves, deleting their connection mapping and broadcasting offline status.

---

## Setup & Running Locally

### Prerequisites
- Node.js installed locally.
- MongoDB server running locally (default: `mongodb://127.0.0.1:27017/convoflow`) or MongoDB Atlas.

### 1. Clone & Install Dependencies

**Install Backend Packages:**
```bash
cd backend
npm install
```

**Install Frontend Packages:**
```bash
cd ../frontend
npm install
```

### 2. Environment Variables Configuration

Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/convoflow
JWT_SECRET=supersecretjwtkeyforconvoflowportfolioapp2026
```

### 3. Running the Servers

**Start MongoDB:** Ensure your MongoDB daemon is active.

**Start the Backend Dev Server:**
```bash
cd backend
npm run dev
```
The server will run on port `5000`.

**Start the Frontend Dev Server:**
```bash
cd ../frontend
npm run dev
```
The client dashboard will run on port `5173`. Open [http://localhost:5173](http://localhost:5173) in your browser.
