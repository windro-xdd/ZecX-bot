import { Channel, Events } from 'discord.js';
import { BotEvent } from '../handlers/EventHandler';
import { syncGuildStats } from '../utils/guildSync';

const channelCreate: BotEvent = {
    name: Events.ChannelCreate,
    async execute(channel: Channel) {
        if ('guild' in channel && channel.guild) {
            await syncGuildStats(channel.guild);
        }
    },
};

export default channelCreate;
