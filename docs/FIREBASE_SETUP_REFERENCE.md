# Cloud Firestore Setup Reference

SkillSphere AI uses Cloud Firestore with the Firebase Admin SDK on the Express server. The React frontend does not receive Firebase credentials or connect to Firestore directly.

## Configure Firebase

1. In [Firebase Console](https://console.firebase.google.com/), open your Firebase project.
2. Open **Build → Firestore Database** and create the database if it is not already active.
3. Open **Project settings → Service accounts**.
4. Select **Generate new private key** and download the JSON credential.
5. Move the file to exactly this location in the project:

```text
server/config/serviceAccountKey.json
```

The file is excluded from Git. Do not rename it, commit it, paste it in chat, or place it inside the React `src/` folder. A Firebase Web API key is not used by this Express server.

## Run the application

```bash
npm install
npm run dev
```

When the server starts, `server/config/db.ts` initializes the Admin SDK from the local credential and exports:

```ts
export const db = admin.firestore();
```

## Current Firestore data

User data is stored in the `users` collection:

```text
users/
└── {userId}
    ├── name
    ├── email
    ├── passwordHash
    ├── role
    ├── department
    ├── competencies
    └── careerGoals
```

Registration creates a document, login queries by email, profile retrieval reads by document ID, and profile updates use Firestore's `update()` operation.

## Suggested Firestore rules

The Admin SDK runs on the server and bypasses Firestore security rules. Unless the frontend is later given a secure direct Firestore integration, deny all direct browser access:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## Copy-ready prompts

Never include your private key, service-account JSON, access token, or password in a support request.

### Setup prompt

```text
I have a React, Express, and TypeScript project using firebase-admin with Cloud Firestore. My server reads a local server/config/serviceAccountKey.json file that is ignored by Git. Help me verify that Firestore is enabled and diagnose startup errors without asking for or exposing any secrets.
```

### Error troubleshooting prompt

```text
My Express backend uses firebase-admin and Cloud Firestore. I receive this error: [PASTE ONLY THE ERROR MESSAGE]. The service-account key is local and ignored by Git. Help me identify the likely cause and give safe fixes.
```

### Deployment prompt

```text
I need to deploy an Express application that uses firebase-admin and Cloud Firestore. Explain how to store the service-account credential as a deployment secret, keep it out of the frontend and Git history, and verify the production connection.
```
