import {
    Message,
    EmbedBuilder,
    PermissionFlagsBits,
    GuildMember
} from 'discord.js';

export default {
    name: 'userinfo',
    description: 'Display user information',
    usage: '!userinfo [@user]',
    category: 'utility',
    aliases: ['user', 'whois'],

    async execute(message: Message, args: string[]): Promise<void> {
        if (!message.guild) {
            await message.reply('```\n⚠ Server only command\n```');
            return;
        }

        const member = message.mentions.members?.first() ||
            (args[0] ? await message.guild.members.fetch(args[0]).catch(() => null) : null) ||
            message.member;

        if (!member) {
            await message.reply('```\n⚠ User not found\n```');
            return;
        }

        const user = member.user;
        const accountAge = Math.floor((Date.now() - user.createdTimestamp) / (1000 * 60 * 60 * 24));
        const joinAge = member.joinedAt
            ? Math.floor((Date.now() - member.joinedAt.getTime()) / (1000 * 60 * 60 * 24))
            : 0;

        const roles = member.roles.cache
            .filter(r => r.name !== '@everyone')
            .sort((a, b) => b.position - a.position)
            .first(5);

        const keyPerms = [];
        if (member.permissions.has(PermissionFlagsBits.Administrator)) keyPerms.push('Admin');
        if (member.permissions.has(PermissionFlagsBits.ManageGuild)) keyPerms.push('Manage Server');
        if (member.permissions.has(PermissionFlagsBits.BanMembers)) keyPerms.push('Ban');
        if (member.permissions.has(PermissionFlagsBits.KickMembers)) keyPerms.push('Kick');

        const statusMap: Record<string, string> = {
            online: '🟢 Online',
            idle: '🟡 Idle',
            dnd: '🔴 DND',
            offline: '⚫ Offline'
        };

        const embed = new EmbedBuilder()
            .setColor(member.displayColor || 0x2B2D31)
            .setAuthor({
                name: 'USER INTELLIGENCE',
                iconURL: message.client.user?.displayAvatarURL()
            })
            .setTitle(user.tag)
            .setThumbnail(user.displayAvatarURL({ size: 256 }))
            .addFields(
                {
                    name: '› IDENTITY',
                    value: `\`\`\`yaml\nID: ${user.id}\nNickname: ${member.nickname || 'None'}\nBot: ${user.bot ? 'Yes' : 'No'}\nStatus: ${statusMap[member.presence?.status || 'offline']?.split(' ')[1] || 'Offline'}\n\`\`\``,
                    inline: false
                },
                {
                    name: '› DATES',
                    value: `\`\`\`yaml\nAccount: ${accountAge}d old\nJoined: ${joinAge}d ago\n\`\`\``,
                    inline: true
                },
                {
                    name: '› PERMISSIONS',
                    value: `\`\`\`yaml\n${keyPerms.length > 0 ? keyPerms.join(', ') : 'Standard'}\n\`\`\``,
                    inline: true
                }
            )
            .setFooter({ text: `ZECURX SECURITY${accountAge < 7 ? ' • ⚠ NEW ACCOUNT' : ''}` })
            .setTimestamp();

        if (roles && roles.length > 0) {
            embed.addFields({
                name: `› ROLES [${member.roles.cache.size - 1}]`,
                value: roles.map(r => `\`${r.name}\``).join(' '),
                inline: false
            });
        }

        await message.reply({ embeds: [embed] });
    }
};
