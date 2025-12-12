# MEE6 Replica Discord Bot

A comprehensive Discord bot that replicates MEE6's features including all premium functionality.

## Features

✅ **Core Infrastructure**
- Discord.js v14 with TypeScript
- Firebase Firestore database
- Command and event handlers
- Logging system

✅ **Moderation System**
- Auto-moderation (spam, profanity, links, invites, caps, mass mentions)
- Ban, kick, mute, warn, purge commands
- Moderation logging
- Auto-ban on warning threshold

✅ **Leveling & XP System**
- Automatic XP gain from messages
- Level-up announcements
- Role rewards
- Leaderboard and rank commands
- Customizable XP rates

🚧 **In Progress**
- Music system
- Economy system
- Custom commands
- Welcome/goodbye messages
- Reaction roles
- Social alerts
- Giveaways
- More features...

## Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Create `.env` file:**
Copy `.env.example` to `.env` and fill in your values:
```
DISCORD_TOKEN=your_bot_token_here
MONGODB_URI=mongodb://localhost:27017/mee6-replica
```

3. **Start MongoDB:**
Make sure MongoDB is running on your system.

4. **Run the bot:**

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm run build
npm start
```

## Commands

### Moderation
- `!ban <@user> [reason]` - Ban a user
- `!kick <@user> [reason]` - Kick a user
- `!mute <@user> <duration> [reason]` - Mute a user
- `!warn <@user> <reason>` - Warn a user
- `!purge <amount> [user]` - Delete messages

### Leveling
- `!rank [@user]` - View rank and XP
- `!leaderboard [page]` - View server leaderboard

## Configuration

Bot configurations are stored per-server in the database. Use the web dashboard (coming soon) or database to configure:

- Moderation settings
- Auto-mod filters
- XP rates and rewards
- Level-up messages
- And more...

## Project Structure

```
discbot/
├── src/
│   ├── index.ts              # Main entry point
│   ├── config/               # Configuration
│   ├── handlers/             # Command & event handlers
│   ├── models/               # Database models
│   ├── modules/              # Feature modules
│   │   ├── moderation/
│   │   └── leveling/
│   ├── events/               # Discord events
│   └── utils/                # Utilities
├── package.json
└── tsconfig.json
```

## License

MIT
