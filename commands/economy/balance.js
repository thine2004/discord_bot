const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economy = require('../../utils/economyManager');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('balance')
		.setDescription('Xem số dư của bạn')
		.addUserOption(option =>
			option.setName('user')
				.setDescription('Người dùng cần xem số dư')),
	async execute(interaction) {
		const target = interaction.options.getUser('user') || interaction.user;
		const balance = economy.getBalance(target.id);

		const embed = new EmbedBuilder()
			.setColor('#FFD700')
			.setTitle(`💰 Số dư của ${target.username}`)
			.setThumbnail(target.displayAvatarURL())
			.addFields(
				{ name: '🪙 Ví', value: `${balance.coins.toLocaleString()} coins`, inline: true },
				{ name: '🏦 Ngân hàng', value: `${balance.bank.toLocaleString()} coins`, inline: true },
				{ name: '💵 Tổng', value: `${(balance.coins + balance.bank).toLocaleString()} coins`, inline: true }
			)
			.setTimestamp();

		return interaction.reply({ embeds: [embed] });
	},
};
