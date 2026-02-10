const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const economy = require('../../utils/economyManager');

const activeGames = new Map();

const suits = ['❤️', '♦️', '♣️', '♠️'];
const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

function createDeck() {
	const deck = [];
	for (const suit of suits) {
		for (const value of values) {
			deck.push({ suit, value });
		}
	}
	return deck.sort(() => Math.random() - 0.5);
}

function getCardValue(card) {
	if (card.value === 'A') return 11;
	if (['J', 'Q', 'K'].includes(card.value)) return 10;
	return parseInt(card.value);
}

function getHandValue(hand) {
	let value = hand.reduce((sum, card) => sum + getCardValue(card), 0);
	let aces = hand.filter(card => card.value === 'A').length;
	
	while (value > 21 && aces > 0) {
		value -= 10;
		aces--;
	}
	
	return value;
}

function formatHand(hand, hideFirst = false) {
	if (hideFirst) {
		return `🎴 ${hand.slice(1).map(card => `${card.value}${card.suit}`).join(' ')}`;
	}
	return hand.map(card => `${card.value}${card.suit}`).join(' ');
}

module.exports = {
	data: new SlashCommandBuilder()
		.setName('blackjack')
		.setDescription('Chơi Blackjack với dealer!')
		.addIntegerOption(option =>
			option.setName('so-coin')
				.setDescription('Số coins đặt cược')
				.setRequired(true)
				.setMinValue(10)),
	async execute(interaction) {
		const userId = interaction.user.id;
		const bet = interaction.options.getInteger('so-coin');
		const balance = economy.getBalance(userId);

		if (activeGames.has(userId)) {
			return interaction.reply({
				content: '❌ Bạn đang trong một ván Blackjack! Hãy hoàn thành trước.',
				ephemeral: true
			});
		}

		if (bet > balance.coins) {
			return interaction.reply({
				content: `❌ Bạn không có đủ coins! Số dư: **${balance.coins.toLocaleString()} coins**`,
				ephemeral: true
			});
		}

		const deck = createDeck();
		const playerHand = [deck.pop(), deck.pop()];
		const dealerHand = [deck.pop(), deck.pop()];

		const playerValue = getHandValue(playerHand);
		const dealerValue = getHandValue(dealerHand);

		// Check for blackjack
		if (playerValue === 21) {
			const winAmount = Math.floor(bet * 2.5);
			economy.addCoins(userId, winAmount - bet);

			const embed = new EmbedBuilder()
				.setColor('#FFD700')
				.setTitle('🃏 Blackjack - BLACKJACK!')
				.addFields(
					{ name: '🎴 Bài của bạn', value: `${formatHand(playerHand)} (${playerValue})` },
					{ name: '🎰 Bài của dealer', value: `${formatHand(dealerHand)} (${dealerValue})` },
					{ name: '🎊 Kết quả', value: `**BLACKJACK!** Thắng ${winAmount.toLocaleString()} coins!` }
				);

			return interaction.reply({ embeds: [embed] });
		}

		activeGames.set(userId, { deck, playerHand, dealerHand, bet });

		const hitButton = new ButtonBuilder()
			.setCustomId(`blackjack_hit_${userId}`)
			.setLabel('Hit (Rút bài)')
			.setStyle(ButtonStyle.Primary)
			.setEmoji('🎴');

		const standButton = new ButtonBuilder()
			.setCustomId(`blackjack_stand_${userId}`)
			.setLabel('Stand (Dừng)')
			.setStyle(ButtonStyle.Success)
			.setEmoji('✋');

		const row = new ActionRowBuilder().addComponents(hitButton, standButton);

		const embed = new EmbedBuilder()
			.setColor('#00AAFF')
			.setTitle('🃏 Blackjack')
			.addFields(
				{ name: '🎴 Bài của bạn', value: `${formatHand(playerHand)} **(${playerValue})**` },
				{ name: '🎰 Bài của dealer', value: formatHand(dealerHand, true) },
				{ name: '💰 Đặt cược', value: `${bet.toLocaleString()} coins` }
			)
			.setFooter({ text: 'Chọn Hit để rút bài hoặc Stand để dừng' });

		const response = await interaction.reply({ embeds: [embed], components: [row] });

		const collector = response.createMessageComponentCollector({ 
			filter: i => i.user.id === userId,
			time: 60000 
		});

		collector.on('collect', async i => {
			const game = activeGames.get(userId);
			if (!game) return;

			if (i.customId === `blackjack_hit_${userId}`) {
				game.playerHand.push(game.deck.pop());
				const playerValue = getHandValue(game.playerHand);

				if (playerValue > 21) {
					// Bust
					economy.removeCoins(userId, bet);
					activeGames.delete(userId);

					const embed = new EmbedBuilder()
						.setColor('#FF0000')
						.setTitle('🃏 Blackjack - BUST!')
						.addFields(
							{ name: '🎴 Bài của bạn', value: `${formatHand(game.playerHand)} **(${playerValue})** 💥` },
							{ name: '🎰 Bài của dealer', value: `${formatHand(game.dealerHand)} (${getHandValue(game.dealerHand)})` },
							{ name: '😢 Kết quả', value: `Bạn bị BUST! Thua ${bet.toLocaleString()} coins` }
						);

					await i.update({ embeds: [embed], components: [] });
					collector.stop();
				} else {
					const embed = new EmbedBuilder()
						.setColor('#00AAFF')
						.setTitle('🃏 Blackjack')
						.addFields(
							{ name: '🎴 Bài của bạn', value: `${formatHand(game.playerHand)} **(${playerValue})**` },
							{ name: '🎰 Bài của dealer', value: formatHand(game.dealerHand, true) },
							{ name: '💰 Đặt cược', value: `${bet.toLocaleString()} coins` }
						)
						.setFooter({ text: 'Chọn Hit để rút bài hoặc Stand để dừng' });

					await i.update({ embeds: [embed], components: [row] });
				}
			} else if (i.customId === `blackjack_stand_${userId}`) {
				// Dealer's turn
				while (getHandValue(game.dealerHand) < 17) {
					game.dealerHand.push(game.deck.pop());
				}

				const playerValue = getHandValue(game.playerHand);
				const dealerValue = getHandValue(game.dealerHand);

				let resultText = '';
				let color = '#FFAA00';

				if (dealerValue > 21 || playerValue > dealerValue) {
					// Win
					const winAmount = bet * 2;
					economy.addCoins(userId, bet);
					resultText = `🎉 **THẮNG!** +${bet.toLocaleString()} coins`;
					color = '#00FF00';
				} else if (playerValue === dealerValue) {
					// Push
					resultText = `🤝 **HÒA!** Hoàn lại ${bet.toLocaleString()} coins`;
					color = '#FFAA00';
				} else {
					// Lose
					economy.removeCoins(userId, bet);
					resultText = `😢 **THUA!** -${bet.toLocaleString()} coins`;
					color = '#FF0000';
				}

				activeGames.delete(userId);

				const embed = new EmbedBuilder()
					.setColor(color)
					.setTitle('🃏 Blackjack - Kết quả')
					.addFields(
						{ name: '🎴 Bài của bạn', value: `${formatHand(game.playerHand)} **(${playerValue})**` },
						{ name: '🎰 Bài của dealer', value: `${formatHand(game.dealerHand)} **(${dealerValue})**${dealerValue > 21 ? ' 💥' : ''}` },
						{ name: '🎊 Kết quả', value: resultText }
					);

				await i.update({ embeds: [embed], components: [] });
				collector.stop();
			}
		});

		collector.on('end', () => {
			if (activeGames.has(userId)) {
				activeGames.delete(userId);
			}
		});
	},
};
