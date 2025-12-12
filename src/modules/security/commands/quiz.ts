import { Message, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

const questions = [
    {
        question: 'What does SQL injection attack?',
        options: ['Network', 'Database', 'CPU', 'RAM'],
        correct: 1,
        explanation: 'SQL injection targets databases by inserting malicious SQL queries.'
    },
    {
        question: 'What port does HTTPS use by default?',
        options: ['80', '21', '443', '22'],
        correct: 2,
        explanation: 'HTTPS uses port 443, while HTTP uses port 80.'
    },
    {
        question: 'What type of attack floods a server with requests?',
        options: ['Phishing', 'DDoS', 'Man-in-the-Middle', 'Keylogging'],
        correct: 1,
        explanation: 'DDoS (Distributed Denial of Service) overwhelms servers with traffic.'
    },
    {
        question: 'What does VPN stand for?',
        options: ['Virtual Private Network', 'Very Protected Network', 'Visual Protocol Node', 'Verified Public Network'],
        correct: 0,
        explanation: 'VPN creates an encrypted tunnel for secure communication.'
    },
    {
        question: 'Which hashing algorithm is considered broken?',
        options: ['SHA-256', 'MD5', 'SHA-3', 'bcrypt'],
        correct: 1,
        explanation: 'MD5 has known collision vulnerabilities and should not be used for security.'
    },
    {
        question: 'What is a zero-day vulnerability?',
        options: ['Bug fixed in zero days', 'Unpatched vulnerability', 'Old exploit', 'False positive'],
        correct: 1,
        explanation: 'Zero-day is an unknown vulnerability with no available patch.'
    },
    {
        question: 'What protocol secures email transmission?',
        options: ['HTTP', 'FTP', 'TLS/SSL', 'UDP'],
        correct: 2,
        explanation: 'TLS/SSL encrypts email traffic between servers.'
    },
    {
        question: 'What is social engineering?',
        options: ['Building social networks', 'Manipulating people', 'Engineering software', 'Network design'],
        correct: 1,
        explanation: 'Social engineering exploits human psychology to gain access.'
    },
    {
        question: 'What does 2FA protect against?',
        options: ['DDoS', 'Password theft', 'Malware', 'Spam'],
        correct: 1,
        explanation: '2FA requires a second factor even if password is compromised.'
    },
    {
        question: 'What is a firewall?',
        options: ['Antivirus', 'Network filter', 'Password manager', 'VPN'],
        correct: 1,
        explanation: 'Firewall filters network traffic based on security rules.'
    }
];

const activeQuizzes = new Map<string, { question: any; timestamp: number }>();

export default {
    name: 'quiz',
    description: 'Test your cybersecurity knowledge',
    usage: '!quiz',
    category: 'security',
    aliases: ['secquiz', 'cyberquiz'],

    async execute(message: Message, args: string[]): Promise<void> {
        const question = questions[Math.floor(Math.random() * questions.length)];
        const quizId = Date.now().toString(36);

        activeQuizzes.set(quizId, { question, timestamp: Date.now() });

        const embed = new EmbedBuilder()
            .setColor(0x2B2D31)
            .setAuthor({ name: 'ZECURX SECURITY QUIZ', iconURL: message.client.user?.displayAvatarURL() })
            .setDescription(`\`\`\`\n${question.question}\n\`\`\``)
            .addFields(
                question.options.map((opt, i) => ({
                    name: `\`${i + 1}\``,
                    value: opt,
                    inline: true
                }))
            )
            .setFooter({ text: 'Click a button to answer' });

        const buttons = question.options.map((_, i) =>
            new ButtonBuilder()
                .setCustomId(`quiz_${quizId}_${i}`)
                .setLabel(`${i + 1}`)
                .setStyle(ButtonStyle.Secondary)
        );

        const row = new ActionRowBuilder<ButtonBuilder>().addComponents(buttons);

        await message.reply({ embeds: [embed], components: [row] });
    }
};

export { activeQuizzes, questions };
