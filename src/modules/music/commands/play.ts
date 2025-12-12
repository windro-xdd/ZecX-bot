import { Message, TextChannel } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import { MusicPlayer } from '../MusicPlayer';

const play: Command = {
    name: 'play',
    description: 'Play a song from YouTube/Spotify',
    usage: 'play <query>',
    aliases: ['p'],
    category: 'music',
    async execute(message: Message, args: string[]) {
        if (!message.member || !message.guild) return;

        if (args.length === 0) {
            return message.reply('❌ | Please provide a song name or URL!');
        }

        const query = args.join(' ');
        const musicPlayer = MusicPlayer.getInstance(message.client);

        await musicPlayer.play(
            message.member,
            query,
            message.channel as TextChannel
        );
    },
};

export default play;
