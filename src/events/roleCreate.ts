import { Role, Events } from 'discord.js';
import { BotEvent } from '../handlers/EventHandler';
import { syncGuildStats } from '../utils/guildSync';

const roleCreate: BotEvent = {
    name: Events.GuildRoleCreate,
    async execute(role: Role) {
        await syncGuildStats(role.guild);
    },
};

export default roleCreate;
