# Firebase Setup Guide

This guide will show you how to set up Firebase for your Discord bot.

## Step 1: Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or "Create a project"
3. Enter a project name (e.g., "discord-bot-mee6")
4. (Optional) Disable Google Analytics if you don't need it
5. Click "Create project"

## Step 2: Enable Firestore Database

1. In your Firebase project, click on "Firestore Database" in the left sidebar
2. Click "Create database"
3. Choose "Start in **production mode**" (we'll set up security rules later)
4. Select a Cloud Firestore location (choose one closest to your server location)
5. Click "Enable"

## Step 3: Generate Service Account Key

1. In Firebase Console, click the ⚙️ gear icon next to "Project Overview"
2. Click "Project settings"
3. Go to the "Service accounts" tab
4. Click "Generate new private key"
5. Click "Generate key" - a JSON file will download

**IMPORTANT**: Keep this file secure! It contains credentials to access your Firebase project.

## Step 4: Configure Your Bot

### Option A: Using Service Account JSON File (Recommended)

1. Rename the downloaded file to `serviceAccountKey.json`
2. Move it to your project root directory (`c:\zx\discbot\`)
3. Add to `.gitignore` to prevent committing it:
   ```
   serviceAccountKey.json
   ```
4. In your `.env` file, set:
   ```env
   FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
   ```

### Option B: Using Environment Variables

If you prefer not to keep the JSON file (e.g., for deployment), you can use individual environment variables:

1. Open the `serviceAccountKey.json` file
2. Copy the values to your `.env` file:
   ```env
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour private key here\n-----END PRIVATE KEY-----\n"
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
   ```

**Note**: The private key must include `\n` for line breaks and be wrapped in quotes.

## Step 5: Set Up Firestore Security Rules

Since the bot uses Admin SDK, it bypasses security rules, but for good practice:

1. Go to Firestore Database in Firebase Console
2. Click on the "Rules" tab
3. Use these basic rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Admin SDK bypasses these rules
    // These are for potential web dashboard access
    match /{document=**} {
      allow read, write: if false; // Deny all direct access
    }
  }
}
```

## Step 6: Verify Setup

Run the bot and check logs for:
```
✅ Firebase initialized successfully
✅ Firestore connection test successful
```

## Collections Created by the Bot

The bot will automatically create these Firestore collections:

- `guilds` - Server configurations
- `guildMembers` - Per-server user data (XP, economy, etc.)
- `users` - Global user data
- `warnings` - Moderation warnings
- `customCommands` - Custom commands

## Firebase Console Tips

### View Data:
1. Go to Firestore Database
2. Click on any collection to browse documents
3. Click on a document to view/edit its fields

### Monitor Usage:
1. Go to "Usage and billing"
2. Check Firestore reads/writes/deletes
3. Free tier: 50K reads, 20K writes, 20K deletes per day

### Backup Data:
1. Use `gcloud` CLI tool for automated backups
2. Or manually export collections from Firebase Console

## Troubleshooting

### "Firebase credentials not provided"
- Make sure either `FIREBASE_SERVICE_ACCOUNT_PATH` is set, OR both `FIREBASE_PRIVATE_KEY` and `FIREBASE_CLIENT_EMAIL` are set

### "Permission denied" errors
- Check that the service account has proper permissions
- Ensure Firestore is enabled in your project

### "Invalid private key"
- If using environment variables, ensure the private key is properly escaped
- Make sure line breaks are represented as `\n`

## Cost Considerations

Firebase free tier ("Spark Plan"):
- 50,000 reads/day
- 20,000 writes/day
- 20,000 deletes/day
- 1 GiB stored data

For a small to medium Discord server, this should be more than enough. Monitor usage in the Firebase Console.

## Next Steps

Once Firebase is configured:
1. Create your `.env` file with Firebase credentials
2. Run `npm install` to get dependencies
3. Run `npm run dev` to start the bot
4. Check logs for successful Firebase connection

For production deployment, consider upgrading to the "Blaze Plan" (pay-as-you-go) for better reliability and higher limits.
