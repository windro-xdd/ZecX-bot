import { Message, EmbedBuilder, TextChannel } from 'discord.js';
import CustomCommandModel, { ICustomCommand } from '../../models/CustomCommand';
import GuildModel from '../../models/Guild';
import logger from '../../utils/logger';

export class CustomCommandManager {
    static async handleMessage(message: Message, prefix: string): Promise<boolean> {
        if (!message.guild) return false;

        const args = message.content.slice(prefix.length).trim().split(/ +/);
        const commandName = args.shift()?.toLowerCase();

        if (!commandName) return false;

        try {
            // Check if custom commands module is enabled
            const guildConfig = await GuildModel.findOne({ guildId: message.guild.id });
            if (!guildConfig?.modules.customCommands) return false;

            // Find the command
            const command = await CustomCommandModel.findOne({
                guildId: message.guild.id,
                trigger: commandName,
            });

            if (!command || !command.enabled) return false;

            // Check permissions
            if (!this.checkPermissions(message, command)) {
                return false; // Silently fail or send message? MEE6 usually ignores
            }

            // Check cooldown
            // TODO: Implement cooldown check using Redis or memory

            // Execute command
            await this.executeCommand(message, command, args);

            // Update usage count
            await CustomCommandModel.update(command.id!, {
                usageCount: command.usageCount + 1
            });

            return true;
        } catch (error) {
            logger.error(`Error handling custom command ${commandName}:`, error);
            return false;
        }
    }

    private static checkPermissions(message: Message, command: ICustomCommand): boolean {
        if (!command.permissions) return true;

        const member = message.member;
        if (!member) return false;

        // Check allowed roles
        if (command.permissions.allowedRoles && command.permissions.allowedRoles.length > 0) {
            const hasRole = member.roles.cache.some(role =>
                command.permissions!.allowedRoles.includes(role.id)
            );
            if (!hasRole) return false;
        }

        // Check allowed users
        if (command.permissions.allowedUsers && command.permissions.allowedUsers.length > 0) {
            if (!command.permissions.allowedUsers.includes(member.id)) return false;
        }

        return true;
    }

    private static async executeCommand(message: Message, command: ICustomCommand, args: string[]) {
        // Select a random response if multiple are defined
        const response = command.responses[Math.floor(Math.random() * command.responses.length)];

        // Replace variables
        const processedResponse = this.replaceVariables(response, message, args);

        // Send response
        if (command.embedData) {
            const embed = new EmbedBuilder();
            if (command.embedData.title) embed.setTitle(this.replaceVariables(command.embedData.title, message, args));
            if (command.embedData.description) embed.setDescription(this.replaceVariables(command.embedData.description, message, args));
            if (command.embedData.color) embed.setColor(command.embedData.color as any);
            if (command.embedData.footer) embed.setFooter({ text: this.replaceVariables(command.embedData.footer, message, args) });
            if (command.embedData.image) embed.setImage(command.embedData.image);
            if (command.embedData.thumbnail) embed.setThumbnail(command.embedData.thumbnail);

            if (command.embedData.fields) {
                command.embedData.fields.forEach(field => {
                    embed.addFields({
                        name: this.replaceVariables(field.name, message, args),
                        value: this.replaceVariables(field.value, message, args),
                        inline: field.inline
                    });
                });
            }

            await (message.channel as TextChannel).send({ content: processedResponse || '', embeds: [embed] });
        } else {
            await (message.channel as TextChannel).send(processedResponse);
        }

        // Execute actions (role assignment, etc.)
        if (command.actions) {
            for (const action of command.actions) {
                try {
                    if (action.type === 'ADD_ROLE') {
                        await message.member?.roles.add(action.value);
                    } else if (action.type === 'REMOVE_ROLE') {
                        await message.member?.roles.remove(action.value);
                    } else if (action.type === 'SEND_DM') {
                        await message.member?.send(this.replaceVariables(action.value, message, args));
                    }
                } catch (error) {
                    logger.error(`Failed to execute action ${action.type} for command ${command.trigger}:`, error);
                }
            }
        }
    }

    private static replaceVariables(text: string, message: Message, args: string[]): string {
        if (!text) return text;

        return text
            .replace(/{user}/g, `<@${message.author.id}>`)
            .replace(/{user.tag}/g, message.author.tag)
            .replace(/{user.id}/g, message.author.id)
            .replace(/{user.name}/g, message.author.username)
            .replace(/{server}/g, message.guild?.name || 'Server')
            .replace(/{channel}/g, `<#${message.channel.id}>`)
            .replace(/{args}/g, args.join(' '))
            .replace(/{arg1}/g, args[0] || '')
            .replace(/{arg2}/g, args[1] || '')
            .replace(/{arg3}/g, args[2] || '');
    }
}

export default CustomCommandManager;
