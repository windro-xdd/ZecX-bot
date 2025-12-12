import { Message, EmbedBuilder } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import GuildMember from '../../../models/GuildMember';
import XPManager from '../XPManager';
// import { createCanvas, loadImage } from 'canvas';
import logger from '../../../utils/logger';

const rank: Command = {
    name: 'rank',
    description: 'View your or another user\'s rank and XP',
    usage: 'rank [@user]',
    aliases: ['level', 'xp'],
    category: 'leveling',
    async execute(message: Message, args: string[]) {
        if (!message.guild) return;

        const targetUser = message.mentions.users.first() || message.author;

        try {
            const memberData = await GuildMember.findOne({
                userId: targetUser.id,
                guildId: message.guild.id,
            });

            if (!memberData) {
                return message.reply('This user has no XP yet!');
            }

            // Get rank position
            // Get rank position
            const allMembers = await GuildMember.findByGuildSortedByXp(message.guild.id);

            const rank = allMembers.findIndex((m: any) => m.userId === targetUser.id) + 1;

            // Calculate XP needed for next level
            const currentLevel = memberData.level;
            const nextLevel = currentLevel + 1;
            const currentLevelXP = XPManager.calculateXPForLevel(currentLevel);
            const nextLevelXP = XPManager.calculateXPForLevel(nextLevel);
            const xpNeeded = nextLevelXP - memberData.xp;
            const progress = ((memberData.xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100;

            // Create progress bar
            const progressBarLength = 20;
            const filledLength = Math.floor((progress / 100) * progressBarLength);
            const emptyLength = progressBarLength - filledLength;
            const progressBar = '█'.repeat(filledLength) + '░'.repeat(emptyLength);

            const embed = new EmbedBuilder()
                .setAuthor({
                    name: `${targetUser.tag}'s Rank`,
                    iconURL: targetUser.displayAvatarURL()
                })
                .setColor(0x5865F2)
                .addFields(
                    { name: '📊 Rank', value: `#${rank}`, inline: true },
                    { name: '⭐ Level', value: currentLevel.toString(), inline: true },
                    { name: '💎 Total XP', value: memberData.xp.toString(), inline: true },
                    {
                        name: '📈 Progress to Next Level',
                        value: `\`${progressBar}\` ${progress.toFixed(1)}%\n**${xpNeeded}** XP needed for level ${nextLevel}`
                    },
                    { name: '💬 Messages Sent', value: memberData.messageCount.toString(), inline: true }
                )
                .setThumbnail(targetUser.displayAvatarURL({ size: 256 }))
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (error) {
            logger.error('Error getting rank:', error);
            message.reply('❌ Failed to retrieve rank data.');
        }
    },
};

export default rank;
