import { Guild } from 'discord.js';
import GuildModel from '../models/Guild';
import logger from './logger';

export async function syncGuildStats(guild: Guild): Promise<void> {
    try {
        const stats = {
            memberCount: guild.memberCount,
            activeVoice: guild.members.cache.filter(m => !!m.voice.channelId).size,
            channelCount: guild.channels.cache.size,
            roleCount: guild.roles.cache.size,
            messageCount: 0 // Placeholder
        };

        await GuildModel.update(guild.id, { stats });
        // logger.info(`Synced stats for guild: ${guild.name}`);
    } catch (err) {
        logger.error(`Failed to sync stats for ${guild.name}:`, err);
    }
}
