const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economy = require('../../utils/economyManager');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('withdraw')
		.setDescription('Rút coins từ ngân hàng')
		.addIntegerOption(option =>
			option.setName('amount')
				.setDescription('Số coins cần rút')
				.setRequired(true)
				.setMinValue(1)),
	async execute(interaction) {
		const userId = interaction.user.id;
		const balance = economy.getBalance(userId);
		const amount = interaction.options.getInteger('amount');

		if (amount > balance.bank) {
			return interaction.reply({
				content: `❌ Bạn không có đủ coins trong ngân hàng! Số dư: **${balance.bank.toLocaleString()} coins**`,
				ephemeral: true
			});
		}

		if (economy.withdraw(userId, amount)) {
			const newBalance = economy.getBalance(userId);

			const embed = new EmbedBuilder()
				.setColor('#FFD700')
				.setTitle('🏦 Withdraw Thành Công')
				.setDescription(`Đã rút **${amount.toLocaleString()} coins** từ ngân hàng!`)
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
