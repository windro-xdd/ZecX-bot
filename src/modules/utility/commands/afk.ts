import { Message, EmbedBuilder, Collection } from 'discord.js';

// In-memory AFK storage (resets on bot restart)
const afkUsers = new Collection<string, { reason: string; timestamp: number }>();

export default {
    name: 'afk',
    description: 'Set your AFK status',
    usage: '!afk [reason]',
    category: 'utility',
    aliases: ['away'],

    async execute(message: Message, args: string[]): Promise<void> {
        const reason = args.join(' ') || 'AFK';
        const key = `${message.guild?.id}-${message.author.id}`;

        afkUsers.set(key, {
            reason,
            timestamp: Date.now()
        });

        const embed = new EmbedBuilder()
            .setColor(0x2B2D31)
            .setDescription(`\`\`\`\n✓ ${message.author.username} is now AFK: ${reason}\n\`\`\``);

        await message.reply({ embeds: [embed] });
    }
};

// Export for use in message event
export { afkUsers };
