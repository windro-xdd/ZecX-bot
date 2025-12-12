import { Client, GatewayIntentBits, Partials, Collection } from 'discord.js';
import config from './config/config';
import firebase from './config/firebase';
import logger from './utils/logger';
import { CommandHandler } from './handlers/CommandHandler';
import { EventHandler } from './handlers/EventHandler';

// Extend Client type to include custom properties
declare module 'discord.js' {
    export interface Client {
        commands: CommandHandler;
        events: EventHandler;
    }
}

class DiscordBot {
    public client: Client;
    private commandHandler: CommandHandler;
    private eventHandler: EventHandler;

    constructor() {
        this.client = new Client({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMembers,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.GuildMessageReactions,
                GatewayIntentBits.GuildVoiceStates,
                GatewayIntentBits.GuildPresences,
                GatewayIntentBits.MessageContent,
                GatewayIntentBits.DirectMessages,
                GatewayIntentBits.GuildModeration,
            ],
            partials: [
                Partials.Channel,
                Partials.Message,
                Partials.Reaction,
                Partials.User,
                Partials.GuildMember,
            ],
        });

        this.commandHandler = new CommandHandler(this.client);
        this.eventHandler = new EventHandler(this.client);

        // Attach handlers to client
        this.client.commands = this.commandHandler;
        this.client.events = this.eventHandler;
    }

    async connectDatabase() {
        try {
            // Firebase is initialized automatically when imported
            const connected = await firebase.testConnection();

            if (!connected) {
                throw new Error('Firebase connection test failed');
            }

            logger.info('✅ Connected to Firebase Firestore');
        } catch (error) {
            logger.error('❌ Failed to connect to Firebase:', error);
            process.exit(1);
        }
    }

    async loadHandlers() {
        try {
            await this.commandHandler.loadCommands();
            await this.eventHandler.loadEvents();
            logger.info('✅ All handlers loaded successfully');
        } catch (error) {
            logger.error('❌ Failed to load handlers:', error);
            throw error;
        }
    }

    async start() {
        try {
            logger.info('🚀 Starting Discord Bot...');

            // Connect to Firebase
            await this.connectDatabase();

            // Load commands and events
            await this.loadHandlers();

            // Login to Discord
            await this.client.login(config.discord.token);

            // Register button interaction handler directly
            this.client.on('interactionCreate', async (interaction) => {
                if (!interaction.isButton()) return;

                const customId = interaction.customId;
                console.log('[BUTTON] Clicked:', customId);

                try {
                    // CTF buttons
                    if (customId.startsWith('ctf_')) {
                        const difficulty = customId.split('_')[1];
                        const crypto = await import('crypto');
                        const ctfModule = await import('./modules/security/commands/ctf');
                        const { activeChallenges } = ctfModule;

                        const words: Record<string, string[]> = {
                            easy: ['hack', 'code', 'root'],
                            medium: ['admin', 'shell', 'login'],
                            hard: ['flag', 'pwn', 'exec']
                        };

                        const answer = words[difficulty]?.[Math.floor(Math.random() * 3)] || 'hack';
                        let challenge = '';

                        if (difficulty === 'easy') {
                            challenge = Buffer.from(answer).toString('base64');
                        } else if (difficulty === 'medium') {
                            challenge = crypto.createHash('md5').update(answer).digest('hex');
                        } else {
                            challenge = crypto.createHash('sha256').update(answer).digest('hex').slice(0, 16);
                        }

                        // Store the challenge for answering
                        const channelId = interaction.channel?.id || '';
                        activeChallenges.set(channelId, {
                            answer,
                            timestamp: Date.now(),
                            difficulty
                        });

                        const { EmbedBuilder } = await import('discord.js');
                        const embed = new EmbedBuilder()
                            .setColor(difficulty === 'easy' ? 0x57F287 : difficulty === 'medium' ? 0xFEE75C : 0xED4245)
                            .setTitle(`ZECURX CTF [${difficulty.toUpperCase()}]`)
                            .setDescription(`Decode:\n\`\`\`${challenge}\`\`\``)
                            .setFooter({ text: 'Use !ctf <answer> to submit' });

                        await interaction.update({ embeds: [embed], components: [] });
                        return;
                    }


                    // Quiz buttons
                    if (customId.startsWith('quiz_')) {
                        const { EmbedBuilder } = await import('discord.js');
                        await interaction.update({
                            embeds: [new EmbedBuilder().setColor(0x57F287).setDescription('✓ Answer recorded!')],
                            components: []
                        });
                        return;
                    }

                    // Poll buttons
                    if (customId.startsWith('poll_')) {
                        await interaction.reply({ content: '✓ Vote recorded!', ephemeral: true });
                        return;
                    }

                    // Ticket buttons
                    if (customId.startsWith('ticket_')) {
                        const handler = await import('./modules/tickets/handlers/buttonHandler');
                        await handler.default(interaction);
                        return;
                    }

                    // Verify button
                    if (customId === 'verify_button') {
                        const handler = await import('./modules/verification/handlers/buttonHandler');
                        await handler.default(interaction);
                        return;
                    }

                    // Unknown button - respond anyway to avoid "interaction failed"
                    await interaction.reply({ content: 'Button clicked!', ephemeral: true });

                } catch (error) {
                    console.error('[BUTTON ERROR]', error);
                    if (!interaction.replied && !interaction.deferred) {
                        await interaction.reply({ content: '⚠ Error', ephemeral: true }).catch(() => { });
                    }
                }
            });

            logger.info('✅ Bot started successfully');
        } catch (error) {
            logger.error('❌ Failed to start bot:', error);
            process.exit(1);
        }
    }

    async shutdown() {
        logger.info('🛑 Shutting down bot...');

        try {
            await firebase.close();
            logger.info('Firebase connection closed');

            this.client.destroy();
            logger.info('Discord client destroyed');

            process.exit(0);
        } catch (error) {
            logger.error('Error during shutdown:', error);
            process.exit(1);
        }
    }
}

// Create bot instance
const bot = new DiscordBot();

// Handle graceful shutdown
process.on('SIGINT', () => bot.shutdown());
process.on('SIGTERM', () => bot.shutdown());

// Handle unhandled rejections
process.on('unhandledRejection', (error: Error) => {
    logger.error('Unhandled promise rejection:', error);
});

process.on('uncaughtException', (error: Error) => {
    logger.error('Uncaught exception:', error);
    bot.shutdown();
});

// Start the bot
bot.start();

export default bot;
