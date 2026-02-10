const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economy = require('../../utils/economyManager');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('coinflip')
		.setDescription('Tung đồng xu - 50/50 cơ hội thắng x2')
		.addStringOption(option =>
			option.setName('chon')
				.setDescription('Chọn mặt đồng xu')
				.setRequired(true)
				.addChoices(
					{ name: '🪙 Ngửa (Heads)', value: 'heads' },
					{ name: '🎴 Sấp (Tails)', value: 'tails' }
				))
		.addIntegerOption(option =>
			option.setName('so-coin')
				.setDescription('Số coins đặt cược')
				.setRequired(true)
				.setMinValue(10)),
	async execute(interaction) {
		const userId = interaction.user.id;
		const choice = interaction.options.getString('chon');
		const bet = interaction.options.getInteger('so-coin');
		const balance = economy.getBalance(userId);

		if (bet > balance.coins) {
			return interaction.reply({
				content: `❌ Bạn không có đủ coins! Số dư: **${balance.coins.toLocaleString()} coins**`,
				ephemeral: true
			});
		}

		const result = Math.random() < 0.5 ? 'heads' : 'tails';
		const won = result === choice;

		if (won) {
			economy.addCoins(userId, bet);
			const embed = new EmbedBuilder()
				.setColor('#00FF00')
				.setTitle('🪙 Coinflip - THẮNG!')
				.setDescription(`Đồng xu rơi: **${result === 'heads' ? '🪙 Ngửa' : '🎴 Sấp'}**`)
				.addFields(
					{ name: '✅ Kết quả', value: `Bạn đã thắng **${bet.toLocaleString()} coins**!` },
					{ name: '💰 Số dư mới', value: `${economy.getBalance(userId).coins.toLocaleString()} coins` }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} else {
			economy.removeCoins(userId, bet);
			const embed = new EmbedBuilder()
				.setColor('#FF0000')
				.setTitle('🪙 Coinflip - THUA!')
				.setDescription(`Đồng xu rơi: **${result === 'heads' ? '🪙 Ngửa' : '🎴 Sấp'}**`)
				.addFields(
					{ name: '❌ Kết quả', value: `Bạn đã thua **${bet.toLocaleString()} coins**!` },
					{ name: '💰 Số dư còn lại', value: `${economy.getBalance(userId).coins.toLocaleString()} coins` }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		}
	},
};
