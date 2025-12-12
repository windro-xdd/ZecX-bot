import {
    Message,
    EmbedBuilder
} from 'discord.js';

export default {
    name: 'serverinfo',
    description: 'Display server information',
    usage: '!serverinfo',
    category: 'utility',
    aliases: ['server', 'guild'],

    async execute(message: Message, args: string[]): Promise<void> {
        if (!message.guild) {
            await message.reply('```\n⚠ Server only command\n```');
            return;
        }

        const guild = message.guild;

        const textChannels = guild.channels.cache.filter(c => c.type === 0).size;
        const voiceChannels = guild.channels.cache.filter(c => c.type === 2).size;
        const totalMembers = guild.memberCount;
        const botCount = guild.members.cache.filter(m => m.user.bot).size;
        const humanCount = totalMembers - botCount;

        const verificationLevel = ['None', 'Low', 'Medium', 'High', 'Highest'][guild.verificationLevel];

        const embed = new EmbedBuilder()
            .setColor(0x2B2D31)
            .setAuthor({
                name: 'SERVER INTELLIGENCE',
                iconURL: message.client.user?.displayAvatarURL()
            })
            .setTitle(guild.name)
            .setThumbnail(guild.iconURL({ size: 256 }) || '')
            .addFields(
                {
                    name: '› OVERVIEW',
                    value: `\`\`\`yaml\nOwner: ${(await guild.fetchOwner()).user.tag}\nCreated: ${guild.createdAt.toLocaleDateString()}\nID: ${guild.id}\n\`\`\``,
                    inline: false
                },
                {
                    name: '› MEMBERS',
                    value: `\`\`\`yaml\nTotal: ${totalMembers}\nHumans: ${humanCount}\nBots: ${botCount}\n\`\`\``,
                    inline: true
                },
                {
                    name: '› CHANNELS',
                    value: `\`\`\`yaml\nText: ${textChannels}\nVoice: ${voiceChannels}\nRoles: ${guild.roles.cache.size}\n\`\`\``,
                    inline: true
                },
                {
                    name: '› SECURITY',
                    value: `\`\`\`yaml\nVerification: ${verificationLevel}\n2FA Required: ${guild.mfaLevel === 1 ? 'Yes' : 'No'}\nBoost Level: ${guild.premiumTier}\n\`\`\``,
                    inline: false
                }
            )
            .setFooter({ text: 'ZECURX SECURITY' })
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    }
};
