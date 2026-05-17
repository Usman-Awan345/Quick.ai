# QuickAI

QuickAI is a full-stack AI SaaS application for creating articles, blog titles, images, background removal, object removal, resume reviews, and a public community gallery.

## Features

- AI article writer
- Blog title generator
- AI image generation
- Background removal from images
- Object removal from images
- Resume review from PDF uploads
- User dashboard with recent creations
- Community page for published AI images
- Clerk authentication and premium plan protection

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, React Router, Clerk
- Backend: Node.js, Express, Clerk, Neon PostgreSQL, Cloudinary
- AI/Media APIs: Gemini, Clipdrop, Cloudinary transformations

## Screenshots

### Dashboard

![Dashboard](client/src/assets/screenshots/Dashboard.png)

### Features

![Features](client/src/assets/screenshots/Features.png)

### Community

![Community](client/src/assets/screenshots/community-1.png)

### Generate Image

![Generate Image](client/src/assets/screenshots/genrate-image.png)

### Background Remove

![Background Remove](client/src/assets/screenshots/backgrong_Remove.png)

## Project Structure

```text
QuickAI/
+-- client/          # React + Vite frontend
+-- server/          # Express backend API
+-- README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd QuickAI
```

### 2. Install dependencies

```bash
cd client
npm install

cd ../server
npm install
```

### 3. Add environment variables

Create a `.env` file inside `client`:

```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_BASE_URL=http://localhost:3000
```

Create a `.env` file inside `server`:

```env
PORT=3000
DATABASE_URL=your_neon_database_url
CLERK_SECRET_KEY=your_clerk_secret_key
GEMINI_API_KEY=your_gemini_api_key
CLIPDROP_API_KEY=your_clipdrop_api_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### 4. Run the app

Start the backend:

```bash
cd server
npm run server
```

Start the frontend in a new terminal:

```bash
cd client
npm run dev
```

The frontend will run on the Vite local URL, usually `http://localhost:5173`.

## Available Scripts

Frontend:

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

Backend:

```bash
npm run server
npm start
```

## API Routes

- `POST /api/ai/generate-article`
- `POST /api/ai/generate-blog-title`
- `POST /api/ai/generate-image`
- `POST /api/ai/remove-image-background`
- `POST /api/ai/remove-image-object`
- `POST /api/ai/resume-review`
- `GET /api/user/get-user-creations`
- `GET /api/user/get-published-creations`
- `POST /api/user/toggle-like-creation`

## Author

QuickAI project built with React, Express, and AI APIs.
