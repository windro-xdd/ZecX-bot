import { Message, EmbedBuilder } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import { EconomyManager } from '../EconomyManager';
import GuildModel from '../../../models/Guild';

const balance: Command = {
    name: 'balance',
    description: 'Check your wallet balance',
    usage: 'balance [@user]',
    aliases: ['bal', 'wallet', 'money'],
    category: 'economy',
    async execute(message: Message, args: string[]) {
        if (!message.guild || !message.member) return;

        const target = message.mentions.members?.first() || message.member;
        const balance = await EconomyManager.getBalance(target);

        const guildConfig = await GuildModel.findOne({ guildId: message.guild.id });
        const currency = guildConfig?.settings.economy.currencySymbol || '💰';

        const embed = new EmbedBuilder()
            .setAuthor({ name: `${target.user.username}'s Wallet`, iconURL: target.user.displayAvatarURL() })
            .setDescription(`**Balance:** ${currency} ${balance.toLocaleString()}`)
            .setColor(0x00FF00)
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};

export default balance;
