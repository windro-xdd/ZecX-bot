import { Message } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import { useQueue } from 'discord-player';

const skip: Command = {
    name: 'skip',
    description: 'Skip the current song',
    usage: 'skip',
    aliases: ['s', 'next'],
    category: 'music',
    async execute(message: Message) {
        if (!message.guild) return;

        const queue = useQueue(message.guild.id);

        if (!queue || !queue.isPlaying()) {
            return message.reply('❌ | No music is currently playing!');
        }

        queue.node.skip();
        message.reply('⏩ | Skipped the current track!');
    },
};

export default skip;
