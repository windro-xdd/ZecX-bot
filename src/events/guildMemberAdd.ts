import { GuildMember } from 'discord.js';
import { BotEvent } from '../handlers/EventHandler';
import { WelcomeManager } from '../modules/welcome/WelcomeManager';
import { syncGuildStats } from '../utils/guildSync';

const guildMemberAdd: BotEvent = {
    name: 'guildMemberAdd',
    async execute(member: GuildMember) {
        // logger.info(`Member joined: ${member.user.tag} in ${member.guild.name}`); // This line uses logger, so logger import should remain if this line is kept.
        await WelcomeManager.handleMemberAdd(member);

        // Sync stats
        await syncGuildStats(member.guild);
    },
};

export default guildMemberAdd;
