# Setup Guide for MEE6 Replica Discord Bot

This guide will help you set up and run the Discord bot on your system.

## Prerequisites

Before starting, ensure you have:

1. **Node.js 18 or higher** - [Download here](https://nodejs.org/)
2. **Firebase Account** - [Create one here](https://firebase.google.com/)
3. **Discord Bot Token** - [Create a bot on Discord Developer Portal](https://discord.com/developers/applications)

## Step 1: Set Up Firebase

Follow the detailed [Firebase Setup Guide](FIREBASE_SETUP.md) to:
- Create a Firebase project
- Enable Firestore database
- Download service account credentials

## Step 2: Create a Discord Bot

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name
3. Go to the "Bot" tab
4. Click "Add Bot"
5. Under "Privileged Gateway Intents", enable:
   - Presence Intent
   - Server Members Intent
   - Message Content Intent
6. Click "Reset Token" and copy your bot token (save it securely!)

## Step 3: Invite Bot to Your Server

1. Go to the "OAuth2" > "URL Generator" tab
2. Select scopes:
   - `bot`
   - `applications.commands`
3. Select permissions:
   - Administrator (or select specific permissions you want)
4. Copy the generated URL and open it in your browser
5. Select your server and authorize

## Step 3: Install MongoDB

### Windows:
1. Download MongoDB Community Server from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Install with default settings
3. MongoDB will run as a Windows service automatically

### Mac:
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb/brew/mongodb-community
```

### Linux:
```bash
# Ubuntu/Debian
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

## Step 4: Clone and Setup Bot

1. Navigate to the bot directory:
```bash
cd c:\zx\discbot
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
# Copy the example file
copy .env.example .env

# Or on Mac/Linux:
cp .env.example .env
```

4. Edit `.env` file with your values:
```env
# Required
DISCORD_TOKEN=your_bot_token_here
DISCORD_CLIENT_ID=your_application_id
MONGODB_URI=mongodb://localhost:27017/mee6-replica

# Optional (add later if needed)
YOUTUBE_API_KEY=your_youtube_api_key
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
```

## Step 5: Run the Bot

### Development Mode (recommended for testing):
```bash
npm run dev
```

This will start the bot with auto-reload on file changes.

### Production Mode:
```bash
# Build TypeScript to JavaScript
npm run build

# Start the bot
npm start
```

## Step 6: Test the Bot

Once the bot is running, go to your Discord server and try:

```
!help              # View all commands
!ping              # Check bot latency
!serverinfo        # View server information
!rank              # View your rank
```

## Configuration

### Moderation Setup

To enable auto-moderation and set up logging:

1. Create a moderation log channel in your server
2. Use the database or dashboard to configure:
   - Log channel ID
   - Auto-mod settings (spam, profanity, links, etc.)
   - Max warnings before ban

### Leveling Setup

To configure the leveling system:

1. Set XP rates and cooldowns in guild settings
2. Add role rewards for specific levels
3. Choose announcement channel or DM for level-ups

### Using MongoDB Compass (GUI)

1. Download [MongoDB Compass](https://www.mongodb.com/try/download/compass)
2. Connect to `mongodb://localhost:27017`
3. Open the `mee6-replica` database
4. Edit guild configurations in the `guilds` collection

## Troubleshooting

### Bot not responding:
- Check that the bot is online in your server
- Verify the DISCORD_TOKEN is correct
- Check console for error messages
- Ensure all intents are enabled

### Database connection errors:
- Verify MongoDB is running: `mongod --version`
- Check the MONGODB_URI in `.env`
- Ensure no firewall is blocking port 27017

### Commands not loading:
- Check file structure matches the expected format
- Ensure all modules have a `commands` folder
- Check console logs during startup

### Permission errors:
- Ensure bot role is high enough in role hierarchy
- Check bot has required permissions in channel settings
- Verify bot permissions when inviting

## Next Steps

1. **Configure modules** via database or dashboard
2. **Set up role rewards** for leveling
3. **Add custom commands** for your server
4. **Configure welcome messages**
5. **Set up music** (requires API keys)
6. **Enable economy system**

## Getting Help

If you encounter issues:
1. Check the README.md for documentation
2. Review console error logs
3. Ensure all dependencies are installed
4. Verify environment variables are set correctly

## Keeping Bot Running 24/7

### Using PM2 (recommended):
```bash
npm install -g pm2
pm2 start dist/index.js --name "discord-bot"
pm2 save
pm2 startup
```

### Using systemd (Linux):
Create a service file at `/etc/systemd/system/discord-bot.service`

### Using nssm (Windows):
Download NSSM ( Non-Sucking Service Manager) and create a Windows service

For production deployment, consider using a VPS or cloud hosting service.
