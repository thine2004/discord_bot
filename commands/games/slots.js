const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const economy = require('../../utils/economyManager');

const slots = ['🍒', '🍋', '🍊', '🍇', '🔔', '💎', '⭐'];
const multipliers = {
	'💎💎💎': 10,
	'⭐⭐⭐': 7,
	'🔔🔔🔔': 5,
	'🍇🍇🍇': 4,
	'🍊🍊🍊': 3,
	'🍋🍋🍋': 2.5,
	'🍒🍒🍒': 2,
	'two_same': 0.5
};

module.exports = {
	data: new SlashCommandBuilder()
		.setName('slots')
		.setDescription('Chơi slot machine - Quay may mắn!')
		.addIntegerOption(option =>
			option.setName('so-coin')
				.setDescription('Số coins đặt cược')
				.setRequired(true)
				.setMinValue(10)),
	async execute(interaction) {
		const userId = interaction.user.id;
		const bet = interaction.options.getInteger('so-coin');
		const balance = economy.getBalance(userId);

		if (bet > balance.coins) {
			return interaction.reply({
				content: `❌ Bạn không có đủ coins! Số dư: **${balance.coins.toLocaleString()} coins**`,
				ephemeral: true
			});
		}

		// Spin the slots
		const result = [
			slots[Math.floor(Math.random() * slots.length)],
			slots[Math.floor(Math.random() * slots.length)],
			slots[Math.floor(Math.random() * slots.length)]
		];

		const resultString = result.join('');
		let multiplier = 0;
		let winMessage = '';

		// Check for wins
		if (multipliers[resultString]) {
			multiplier = multipliers[resultString];
			winMessage = `🎉 **JACKPOT!** x${multiplier}`;
		} else if (result[0] === result[1] || result[1] === result[2] || result[0] === result[2]) {
			multiplier = multipliers.two_same;
			winMessage = `✨ **2 giống!** x${multiplier}`;
		}

		const winAmount = Math.floor(bet * multiplier);
		const netGain = winAmount - bet;

		if (multiplier > 0) {
			economy.addCoins(userId, netGain);
			const embed = new EmbedBuilder()
				.setColor('#FFD700')
				.setTitle('🎰 Slot Machine - THẮNG!')
				.setDescription(`╔═══════════╗\n║  ${result.join(' │ ')}  ║\n╚═══════════╝`)
				.addFields(
					{ name: '🎊 Kết quả', value: winMessage },
					{ name: '💰 Thắng', value: `+${netGain.toLocaleString()} coins` },
					{ name: '💵 Số dư mới', value: `${economy.getBalance(userId).coins.toLocaleString()} coins` }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} else {
			economy.removeCoins(userId, bet);
			const embed = new EmbedBuilder()
				.setColor('#FF0000')
				.setTitle('🎰 Slot Machine - THUA!')
				.setDescription(`╔═══════════╗\n║  ${result.join(' │ ')}  ║\n╚═══════════╝`)
				.addFields(
					{ name: '😢 Kết quả', value: 'Không trúng gì!' },
					{ name: '💸 Mất', value: `-${bet.toLocaleString()} coins` },
					{ name: '💵 Số dư còn lại', value: `${economy.getBalance(userId).coins.toLocaleString()} coins` }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		}
	},
};
