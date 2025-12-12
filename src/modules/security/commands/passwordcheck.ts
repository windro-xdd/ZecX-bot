import { Message, EmbedBuilder } from 'discord.js';

export default {
    name: 'passwordcheck',
    description: 'Check password strength',
    usage: '!passwordcheck <password>',
    category: 'security',
    aliases: ['pwcheck', 'passcheck'],

    async execute(message: Message, args: string[]): Promise<void> {
        const password = args[0];

        if (!password) {
            await message.reply('```\n⚠ Usage: !passwordcheck <password>\n```');
            return;
        }

        // Delete the original message to hide the password
        try { await message.delete(); } catch { }

        const analysis = analyzePassword(password);

        const colors: Record<string, number> = {
            'CRITICAL': 0xED4245,
            'WEAK': 0xFFA500,
            'MODERATE': 0xFEE75C,
            'STRONG': 0x57F287,
            'EXCELLENT': 0x5865F2
        };

        const bars = '█'.repeat(analysis.score) + '░'.repeat(5 - analysis.score);

        const embed = new EmbedBuilder()
            .setColor(colors[analysis.strength])
            .setAuthor({
                name: 'ZECURX PASSWORD ANALYZER',
                iconURL: message.client.user?.displayAvatarURL()
            })
            .setDescription(`\`\`\`ansi\n\u001b[1;37mSTRENGTH: \u001b[${analysis.score >= 4 ? '1;32' : analysis.score >= 3 ? '1;33' : '1;31'}m${analysis.strength}\u001b[0m\n\n[${bars}] ${analysis.score}/5\n\`\`\``)
            .addFields(
                {
                    name: '› ANALYSIS',
                    value: `\`\`\`yaml\nLength: ${password.length} chars\nEntropy: ${analysis.entropy.toFixed(0)} bits\nCrack Time: ${analysis.crackTime}\n\`\`\``,
                    inline: true
                },
                {
                    name: '› COMPONENTS',
                    value: `\`\`\`diff\n${analysis.has.map(h => `+ ${h}`).join('\n')}\n${analysis.missing.map(m => `- ${m}`).join('\n')}\n\`\`\``,
                    inline: true
                }
            )
            .setFooter({ text: 'ZECURX SECURITY • Password not stored' });

        if (analysis.suggestions.length > 0) {
            embed.addFields({
                name: '› RECOMMENDATIONS',
                value: `\`\`\`\n${analysis.suggestions.slice(0, 3).join('\n')}\n\`\`\``,
                inline: false
            });
        }

        await message.channel.send({ embeds: [embed] });
    }
};

function analyzePassword(password: string) {
    const has: string[] = [];
    const missing: string[] = [];
    const suggestions: string[] = [];
    let score = 0;

    if (password.length >= 8) { has.push('Min Length'); score++; }
    else { missing.push('Min Length'); suggestions.push('Use 8+ characters'); }

    if (password.length >= 12) { has.push('Long'); score++; }

    if (/[a-z]/.test(password)) has.push('Lowercase');
    else { missing.push('Lowercase'); suggestions.push('Add lowercase'); }

    if (/[A-Z]/.test(password)) { has.push('Uppercase'); score++; }
    else { missing.push('Uppercase'); suggestions.push('Add uppercase'); }

    if (/[0-9]/.test(password)) { has.push('Numbers'); score++; }
    else { missing.push('Numbers'); suggestions.push('Add numbers'); }

    if (/[^a-zA-Z0-9]/.test(password)) { has.push('Symbols'); score++; }
    else { missing.push('Symbols'); suggestions.push('Add symbols'); }

    const commonPatterns = ['123', 'abc', 'qwerty', 'password', 'admin'];
    if (commonPatterns.some(p => password.toLowerCase().includes(p))) {
        suggestions.push('Avoid common patterns');
        score = Math.max(0, score - 1);
    }

    let charsetSize = 0;
    if (/[a-z]/.test(password)) charsetSize += 26;
    if (/[A-Z]/.test(password)) charsetSize += 26;
    if (/[0-9]/.test(password)) charsetSize += 10;
    if (/[^a-zA-Z0-9]/.test(password)) charsetSize += 32;

    const entropy = password.length * Math.log2(charsetSize || 1);

    const guessesPerSecond = 1e10;
    const combinations = Math.pow(charsetSize || 1, password.length);
    const seconds = combinations / guessesPerSecond / 2;

    let crackTime: string;
    if (seconds < 1) crackTime = 'Instant';
    else if (seconds < 60) crackTime = `${Math.round(seconds)}s`;
    else if (seconds < 3600) crackTime = `${Math.round(seconds / 60)}m`;
    else if (seconds < 86400) crackTime = `${Math.round(seconds / 3600)}h`;
    else if (seconds < 31536000) crackTime = `${Math.round(seconds / 86400)}d`;
    else if (seconds < 31536000 * 100) crackTime = `${Math.round(seconds / 31536000)}y`;
    else crackTime = 'Centuries';

    let strength: string;
    if (score <= 1) strength = 'CRITICAL';
    else if (score === 2) strength = 'WEAK';
    else if (score === 3) strength = 'MODERATE';
    else if (score === 4) strength = 'STRONG';
    else strength = 'EXCELLENT';

    return { score, strength, has, missing, suggestions, entropy, crackTime };
}
