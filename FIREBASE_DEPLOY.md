# Firebase Hosting Setup for Willowcraft

This project uses Firebase Hosting to serve the frontend React app.

## Deployment Steps

1. Install Firebase CLI globally if not already installed:
   ```sh
   npm install -g firebase-tools
   ```
2. Log in to Firebase:
   ```sh
   firebase login
   ```
3. Initialize Firebase in this directory (if not already):
   ```sh
   firebase init hosting
   ```
   - Use `frontend/build` as the public directory.
   - Configure as a single-page app (rewrite all URLs to /index.html).
   - Do NOT overwrite `firebase.json` if prompted.
4. Build the React frontend:
   ```sh
   cd frontend
   npm install
   npm run build
   cd ..
   ```
5. Deploy to Firebase Hosting:
   ```sh
   firebase deploy
   ```

## Notes
- The backend (Node.js/Express) is not hosted on Firebase Functions in this setup. For full-stack deployment, consider using Firebase Functions or another backend host.
- Update `firebase.json` if you change the frontend build output directory.
