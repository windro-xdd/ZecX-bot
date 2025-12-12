import { Message, EmbedBuilder } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import GuildMemberModel from '../../../models/GuildMember';

const inventory: Command = {
    name: 'inventory',
    description: 'View your inventory',
    usage: 'inventory',
    aliases: ['inv', 'bag'],
    category: 'economy',
    async execute(message: Message) {
        if (!message.guild || !message.member) return;

        const data = await GuildMemberModel.findOne({
            userId: message.member.id,
            guildId: message.guild.id
        });

        const items = data?.economy?.inventory || [];

        const embed = new EmbedBuilder()
            .setAuthor({ name: `${message.member.user.username}'s Inventory`, iconURL: message.member.user.displayAvatarURL() })
            .setColor(0x0099FF);

        if (items.length === 0) {
            embed.setDescription('Your inventory is empty.');
        } else {
            const itemList = items.map(item => `• **${item.itemId}** (x${item.quantity})`).join('\n');
            embed.setDescription(itemList);
        }

        message.reply({ embeds: [embed] });
    },
};

export default inventory;
