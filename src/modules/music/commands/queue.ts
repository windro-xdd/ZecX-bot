import { Message, EmbedBuilder } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import { useQueue } from 'discord-player';

const queue: Command = {
    name: 'queue',
    description: 'Show the music queue',
    usage: 'queue',
    aliases: ['q', 'list'],
    category: 'music',
    async execute(message: Message) {
        if (!message.guild) return;

        const queue = useQueue(message.guild.id);

        if (!queue || !queue.isPlaying()) {
            return message.reply('❌ | No music is currently playing!');
        }

        const currentTrack = queue.currentTrack;
        const tracks = queue.tracks.toArray();

        const embed = new EmbedBuilder()
            .setTitle('🎵 | Music Queue')
            .setDescription(`**Now Playing:** [${currentTrack?.title}](${currentTrack?.url})`)
            .setColor(0x5865F2)
            .setFooter({ text: `${tracks.length} songs in queue` });

        if (tracks.length > 0) {
            const trackList = tracks.slice(0, 10).map((track, i) => {
                return `${i + 1}. [${track.title}](${track.url}) - ${track.duration}`;
            }).join('\n');

            embed.addFields({ name: 'Up Next', value: trackList });

            if (tracks.length > 10) {
                embed.addFields({ name: '...', value: `And ${tracks.length - 10} more...` });
            }
        } else {
            embed.addFields({ name: 'Up Next', value: 'No more tracks in queue.' });
        }

        message.reply({ embeds: [embed] });
    },
};

export default queue;
