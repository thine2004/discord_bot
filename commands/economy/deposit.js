const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economy = require('../../utils/economyManager');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('deposit')
		.setDescription('Gửi coins vào ngân hàng')
		.addIntegerOption(option =>
			option.setName('amount')
				.setDescription('Số coins cần gửi (hoặc "all" để gửi hết)')
				.setRequired(true)
				.setMinValue(1)),
	async execute(interaction) {
		const userId = interaction.user.id;
		const balance = economy.getBalance(userId);
		let amount = interaction.options.getInteger('amount');

		if (amount > balance.coins) {
			return interaction.reply({
				content: `❌ Bạn không có đủ coins! Số dư: **${balance.coins.toLocaleString()} coins**`,
				ephemeral: true
			});
		}

		if (economy.deposit(userId, amount)) {
			const newBalance = economy.getBalance(userId);

			const embed = new EmbedBuilder()
				.setColor('#00FF00')
				.setTitle('🏦 Deposit Thành Công')
				.setDescription(`Đã gửi **${amount.toLocaleString()} coins** vào ngân hàng!`)
				.addFields(
					{ name: '🪙 Ví', value: `${newBalance.coins.toLocaleString()} coins`, inline: true },
					{ name: '🏦 Ngân hàng', value: `${newBalance.bank.toLocaleString()} coins`, inline: true }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} else {
			return interaction.reply({ content: '❌ Có lỗi xảy ra!', ephemeral: true });
		}
	},
};
