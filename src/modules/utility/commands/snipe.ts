import { Message, EmbedBuilder, Collection } from 'discord.js';

// In-memory snipe storage
const snipedMessages = new Collection<string, { content: string; author: string; authorAvatar: string; timestamp: number }>();

export function saveDeletedMessage(message: Message) {
    if (message.author.bot || !message.content) return;

    snipedMessages.set(message.channel.id, {
        content: message.content,
        author: message.author.tag,
        authorAvatar: message.author.displayAvatarURL(),
        timestamp: Date.now()
    });

    // Auto-delete after 5 minutes
    setTimeout(() => {
        if (snipedMessages.get(message.channel.id)?.timestamp === Date.now()) {
            snipedMessages.delete(message.channel.id);
        }
    }, 300000);
}

export default {
    name: 'snipe',
    description: 'See the last deleted message',
    usage: '!snipe',
    category: 'utility',

    async execute(message: Message, args: string[]): Promise<void> {
        const sniped = snipedMessages.get(message.channel.id);

        if (!sniped) {
            await message.reply('```\n⚠ Nothing to snipe\n```');
            return;
        }

        const timeSince = Math.floor((Date.now() - sniped.timestamp) / 1000);

        const embed = new EmbedBuilder()
            .setColor(0x2B2D31)
            .setAuthor({ name: 'ZECURX SNIPE', iconURL: message.client.user?.displayAvatarURL() })
            .setDescription(`\`\`\`\n${sniped.content.slice(0, 1000)}\n\`\`\``)
            .addFields(
                { name: '› AUTHOR', value: `\`${sniped.author}\``, inline: true },
                { name: '› DELETED', value: `\`${timeSince}s ago\``, inline: true }
            )
            .setThumbnail(sniped.authorAvatar)
            .setFooter({ text: 'ZECURX SECURITY' });

        await message.reply({ embeds: [embed] });
    }
};

export { snipedMessages };
