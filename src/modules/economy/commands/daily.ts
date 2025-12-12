import { Message } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import { EconomyManager } from '../EconomyManager';
import GuildModel from '../../../models/Guild';
import ms from 'ms';

const daily: Command = {
    name: 'daily',
    description: 'Claim your daily reward',
    usage: 'daily',
    category: 'economy',
    async execute(message: Message) {
        if (!message.guild || !message.member) return;

        const result = await EconomyManager.claimDaily(message.member);

        const guildConfig = await GuildModel.findOne({ guildId: message.guild.id });
        const currency = guildConfig?.settings.economy.currencySymbol || '💰';

        if (result.success) {
            message.reply(`✅ | You claimed your daily reward of **${currency} ${result.amount}**!`);
        } else if (result.timeLeft) {
            message.reply(`⏳ | You can claim your daily reward again in **${ms(result.timeLeft, { long: true })}**.`);
        } else {
            message.reply('❌ | Economy module is disabled or not configured.');
        }
    },
};

export default daily;
