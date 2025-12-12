import { Client, Collection, Message, PermissionsBitField, CommandInteraction, SlashCommandBuilder } from 'discord.js';
import fs from 'fs';
import path from 'path';
import logger from '../utils/logger';
import Guild from '../models/Guild';

export interface Command {
    name: string;
    description: string;
    aliases?: string[];
    usage?: string;
    category: string;
    permissions?: bigint[];
    cooldown?: number;
    slash?: SlashCommandBuilder;
    execute: (message: Message, args: string[]) => Promise<unknown>;
    executeSlash?: (interaction: CommandInteraction) => Promise<void>;
}

export class CommandHandler {
    public commands: Collection<string, Command>;
    public aliases: Collection<string, string>;
    private cooldowns: Collection<string, Collection<string, number>>;

    constructor(private client: Client) {
        this.commands = new Collection();
        this.aliases = new Collection();
        this.cooldowns = new Collection();
    }

    async loadCommands() {
        const modulesPath = path.join(__dirname, '..', 'modules');

        if (!fs.existsSync(modulesPath)) {
            logger.warn('Modules directory not found');
            return;
        }

        const moduleCategories = fs.readdirSync(modulesPath);

        for (const category of moduleCategories) {
            const categoryPath = path.join(modulesPath, category);
            const stat = fs.statSync(categoryPath);

            if (!stat.isDirectory()) continue;

            const commandsPath = path.join(categoryPath, 'commands');

            if (!fs.existsSync(commandsPath)) continue;

            const commandFiles = fs.readdirSync(commandsPath).filter(file =>
                file.endsWith('.ts') || file.endsWith('.js')
            );

            for (const file of commandFiles) {
                try {
                    const filePath = path.join(commandsPath, file);
                    const command = require(filePath).default as Command;

                    if (!command.name || !command.execute) {
                        logger.warn(`Command at ${filePath} is missing required properties`);
                        continue;
                    }

                    command.category = category;
                    this.commands.set(command.name, command);

                    if (command.aliases) {
                        command.aliases.forEach(alias => {
                            this.aliases.set(alias, command.name);
                        });
                    }

                    logger.info(`Loaded command: ${command.name} (${category})`);
                } catch (error) {
                    logger.error(`Error loading command ${file}:`, error);
                }
            }
        }

        logger.info(`Loaded ${this.commands.size} commands`);
    }

    async handleCommand(message: Message, prefix: string) {
        if (!message.content.startsWith(prefix) || message.author.bot) return;

        const args = message.content.slice(prefix.length).trim().split(/ +/);
        const commandName = args.shift()?.toLowerCase();

        if (!commandName) return;

        const command = this.commands.get(commandName) ||
            this.commands.get(this.aliases.get(commandName) || '');

        if (!command) return;

        // Check permissions
        if (command.permissions && message.guild) {
            const memberPermissions = message.member?.permissions;

            if (!memberPermissions?.has(command.permissions)) {
                return message.reply('❌ You do not have permission to use this command.');
            }
        }

        // Check cooldown (skip for admins)
        const isAdmin = message.member?.permissions.has('Administrator');

        if (!isAdmin) {
            if (!this.cooldowns.has(command.name)) {
                this.cooldowns.set(command.name, new Collection());
            }

            const now = Date.now();
            const timestamps = this.cooldowns.get(command.name)!;
            const cooldownAmount = (command.cooldown || 3) * 1000;

            if (timestamps.has(message.author.id)) {
                const expirationTime = timestamps.get(message.author.id)! + cooldownAmount;

                if (now < expirationTime) {
                    const timeLeft = (expirationTime - now) / 1000;
                    return message.reply(
                        `⏱️ Please wait ${timeLeft.toFixed(1)} more second(s) before using \`${command.name}\` again.`
                    );
                }
            }

            timestamps.set(message.author.id, now);
            setTimeout(() => timestamps.delete(message.author.id), cooldownAmount);
        }


        // Execute command
        try {
            await command.execute(message, args);
            logger.info(
                `${message.author.tag} used command ${command.name} in ${message.guild?.name || 'DM'}`
            );
        } catch (error) {
            logger.error(`Error executing command ${command.name}:`, error);
            message.reply('❌ There was an error executing that command.').catch(() => { });
        }
    }

    async handleSlashCommand(interaction: CommandInteraction) {
        const command = this.commands.get(interaction.commandName);

        if (!command || !command.executeSlash) return;

        try {
            await command.executeSlash(interaction);
            logger.info(
                `${interaction.user.tag} used slash command ${command.name} in ${interaction.guild?.name || 'DM'}`
            );
        } catch (error) {
            logger.error(`Error executing slash command ${command.name}:`, error);

            const errorMessage = '❌ There was an error executing that command.';

            if (interaction.replied || interaction.deferred) {
                await interaction.followUp({ content: errorMessage, ephemeral: true });
            } else {
                await interaction.reply({ content: errorMessage, ephemeral: true });
            }
        }
    }

    getCommandsByCategory(): Map<string, Command[]> {
        const categories = new Map<string, Command[]>();

        this.commands.forEach(command => {
            const category = command.category || 'Uncategorized';

            if (!categories.has(category)) {
                categories.set(category, []);
            }

            categories.get(category)!.push(command);
        });

        return categories;
    }
}

export default CommandHandler;
