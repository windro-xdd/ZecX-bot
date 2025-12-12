import { Message, EmbedBuilder } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import GuildModel from '../../../models/Guild';

const shop: Command = {
    name: 'shop',
    description: 'View the server shop',
    usage: 'shop',
    aliases: ['store'],
    category: 'economy',
    async execute(message: Message) {
        if (!message.guild) return;

        // Placeholder items for now - in real implementation, fetch from DB
        const items = [
            { name: 'VIP Role', price: 10000, description: 'Get the VIP role for 1 week' },
            { name: 'Custom Color', price: 5000, description: 'Change your name color' },
            { name: 'XP Boost', price: 2500, description: '2x XP for 24 hours' }
        ];

        const guildConfig = await GuildModel.findOne({ guildId: message.guild.id });
        const currency = guildConfig?.settings.economy.currencySymbol || '💰';

        const embed = new EmbedBuilder()
            .setTitle(`🛒 ${message.guild.name} Shop`)
            .setColor(0xFFA500)
            .setDescription('Use `!buy <item name>` to purchase an item.');

        items.forEach(item => {
            embed.addFields({
                name: `${item.name} - ${currency} ${item.price}`,
                value: item.description
            });
        });

        message.reply({ embeds: [embed] });
    },
};

export default shop;
