import { Message, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import crypto from 'crypto';

const challenges = {
    easy: [
        {
            name: 'Base64 Decode',
            description: 'Decode the Base64 string',
            generate: () => {
                const words = ['hack', 'security', 'firewall', 'encrypt', 'cyber'];
                const answer = words[Math.floor(Math.random() * words.length)];
                return { challenge: Buffer.from(answer).toString('base64'), answer };
            }
        },
        {
            name: 'Hex to ASCII',
            description: 'Convert hex to text',
            generate: () => {
                const words = ['root', 'admin', 'shell', 'pwned', 'flag'];
                const answer = words[Math.floor(Math.random() * words.length)];
                return { challenge: Buffer.from(answer).toString('hex'), answer };
            }
        },
        {
            name: 'Reverse String',
            description: 'Reverse this string',
            generate: () => {
                const words = ['attack', 'defend', 'breach', 'access', 'system'];
                const answer = words[Math.floor(Math.random() * words.length)];
                return { challenge: answer.split('').reverse().join(''), answer };
            }
        },
        {
            name: 'Binary Decode',
            description: 'Convert binary to text',
            generate: () => {
                const words = ['hack', 'code', 'byte', 'data'];
                const answer = words[Math.floor(Math.random() * words.length)];
                const binary = answer.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
                return { challenge: binary, answer };
            }
        }
    ],
    medium: [
        {
            name: 'Caesar Cipher',
            description: 'Decrypt (shift of 3)',
            generate: () => {
                const words = ['exploit', 'payload', 'malware', 'trojan'];
                const answer = words[Math.floor(Math.random() * words.length)];
                const encrypted = answer.split('').map(c =>
                    String.fromCharCode(((c.charCodeAt(0) - 97 + 3) % 26) + 97)
                ).join('');
                return { challenge: encrypted, answer };
            }
        },
        {
            name: 'ROT13',
            description: 'Decode ROT13',
            generate: () => {
                const words = ['backdoor', 'rootkit', 'keylogger'];
                const answer = words[Math.floor(Math.random() * words.length)];
                const rot13 = answer.replace(/[a-z]/gi, c =>
                    String.fromCharCode(c.charCodeAt(0) + (c.toLowerCase() <= 'm' ? 13 : -13))
                );
                return { challenge: rot13, answer };
            }
        },
        {
            name: 'MD5 Crack',
            description: 'Find original word (common password)',
            generate: () => {
                const words = ['admin', 'root', 'test', 'user', 'pass', 'login'];
                const answer = words[Math.floor(Math.random() * words.length)];
                const hash = crypto.createHash('md5').update(answer).digest('hex');
                return { challenge: hash, answer };
            }
        },
        {
            name: 'Atbash Cipher',
            description: 'A=Z, B=Y, C=X...',
            generate: () => {
                const words = ['virus', 'worm', 'trojan'];
                const answer = words[Math.floor(Math.random() * words.length)];
                const atbash = answer.split('').map(c =>
                    String.fromCharCode(122 - (c.charCodeAt(0) - 97))
                ).join('');
                return { challenge: atbash, answer };
            }
        }
    ],
    hard: [
        {
            name: 'SHA256 Partial',
            description: 'First 8 chars of SHA256. Word is 4-letter common.',
            generate: () => {
                const words = ['hack', 'root', 'code', 'pass', 'flag', 'data'];
                const answer = words[Math.floor(Math.random() * words.length)];
                const hash = crypto.createHash('sha256').update(answer).digest('hex').slice(0, 16);
                return { challenge: hash, answer };
            }
        },
        {
            name: 'Multi-Layer',
            description: 'Base64 → Hex → Answer',
            generate: () => {
                const words = ['pwn', 'xss', 'sql', 'rce'];
                const answer = words[Math.floor(Math.random() * words.length)];
                const hex = Buffer.from(answer).toString('hex');
                const b64 = Buffer.from(hex).toString('base64');
                return { challenge: b64, answer };
            }
        },
        {
            name: 'XOR Cipher',
            description: 'XOR with key "5"',
            generate: () => {
                const words = ['zero', 'vuln', 'exec'];
                const answer = words[Math.floor(Math.random() * words.length)];
                const xored = answer.split('').map(c =>
                    (c.charCodeAt(0) ^ 5).toString(16).padStart(2, '0')
                ).join('');
                return { challenge: xored, answer };
            }
        },
        {
            name: 'Vigenère',
            description: 'Key is "KEY"',
            generate: () => {
                const words = ['shell', 'admin', 'login'];
                const answer = words[Math.floor(Math.random() * words.length)];
                const key = 'key';
                const encrypted = answer.split('').map((c, i) => {
                    const shift = key.charCodeAt(i % key.length) - 97;
                    return String.fromCharCode(((c.charCodeAt(0) - 97 + shift) % 26) + 97);
                }).join('');
                return { challenge: encrypted, answer };
            }
        }
    ]
};

const activeChallenges = new Map<string, { answer: string; timestamp: number; difficulty: string }>();

export default {
    name: 'ctf',
    description: 'Start a CTF challenge',
    usage: '!ctf [easy|medium|hard] or !ctf <answer>',
    category: 'security',
    aliases: ['challenge', 'crypto'],

    async execute(message: Message, args: string[]): Promise<void> {
        const channelId = message.channel.id;
        const difficulty = args[0]?.toLowerCase();

        // Check if answering existing challenge
        if (args.length > 0 && !['easy', 'medium', 'hard'].includes(difficulty)) {
            const active = activeChallenges.get(channelId);
            if (!active) {
                await message.reply('```\n⚠ No active challenge. Use !ctf easy/medium/hard\n```');
                return;
            }

            const answer = args.join('').toLowerCase().trim();
            if (answer === active.answer) {
                activeChallenges.delete(channelId);
                const timeTaken = Math.round((Date.now() - active.timestamp) / 1000);
                const points = active.difficulty === 'easy' ? 10 : active.difficulty === 'medium' ? 25 : 50;

                const embed = new EmbedBuilder()
                    .setColor(0x57F287)
                    .setAuthor({ name: 'ZECURX CTF', iconURL: message.client.user?.displayAvatarURL() })
                    .setDescription(`\`\`\`ansi\n\u001b[1;32m✓ CORRECT!\u001b[0m\n\nSolved by: ${message.author.username}\nTime: ${timeTaken}s\nPoints: +${points}\nAnswer: ${active.answer}\n\`\`\``)
                    .setFooter({ text: `Difficulty: ${active.difficulty.toUpperCase()}` });

                await message.reply({ embeds: [embed] });
            } else {
                await message.reply('```\n✗ Incorrect. Try again!\n```');
            }
            return;
        }

        // Show difficulty selection if no args
        if (!difficulty || !['easy', 'medium', 'hard'].includes(difficulty)) {
            const embed = new EmbedBuilder()
                .setColor(0x2B2D31)
                .setAuthor({ name: 'ZECURX CTF', iconURL: message.client.user?.displayAvatarURL() })
                .setDescription('```\nSelect a difficulty level\n```')
                .addFields(
                    { name: '`EASY`', value: '```yaml\nBase64, Hex, Binary\nPoints: 10\n```', inline: true },
                    { name: '`MEDIUM`', value: '```yaml\nCaesar, ROT13, MD5\nPoints: 25\n```', inline: true },
                    { name: '`HARD`', value: '```yaml\nSHA256, XOR, Multi-layer\nPoints: 50\n```', inline: true }
                )
                .setFooter({ text: 'Usage: !ctf easy | !ctf medium | !ctf hard' });

            const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
                new ButtonBuilder().setCustomId('ctf_easy').setLabel('EASY').setStyle(ButtonStyle.Success),
                new ButtonBuilder().setCustomId('ctf_medium').setLabel('MEDIUM').setStyle(ButtonStyle.Primary),
                new ButtonBuilder().setCustomId('ctf_hard').setLabel('HARD').setStyle(ButtonStyle.Danger)
            );

            await message.reply({ embeds: [embed], components: [row] });
            return;
        }

        // Start challenge
        await startChallenge(message, difficulty as 'easy' | 'medium' | 'hard');
    }
};

