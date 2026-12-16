# Pebble — Smart Trip Splits, Group Chat & P2P Wallet

An AI-powered MERN stack platform built for group trips and everyday expense splitting—combining real-time group messaging, Gemini AI natural-language expense detection, instant P2P wallet transfers, and Cloudinary-backed trip memory galleries.

## Key Features
- **AI Expense Detection in Chat:** Mention expenses naturally in group chats (e.g., *"Paid ₹1,200 for cab, split between all"*)—Google Gemini (`gemini-3.5-flash-lite`) automatically parses amounts, titles, and participating `@handles` into one-click split cards.
- **Dynamic Trip Groups:** Create trip groups and add friends via unique `@handles` with real-time member filtering.
- **P2P Wallet & Transaction Ledger:** Instant zero-fee wallet & UPI transfers with Sent/Received ledger views, wallet top-ups, and high-value transfer confirmation prompts.
- **Trip Memory Gallery:** Upload and organize trip photos via Cloudinary with auto-curated trip recaps.
- **JWT Authentication:** Full signup, login, and session persistence across accounts.

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS v4, Axios, Lucide React
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt
- **AI & Media:** Google Gen AI SDK (`gemini-3.5-flash-lite`), Cloudinary, Multer

## Local Setup

1. Clone the repository:
   git clone https://github.com/devangdixit526-tech/pebble-app.git
   cd pebble-app

2. Setup Backend (server/):
   cd server
   npm install

   Create a .env file inside server/ with:
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   GEMINI_API_KEY=your_gemini_api_key
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_key
   CLOUDINARY_API_SECRET=your_cloudinary_secret

   Start the server:
   npm run dev

3. Setup Frontend (client/):
   cd ../client
   npm install
   npm run dev