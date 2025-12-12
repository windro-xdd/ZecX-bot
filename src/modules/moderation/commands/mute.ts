import { Message, PermissionsBitField, EmbedBuilder } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import ms from 'ms';
import logger from '../../../utils/logger';

const mute: Command = {
    name: 'mute',
    description: 'Timeout/mute a user',
    usage: 'mute <@user> <duration> [reason]',
    aliases: ['timeout'],
    category: 'moderation',
    permissions: [PermissionsBitField.Flags.ModerateMembers],
    async execute(message: Message, args: string[]) {
        if (!message.guild) return;

        const targetMember = message.mentions.members?.first();

        if (!targetMember) {
            return message.reply('❌ Please mention a user to mute.');
        }

        const durationStr = args[1];

        if (!durationStr) {
            return message.reply('❌ Please specify a duration (e.g., 10m, 1h, 1d).');
        }

        const duration = ms(durationStr);

        if (!duration || duration > ms('28d')) {
            return message.reply('❌ Invalid duration! Maximum is 28 days. Examples: 10m, 1h, 7d');
        }

        const reason = args.slice(2).join(' ') || 'No reason provided';

        // Permission checks
        if (!message.guild.members.me?.permissions.has(PermissionsBitField.Flags.ModerateMembers)) {
            return message.reply('❌ I don\'t have permission to timeout members.');
        }

        if (targetMember.id === message.author.id) {
            return message.reply('❌ You cannot mute yourself!');
        }

        if (targetMember.id === message.client.user?.id) {
            return message.reply('❌ I cannot mute myself!');
        }

        if (targetMember.roles.highest.position >= message.member!.roles.highest.position) {
            return message.reply('❌ You cannot mute someone with equal or higher role than you!');
        }

        if (targetMember.roles.highest.position >= message.guild.members.me!.roles.highest.position) {
            return message.reply('❌ I cannot mute someone with equal or higher role than me!');
        }

        if (!targetMember.moderatable) {
            return message.reply('❌ I cannot mute this user!');
        }

        try {
            // Try to DM the user
            try {
                const dmEmbed = new EmbedBuilder()
                    .setTitle('🔇 You have been muted')
                    .setDescription(`You have been muted in **${message.guild.name}**`)
                    .addFields(
                        { name: 'Duration', value: durationStr },
                        { name: 'Reason', value: reason },
                        { name: 'Moderator', value: message.author.tag }
                    )
                    .setColor(0x808080)
                    .setTimestamp();

                await targetMember.send({ embeds: [dmEmbed] });
            } catch {
                // User has DMs disabled
            }

            // Timeout the user
            await targetMember.timeout(duration, reason);

            // Confirmation
            const embed = new EmbedBuilder()
                .setTitle('✅ User Muted')
                .setDescription(`**${targetMember.user.tag}** has been muted`)
                .addFields(
                    { name: 'User ID', value: targetMember.id, inline: true },
                    { name: 'Duration', value: durationStr, inline: true },
                    { name: 'Moderator', value: message.author.tag, inline: true },
                    { name: 'Reason', value: reason }
                )
                .setColor(0x808080)
                .setTimestamp();

            await message.reply({ embeds: [embed] });

            logger.info(`${targetMember.user.tag} was muted for ${durationStr} in ${message.guild.name} by ${message.author.tag}`);
        } catch (error) {
            logger.error('Error muting user:', error);
            message.reply('❌ Failed to mute user. Please check my permissions and try again.');
        }
    },
};

export default mute;
