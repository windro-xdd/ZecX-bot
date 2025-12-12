import { GuildMember } from 'discord.js';
import { BotEvent } from '../handlers/EventHandler';
import { WelcomeManager } from '../modules/welcome/WelcomeManager';
import logger from '../utils/logger';
import { syncGuildStats } from '../utils/guildSync';

const guildMemberRemove: BotEvent = {
    name: 'guildMemberRemove',
    async execute(member: GuildMember) {
        logger.info(`Member left: ${member.user.tag} from ${member.guild.name}`);
        await WelcomeManager.handleMemberRemove(member);

        // Sync stats
        await syncGuildStats(member.guild);
    },
};

export default guildMemberRemove;