export async function startChallenge(message: Message, difficulty: 'easy' | 'medium' | 'hard') {
    const channelId = message.channel.id;
    const challengeList = challenges[difficulty];
    const challenge = challengeList[Math.floor(Math.random() * challengeList.length)];
    const { challenge: challengeText, answer } = challenge.generate();

    activeChallenges.set(channelId, { answer, timestamp: Date.now(), difficulty });

    setTimeout(() => {
        if (activeChallenges.get(channelId)?.answer === answer) {
            activeChallenges.delete(channelId);
        }
    }, 300000);

    const colors = { easy: 0x57F287, medium: 0xFEE75C, hard: 0xED4245 };
    const points = { easy: 10, medium: 25, hard: 50 };

    const embed = new EmbedBuilder()
        .setColor(colors[difficulty])
        .setAuthor({ name: 'ZECURX CTF CHALLENGE', iconURL: message.client.user?.displayAvatarURL() })
        .setTitle(challenge.name)
        .setDescription(`\`\`\`ansi\n\u001b[1;33m[${difficulty.toUpperCase()}]\u001b[0m +${points[difficulty]} pts\n\n${challenge.description}\n\`\`\``)
        .addFields({
            name: '› CHALLENGE',
            value: `\`\`\`\n${challengeText}\n\`\`\``,
            inline: false
        })
        .setFooter({ text: 'Reply: !ctf <answer> • Expires in 5 min' });

    await (message.channel as any).send({ embeds: [embed] });
}

export async function startChallengeFromButton(button: any, difficulty: 'easy' | 'medium' | 'hard') {
    const channelId = button.channel.id;
    const challengeList = challenges[difficulty];
    const challenge = challengeList[Math.floor(Math.random() * challengeList.length)];
    const { challenge: challengeText, answer } = challenge.generate();

    activeChallenges.set(channelId, { answer, timestamp: Date.now(), difficulty });

    setTimeout(() => {
        if (activeChallenges.get(channelId)?.answer === answer) {
            activeChallenges.delete(channelId);
        }
    }, 300000);

    const colors = { easy: 0x57F287, medium: 0xFEE75C, hard: 0xED4245 };
    const points = { easy: 10, medium: 25, hard: 50 };

    const embed = new EmbedBuilder()
        .setColor(colors[difficulty])
        .setAuthor({ name: 'ZECURX CTF CHALLENGE', iconURL: button.client.user?.displayAvatarURL() })
        .setTitle(challenge.name)
        .setDescription(`\`\`\`ansi\n\u001b[1;33m[${difficulty.toUpperCase()}]\u001b[0m +${points[difficulty]} pts\n\n${challenge.description}\n\`\`\``)
        .addFields({
            name: '› CHALLENGE',
            value: `\`\`\`\n${challengeText}\n\`\`\``,
            inline: false
        })
        .setFooter({ text: 'Reply: !ctf <answer> • Expires in 5 min' });

    // Edit the original message instead of sending new one
    await button.message.edit({ embeds: [embed], components: [] });
}

export { activeChallenges };
