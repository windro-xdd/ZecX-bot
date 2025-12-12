import {
    Message,
    EmbedBuilder,
    PermissionFlagsBits
} from 'discord.js';

export default {
    name: 'avatar',
    description: 'Display user avatar',
    usage: '!avatar [@user]',
    category: 'utility',
    aliases: ['av', 'pfp'],

    async execute(message: Message, args: string[]): Promise<void> {
        const user = message.mentions.users.first() ||
            (args[0] ? await message.client.users.fetch(args[0]).catch(() => null) : null) ||
            message.author;

        if (!user) {
            await message.reply('❌ User not found.');
            return;
        }

        const embed = new EmbedBuilder()
            .setColor(0x5865F2)
            .setTitle(`${user.tag}'s Avatar`)
            .setImage(user.displayAvatarURL({ size: 1024 }))
            .addFields(
                { name: 'Links', value: `[PNG](${user.displayAvatarURL({ extension: 'png', size: 1024 })}) | [JPG](${user.displayAvatarURL({ extension: 'jpg', size: 1024 })}) | [WEBP](${user.displayAvatarURL({ extension: 'webp', size: 1024 })})` }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    }
};
