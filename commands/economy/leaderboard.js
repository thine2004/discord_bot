const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economy = require('../../utils/economyManager');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('leaderboard')
		.setDescription('Xem bảng xếp hạng giàu nhất server'),
	async execute(interaction) {
		const leaderboard = economy.getLeaderboard(10);

		if (leaderboard.length === 0) {
			return interaction.reply('❌ Chưa có dữ liệu leaderboard!');
		}

		const embed = new EmbedBuilder()
			.setColor('#FFD700')
			.setTitle('🏆 Leaderboard - Top Giàu Nhất')
			.setDescription('Top 10 người giàu nhất trong server')
			.setTimestamp();

		let description = '';
		for (let i = 0; i < leaderboard.length; i++) {
			const user = await interaction.client.users.fetch(leaderboard[i].userId).catch(() => null);
			const username = user ? user.username : 'Unknown User';
			const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
			description += `${medal} **${username}** - ${leaderboard[i].total.toLocaleString()} coins\n`;
		}

		embed.setDescription(description);

		return interaction.reply({ embeds: [embed] });
	},
};
