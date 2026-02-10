const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economy = require('../../utils/economyManager');

const jobs = [
	{ name: 'Lập trình viên', min: 200, max: 500 },
	{ name: 'Designer', min: 150, max: 400 },
	{ name: 'Streamer', min: 100, max: 600 },
	{ name: 'YouTuber', min: 150, max: 550 },
	{ name: 'Giáo viên', min: 180, max: 450 },
	{ name: 'Bác sĩ', min: 250, max: 600 },
	{ name: 'Kỹ sư', min: 200, max: 500 },
	{ name: 'Nhà báo', min: 120, max: 380 }
];

module.exports = {
	data: new SlashCommandBuilder()
		.setName('work')
		.setDescription('Làm việc để kiếm coins (2 giờ một lần)'),
	async execute(interaction) {
		const userId = interaction.user.id;
		const user = economy.getUser(userId);
		const now = Date.now();
		const cooldown = 2 * 60 * 60 * 1000; // 2 hours

		if (user.lastWork && (now - user.lastWork) < cooldown) {
			const timeLeft = cooldown - (now - user.lastWork);
			const hours = Math.floor(timeLeft / (60 * 60 * 1000));
			const minutes = Math.floor((timeLeft % (60 * 60 * 1000)) / (60 * 1000));

			return interaction.reply({
				content: `⏰ Bạn vừa làm việc xong! Nghỉ ngơi **${hours}h ${minutes}m** rồi quay lại.`,
				ephemeral: true
			});
		}

		const job = jobs[Math.floor(Math.random() * jobs.length)];
		const amount = Math.floor(Math.random() * (job.max - job.min + 1)) + job.min;
		
		economy.addCoins(userId, amount);
		user.lastWork = now;
		economy.saveData();

		const embed = new EmbedBuilder()
			.setColor('#00AAFF')
			.setTitle('💼 Work Reward')
			.setDescription(`Bạn đã làm việc như **${job.name}** và kiếm được **${amount.toLocaleString()} coins**!`)
			.addFields(
				{ name: '💰 Số dư mới', value: `${economy.getBalance(userId).coins.toLocaleString()} coins` }
			)
			.setTimestamp();

		return interaction.reply({ embeds: [embed] });
	},
};
