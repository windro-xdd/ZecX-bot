import { Role, Events } from 'discord.js';
import { BotEvent } from '../handlers/EventHandler';
import { syncGuildStats } from '../utils/guildSync';

const roleDelete: BotEvent = {
    name: Events.GuildRoleDelete,
    async execute(role: Role) {
        await syncGuildStats(role.guild);
    },
};

export default roleDelete;
