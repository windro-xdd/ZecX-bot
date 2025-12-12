import {
    Message,
    EmbedBuilder,
    PermissionFlagsBits,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ChannelType,
    TextChannel
} from 'discord.js';
import { saveTicketSettings, getTicketSettings } from '../models/Ticket';

export default {
    name: 'ticketsetup',
    description: 'Setup the ticket system',
    usage: '!ticketsetup [category-id] [support-role-id]',
    category: 'tickets',
    permissions: [PermissionFlagsBits.Administrator],

    async execute(message: Message, args: string[]): Promise<void> {
        if (!message.guild) {
            await message.reply('❌ This command can only be used in a server.');
            return;
        }

        const categoryId = args[0];
        const supportRoleId = args[1];

        try {
            await saveTicketSettings(message.guild.id, {
                enabled: true,
                categoryId: categoryId || undefined,
                supportRoleId: supportRoleId || undefined,
                maxOpenTickets: 3,
                welcomeMessage: '🎫 **Welcome to Zecurx Support!**\n\nPlease describe your issue and our security team will assist you shortly.\n\n**Guidelines:**\n• Be specific about your issue\n• Include any relevant screenshots\n• Do not share sensitive credentials',
            });

            const embed = new EmbedBuilder()
                .setColor(0x57F287)
                .setTitle('✅ Ticket System Configured')
                .setDescription('The ticket system has been set up successfully!')
                .addFields(
                    { name: 'Category', value: categoryId ? `<#${categoryId}>` : 'Auto-detect', inline: true },
                    { name: 'Support Role', value: supportRoleId ? `<@&${supportRoleId}>` : 'Not set', inline: true }
                )
                .setFooter({ text: 'Users can now use !ticket to create support tickets' });

            await message.reply({ embeds: [embed] });

        } catch (error) {
            console.error('Error setting up tickets:', error);
            await message.reply('❌ Failed to setup ticket system.');
        }
    }
};
