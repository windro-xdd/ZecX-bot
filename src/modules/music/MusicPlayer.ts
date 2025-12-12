import { Player } from 'discord-player';
import { Client, GuildMember, TextChannel } from 'discord.js';
import logger from '../../utils/logger';

export class MusicPlayer {
    private static instance: MusicPlayer;
    public player: Player;

    private constructor(client: Client) {
        this.player = new Player(client, {
            ytdlOptions: {
                quality: 'highestaudio',
                highWaterMark: 1 << 25,
            },
        });

        this.registerEvents();
    }

    public static getInstance(client: Client): MusicPlayer {
        if (!MusicPlayer.instance) {
            MusicPlayer.instance = new MusicPlayer(client);
        }
        return MusicPlayer.instance;
    }

    private registerEvents() {
        this.player.events.on('playerStart', (queue, track) => {
            // @ts-ignore
            queue.metadata.channel.send(`🎶 | Now playing **${track.title}**!`);
        });

        this.player.events.on('audioTrackAdd', (queue, track) => {
            // @ts-ignore
            queue.metadata.channel.send(`✅ | **${track.title}** queued!`);
        });

        this.player.events.on('disconnect', (queue) => {
            // @ts-ignore
            queue.metadata.channel.send('❌ | I was manually disconnected from the voice channel, clearing queue!');
        });

        this.player.events.on('emptyChannel', (queue) => {
            // @ts-ignore
            queue.metadata.channel.send('❌ | Nobody is in the voice channel, leaving...');
        });

        this.player.events.on('emptyQueue', (queue) => {
            // @ts-ignore
            queue.metadata.channel.send('✅ | Queue finished!');
        });

        this.player.events.on('error', (queue, error) => {
            logger.error(`[${queue.guild.name}] Error emitted from the queue: ${error.message}`);
        });
    }

    public async play(member: GuildMember, query: string, textChannel: TextChannel) {
        try {
            if (!member.voice.channel) {
                return textChannel.send('❌ | You need to be in a voice channel to play music!');
            }

            const { track } = await this.player.play(member.voice.channel, query, {
                nodeOptions: {
                    metadata: {
                        channel: textChannel,
                    },
                },
            });

            return track;
        } catch (error) {
            logger.error('Error playing track:', error);
            textChannel.send('❌ | Could not play that track!');
        }
    }
}
