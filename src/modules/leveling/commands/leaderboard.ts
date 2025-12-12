import { Message, EmbedBuilder } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import GuildMember from '../../../models/GuildMember';
import logger from '../../../utils/logger';

const leaderboard: Command = {
    name: 'leaderboard',
    description: 'View the server\'s XP leaderboard',
    usage: 'leaderboard [page]',
    aliases: ['lb', 'top'],
    category: 'leveling',
    async execute(message: Message, args: string[]) {
        if (!message.guild) return;

        const page = parseInt(args[0]) || 1;
        const perPage = 10;

        if (page < 1) {
            return message.reply('❌ Page number must be 1 or higher.');
        }

        try {
            const allMembers = await GuildMember.findByGuildSortedByXp(message.guild.id, perPage * page);

            if (allMembers.length === 0) {
                return message.reply('No leaderboard data available yet!');
            }

            const startIndex = (page - 1) * perPage;
            const endIndex = page * perPage;
            const pageMembers = allMembers.slice(startIndex, endIndex);

            if (pageMembers.length === 0) {
                return message.reply('❌ This page doesn\'t exist! Try a lower page number.');
            }

            const totalPages = Math.ceil(allMembers.length / perPage);

            // Build leaderboard text
            let description = '';

            for (let i = 0; i < pageMembers.length; i++) {
                const member = pageMembers[i];
                const position = startIndex + i + 1;

                let medal = '';
                if (position === 1) medal = '🥇';
                else if (position === 2) medal = '🥈';
                else if (position === 3) medal = '🥉';
                else medal = `**${position}.**`;

                try {
                    const user = await message.client.users.fetch(member.userId);
                    description += `${medal} ${user.tag} - Level **${member.level}** (${member.xp.toLocaleString()} XP)\n`;
                } catch {
                    description += `${medal} Unknown User - Level **${member.level}** (${member.xp.toLocaleString()} XP)\n`;
                }
            }

            // Get current user's rank
            const userRank = allMembers.findIndex((m: any) => m.userId === message.author.id) + 1;

            const embed = new EmbedBuilder()
                .setTitle(`📊 ${message.guild.name} Leaderboard`)
                .setDescription(description)
                .setColor(0xFFD700)
                .setFooter({
                    text: `Page ${page}/${totalPages}${userRank > 0 ? ` | Your Rank: #${userRank}` : ''}`
                })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            logger.error('Error getting leaderboard:', error);
            message.reply('❌ Failed to retrieve leaderboard data.');
        }
    },
};

export default leaderboard;
