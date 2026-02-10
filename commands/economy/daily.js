const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economy = require('../../utils/economyManager');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('daily')
		.setDescription('Nhận coins hàng ngày (24 giờ một lần)'),
	async execute(interaction) {
		const userId = interaction.user.id;
		const user = economy.getUser(userId);
		const now = Date.now();
		const cooldown = 24 * 60 * 60 * 1000; // 24 hours

		if (user.lastDaily && (now - user.lastDaily) < cooldown) {
			const timeLeft = cooldown - (now - user.lastDaily);
			const hours = Math.floor(timeLeft / (60 * 60 * 1000));
			const minutes = Math.floor((timeLeft % (60 * 60 * 1000)) / (60 * 1000));

			return interaction.reply({
				content: `⏰ Bạn đã nhận daily rồi! Quay lại sau **${hours}h ${minutes}m**.`,
				ephemeral: true
			});
		}

		const amount = Math.floor(Math.random() * 500) + 500; // 500-1000 coins
		economy.addCoins(userId, amount);
		user.lastDaily = now;
		economy.saveData();

		const embed = new EmbedBuilder()
			.setColor('#00FF00')
			.setTitle('🎁 Daily Reward')
			.setDescription(`Bạn đã nhận **${amount.toLocaleString()} coins**!`)
			.addFields(
				{ name: '💰 Số dư mới', value: `${economy.getBalance(userId).coins.toLocaleString()} coins` }
			)
			.setTimestamp();

		return interaction.reply({ embeds: [embed] });
	},
};
