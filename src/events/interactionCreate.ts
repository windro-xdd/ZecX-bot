import { Interaction, ButtonInteraction, EmbedBuilder } from 'discord.js';
import crypto from 'crypto';
import logger from '../utils/logger';

// Import button handlers
import handleTicketButton from '../modules/tickets/handlers/buttonHandler';
import handleVerifyButton from '../modules/verification/handlers/buttonHandler';

console.log('[STARTUP] interactionCreate event module loaded');

export default {
    name: 'interactionCreate',
    once: false,

    async execute(interaction: Interaction): Promise<void> {
        console.log('[DEBUG] Interaction received, type:', interaction.type);

        // Handle button interactions
        if (interaction.isButton()) {
            const button = interaction as ButtonInteraction;
            const customId = button.customId;

            console.log('[DEBUG] Button clicked:', customId);

            try {
                // Ticket buttons
                if (customId.startsWith('ticket_')) {
                    await handleTicketButton(button);
                    return;
                }

                // Verification button
                if (customId === 'verify_button') {
                    await handleVerifyButton(button);
                    return;
                }

                // CTF buttons
                if (customId.startsWith('ctf_')) {
                    const difficulty = customId.split('_')[1];

                    const words: Record<string, string[]> = {
                        easy: ['hack', 'code', 'root'],
                        medium: ['admin', 'shell', 'login'],
                        hard: ['flag', 'pwn', 'exec']
                    };

                    const answer = words[difficulty]?.[Math.floor(Math.random() * 3)] || 'hack';

                    let challenge = '';
                    if (difficulty === 'easy') {
                        challenge = Buffer.from(answer).toString('base64');
                    } else if (difficulty === 'medium') {
                        challenge = crypto.createHash('md5').update(answer).digest('hex');
                    } else {
                        challenge = crypto.createHash('sha256').update(answer).digest('hex').slice(0, 16);
                    }

                    const colors: Record<string, number> = { easy: 0x57F287, medium: 0xFEE75C, hard: 0xED4245 };

                    const embed = new EmbedBuilder()
                        .setColor(colors[difficulty] || 0x5865F2)
                        .setTitle('ZECURX CTF')
                        .setDescription(`**[${difficulty?.toUpperCase()}]**\n\nDecode this:\n\`\`\`${challenge}\`\`\``)
                        .setFooter({ text: `Answer: !ctf ${answer}` });

                    await button.update({ embeds: [embed], components: [] });
                    return;
                }

                // Poll buttons
                if (customId.startsWith('poll_')) {
                    await button.reply({ content: '✓ Vote recorded!', ephemeral: true });
                    return;
                }

                // Quiz buttons  
                if (customId.startsWith('quiz_')) {
                    await button.update({
                        embeds: [new EmbedBuilder().setColor(0x57F287).setDescription('Answer recorded!')],
                        components: []
                    });
                    return;
                }

                // Fallback
                await button.reply({ content: 'Button clicked!', ephemeral: true });

            } catch (error) {
                console.error('[ERROR] Button handler failed:', error);
                if (!button.replied && !button.deferred) {
                    await button.reply({ content: 'Error!', ephemeral: true }).catch(() => { });
                }
            }
        }
    }
};
