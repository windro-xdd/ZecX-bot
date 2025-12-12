import { Message } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import { useQueue } from 'discord-player';

const stop: Command = {
    name: 'stop',
    description: 'Stop music and clear queue',
    usage: 'stop',
    aliases: ['leave', 'disconnect'],
    category: 'music',
    async execute(message: Message) {
        if (!message.guild) return;

        const queue = useQueue(message.guild.id);

        if (!queue) {
            return message.reply('❌ | No music is currently playing!');
        }

        queue.delete();
        message.reply('🛑 | Stopped the music and cleared the queue!');
    },
};

export default stop;
