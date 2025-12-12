import { BotEvent } from '../handlers/EventHandler';
import logger from '../utils/logger';
import { syncGuildStats } from '../utils/guildSync';

const ready: BotEvent = {
    name: 'ready',
    once: true,
    async execute(client) {
        logger.info(`✅ Logged in as ${client.user?.tag}`);
        logger.info(`📊 Serving ${client.guilds.cache.size} guilds`);
        logger.info(`👥 Monitoring ${client.users.cache.size} users`);

        // Set bot status
        client.user?.setActivity({
            name: `${client.guilds.cache.size} servers | !help`,
            type: 3, // Watching
        });

        // Initial Stats Sync
        logger.info('🔄 Syncing guild stats...');
        for (const [id, guild] of client.guilds.cache) {
            await syncGuildStats(guild);
        }
        logger.info('✅ Initial stats sync complete.');

        // Periodic Sync (Every 10 minutes)
        setInterval(async () => {
            for (const [id, guild] of client.guilds.cache) {
                await syncGuildStats(guild);
            }
        }, 10 * 60 * 1000);

        logger.info('🤖 Bot is ready!');
    },
};

export default ready;
