const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('yugioh')
		.setDescription('Tra cứu thông tin bài Yu-Gi-Oh!')
		.addSubcommand(subcommand =>
			subcommand
				.setName('search')
				.setDescription('Tìm kiếm bài theo tên')
				.addStringOption(option =>
					option.setName('ten')
						.setDescription('Tên bài cần tìm (có thể tìm gần đúng)')
						.setRequired(true))
		)
		.addSubcommand(subcommand =>
			subcommand
				.setName('random')
				.setDescription('Lấy ngẫu nhiên một bài Yu-Gi-Oh!')
		)
		.addSubcommand(subcommand =>
			subcommand
				.setName('archetype')
				.setDescription('Xem bài theo archetype')
				.addStringOption(option =>
					option.setName('ten')
						.setDescription('Tên archetype (ví dụ: Blue-Eyes, Dark Magician)')
						.setRequired(true))
		)
		.addSubcommand(subcommand =>
			subcommand
				.setName('meta-tcg')
				.setDescription('Xem meta decks hiện tại của Yu-Gi-Oh! TCG')
		)
		.addSubcommand(subcommand =>
			subcommand
				.setName('meta-ocg')
				.setDescription('Xem meta decks hiện tại của Yu-Gi-Oh! OCG')
		)
		.addSubcommand(subcommand =>
			subcommand
				.setName('meta-md')
				.setDescription('Xem meta decks hiện tại của Master Duel')
		),
	async execute(interaction) {
		const subcommand = interaction.options.getSubcommand();

		await interaction.deferReply();

		try {
			if (subcommand === 'search') {
				const cardName = interaction.options.getString('ten');
				
				// Tìm kiếm bài theo tên (fuzzy search)
				const response = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=${encodeURIComponent(cardName)}&misc=yes`);
				
				if (!response.ok) {
					return interaction.editReply('❌ Không tìm thấy bài nào với tên này.');
				}

				const data = await response.json();
				
				if (!data.data || data.data.length === 0) {
					return interaction.editReply('❌ Không tìm thấy bài nào với tên này.');
				}

				// Nếu tìm thấy nhiều kết quả, hiển thị danh sách
				if (data.data.length > 1) {
					const cardList = data.data.slice(0, 10).map((card, index) => 
						`${index + 1}. **${card.name}** (${card.type})`
					).join('\n');

					const embed = new EmbedBuilder()
						.setColor('#FF4500')
						.setTitle(`🔍 Tìm thấy ${data.data.length} kết quả cho "${cardName}"`)
						.setDescription(`${cardList}\n\n💡 Hãy tìm kiếm chính xác hơn để xem chi tiết bài.`)
						.setFooter({ text: 'Dữ liệu từ YGOProDeck API' });

					return interaction.editReply({ embeds: [embed] });
				}

				// Hiển thị chi tiết bài đầu tiên
				const card = data.data[0];
				return interaction.editReply({ embeds: [createCardEmbed(card)] });
			}

			if (subcommand === 'random') {
				// Lấy ngẫu nhiên 1 bài
				const response = await fetch('https://db.ygoprodeck.com/api/v7/cardinfo.php?num=1&offset=0&sort=random&misc=yes');
				const data = await response.json();

				if (!data.data || data.data.length === 0) {
					return interaction.editReply('❌ Không thể lấy bài ngẫu nhiên.');
				}

				const card = data.data[0];
				return interaction.editReply({ embeds: [createCardEmbed(card)] });
			}

			if (subcommand === 'archetype') {
				const archetype = interaction.options.getString('ten');
				
				// Tìm bài theo archetype
				const response = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?archetype=${encodeURIComponent(archetype)}`);
				
				if (!response.ok) {
					return interaction.editReply('❌ Không tìm thấy archetype này.');
				}

				const data = await response.json();
				
				if (!data.data || data.data.length === 0) {
					return interaction.editReply('❌ Không tìm thấy bài nào trong archetype này.');
				}

				// Hiển thị danh sách bài trong archetype
				const cardList = data.data.slice(0, 15).map((card, index) => 
					`${index + 1}. **${card.name}** (${card.type})`
				).join('\n');

				const embed = new EmbedBuilder()
					.setColor('#4169E1')
					.setTitle(`🎴 Archetype: ${archetype}`)
					.setDescription(`Tìm thấy **${data.data.length}** bài:\n\n${cardList}${data.data.length > 15 ? `\n\n...và ${data.data.length - 15} bài khác` : ''}`)
					.setFooter({ text: 'Dữ liệu từ YGOProDeck API' });

				return interaction.editReply({ embeds: [embed] });
			}

			if (subcommand === 'meta-tcg' || subcommand === 'meta-ocg') {
				const format = subcommand === 'meta-tcg' ? 'tcg' : 'ocg';
				const formatLabel = format.toUpperCase();
				const color = format === 'tcg' ? '#FF0000' : '#0000FF';

				try {
					// Lấy top decks từ YGOProDeck tournaments
					const response = await fetch(`https://ygoprodeck.com/api/tournament/getTopDecks.php?format=${format}&limit=50`);
					
					if (!response.ok) {
						throw new Error('API không phản hồi');
					}

					const data = await response.json();

					if (data && data.length > 0) {
						// Đếm deck types phổ biến nhất
						const deckCounts = {};
						data.forEach(deck => {
							const deckName = deck.deck_type || deck.deckType || 'Unknown';
							if (deckName !== 'Unknown') {
								deckCounts[deckName] = (deckCounts[deckName] || 0) + 1;
							}
						});

						// Sắp xếp theo số lần xuất hiện
						const sortedDecks = Object.entries(deckCounts)
							.sort((a, b) => b[1] - a[1])
							.slice(0, 10);

						const totalDecks = data.length;
						let deckList = '';
						sortedDecks.forEach(([name, count], index) => {
							const percentage = ((count / totalDecks) * 100).toFixed(1);
							const tierEmoji = index < 2 ? '🥇' : index < 5 ? '🥈' : '🥉';
							deckList += `${tierEmoji} **${index + 1}. ${name}** — ${count} tops (${percentage}%)\n`;
						});

						const embed = new EmbedBuilder()
							.setColor(color)
							.setTitle(`🏆 Meta Decks - Yu-Gi-Oh! ${formatLabel} (Real-time)`)
							.setDescription(`Top decks dựa trên **${totalDecks}** tournament results gần nhất\n\n${deckList}`)
							.setFooter({ text: `Dữ liệu thời gian thực từ YGOProDeck Tournaments` })
							.setTimestamp();

						return interaction.editReply({ embeds: [embed] });
					}
				} catch (apiError) {
					// Fallback: nếu API lỗi, scrape trang web
					console.log('YGOProDeck tournament API failed, trying web scraping...');
				}

				// Fallback: Scrape từ yugiohmeta.com
				try {
					const response = await fetch(`https://www.yugiohmeta.com/api/v1/tier-list?format=${format}`);
					if (response.ok) {
						const data = await response.json();
						if (data) {
							const embed = new EmbedBuilder()
								.setColor(color)
								.setTitle(`🏆 Meta Decks - Yu-Gi-Oh! ${formatLabel} (Real-time)`)
								.setDescription(`Xem chi tiết tại: [yugiohmeta.com](https://www.yugiohmeta.com/tier-list)`)
								.setFooter({ text: `Dữ liệu từ Yu-Gi-Oh! Meta` })
								.setTimestamp();
							return interaction.editReply({ embeds: [embed] });
						}
					}
				} catch (e) {
					// ignore
				}

				// Fallback cuối cùng: Lấy top archetypes từ YGOProDeck cardinfo API
				try {
					const popularArchetypes = format === 'tcg' 
						? ['Snake-Eye', 'Yubel', 'Tenpai', 'Branded', 'Labrynth', 'Rescue-ACE', 'Purrely', 'Kashtira']
						: ['Snake-Eye', 'Yubel', 'Centur-Ion', 'Branded', 'Memento', 'Labrynth', 'Spright', 'Kashtira'];
					
					let deckList = '';
					for (let i = 0; i < popularArchetypes.length; i++) {
						const archResp = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?archetype=${encodeURIComponent(popularArchetypes[i])}&num=1&format=${format}`);
						const tierEmoji = i < 2 ? '🥇' : i < 5 ? '🥈' : '🥉';
						if (archResp.ok) {
							const archData = await archResp.json();
							const cardCount = archData.data ? archData.data.length : 0;
							deckList += `${tierEmoji} **${i + 1}. ${popularArchetypes[i]}** — ${cardCount} bài trong format\n`;
						} else {
							deckList += `${tierEmoji} **${i + 1}. ${popularArchetypes[i]}**\n`;
						}
					}

					const embed = new EmbedBuilder()
						.setColor(color)
						.setTitle(`🏆 Meta Decks - Yu-Gi-Oh! ${formatLabel}`)
						.setDescription(`Top archetypes phổ biến trong ${formatLabel}:\n\n${deckList}`)
						.setFooter({ text: 'Dữ liệu từ YGOProDeck API' })
						.setTimestamp();

					return interaction.editReply({ embeds: [embed] });
				} catch (fallbackError) {
					return interaction.editReply('❌ Không thể lấy dữ liệu meta. Vui lòng thử lại sau.');
				}
			}

			if (subcommand === 'meta-md') {
				try {
					// Lấy top decks từ MasterDuelMeta API (real-time)
					const response = await fetch('https://www.masterduelmeta.com/api/v1/top-decks?format=Master%20Duel&limit=100');
					
					if (!response.ok) {
						throw new Error('MasterDuelMeta API không phản hồi');
					}

					const data = await response.json();

					if (data && data.length > 0) {
						// Đếm deck types
						const deckCounts = {};
						const deckEngines = {};
						data.forEach(deck => {
							const deckName = deck.deckType?.name || 'Unknown';
							if (deckName !== 'Unknown') {
								deckCounts[deckName] = (deckCounts[deckName] || 0) + 1;
								// Lưu engines phổ biến
								if (deck.engines && deck.engines.length > 0) {
									if (!deckEngines[deckName]) deckEngines[deckName] = {};
									deck.engines.forEach(eng => {
										deckEngines[deckName][eng.name] = (deckEngines[deckName][eng.name] || 0) + 1;
									});
								}
							}
						});

						// Sắp xếp theo popularity
						const sortedDecks = Object.entries(deckCounts)
							.sort((a, b) => b[1] - a[1])
							.slice(0, 12);

						const totalDecks = data.length;
						let deckList = '';
						sortedDecks.forEach(([name, count], index) => {
							const percentage = ((count / totalDecks) * 100).toFixed(1);
							const tierEmoji = index < 3 ? '🥇' : index < 6 ? '🥈' : '🥉';
							let engineText = '';
							if (deckEngines[name]) {
								const topEngine = Object.entries(deckEngines[name]).sort((a, b) => b[1] - a[1])[0];
								if (topEngine) engineText = ` | Engine: ${topEngine[0]}`;
							}
							deckList += `${tierEmoji} **${index + 1}. ${name}** — ${count} tops (${percentage}%)${engineText}\n`;
						});

						const embed = new EmbedBuilder()
							.setColor('#9B59B6')
							.setTitle('🏆 Meta Decks - Master Duel (Real-time)')
							.setDescription(`Top decks dựa trên **${totalDecks}** tournament/ranked results:\n\n${deckList}`)
							.addFields({
								name: '📊 Nguồn dữ liệu',
								value: '[MasterDuelMeta.com](https://www.masterduelmeta.com/tier-list) — Cập nhật tự động từ tournaments',
								inline: false
							})
							.setFooter({ text: 'Dữ liệu thời gian thực từ MasterDuelMeta API' })
							.setTimestamp();

						return interaction.editReply({ embeds: [embed] });
					} else {
						return interaction.editReply('❌ Không có dữ liệu meta Master Duel hiện tại.');
					}
				} catch (error) {
					console.error('MasterDuelMeta API error:', error);
					return interaction.editReply('❌ Không thể kết nối MasterDuelMeta API. Vui lòng thử lại sau.');
				}
			}

		} catch (error) {
			console.error('Error in /yugioh command:', error);
			return interaction.editReply('❌ Có lỗi xảy ra khi lấy dữ liệu từ YGOProDeck API.');
		}
	},
};

// Helper function để tạo embed cho card
function createCardEmbed(card) {
	const embed = new EmbedBuilder()
		.setColor(getCardColor(card.type))
		.setTitle(card.name)
		.setDescription(card.desc)
		.setThumbnail(card.card_images[0].image_url_small)
		.setImage(card.card_images[0].image_url)
		.addFields(
			{ name: '🆔 ID', value: card.id.toString(), inline: true },
			{ name: '🎴 Loại', value: card.type, inline: true },
			{ name: '🎭 Frame', value: card.frameType, inline: true }
		);

	// Thông tin Monster
	if (card.atk !== undefined) {
		embed.addFields(
			{ name: '⚔️ ATK', value: card.atk.toString(), inline: true },
			{ name: '🛡️ DEF', value: card.def !== undefined ? card.def.toString() : 'N/A', inline: true },
			{ name: '⭐ Level/Rank', value: card.level ? card.level.toString() : 'N/A', inline: true }
		);
	}

	// Race và Attribute
	if (card.race) {
		embed.addFields({ name: '🧬 Race/Type', value: card.race, inline: true });
	}
	if (card.attribute) {
		embed.addFields({ name: '🌟 Attribute', value: card.attribute, inline: true });
	}

	// Archetype
	if (card.archetype) {
		embed.addFields({ name: '📚 Archetype', value: card.archetype, inline: true });
	}

	// Pendulum Scale
	if (card.scale !== undefined) {
		embed.addFields({ name: '⚖️ Pendulum Scale', value: card.scale.toString(), inline: true });
	}

	// Link Monsters
	if (card.linkval !== undefined) {
		embed.addFields(
			{ name: '🔗 Link Value', value: card.linkval.toString(), inline: true },
			{ name: '➡️ Link Markers', value: card.linkmarkers.join(', '), inline: true }
		);
	}

	// Giá bài
	if (card.card_prices && card.card_prices[0]) {
		const prices = card.card_prices[0];
		let priceText = '';
		if (prices.tcgplayer_price) priceText += `TCGPlayer: $${prices.tcgplayer_price}\n`;
		if (prices.cardmarket_price) priceText += `Cardmarket: €${prices.cardmarket_price}\n`;
		if (prices.ebay_price) priceText += `eBay: $${prices.ebay_price}`;
		
		if (priceText) {
			embed.addFields({ name: '💰 Giá', value: priceText, inline: false });
		}
	}

	// Banlist Status
	if (card.banlist_info) {
		let banText = '';
		if (card.banlist_info.ban_tcg) banText += `TCG: ${card.banlist_info.ban_tcg}\n`;
		if (card.banlist_info.ban_ocg) banText += `OCG: ${card.banlist_info.ban_ocg}\n`;
		if (card.banlist_info.ban_goat) banText += `GOAT: ${card.banlist_info.ban_goat}`;
		
		if (banText) {
			embed.addFields({ name: '🚫 Banlist', value: banText, inline: true });
		}
	}

	embed.setURL(card.ygoprodeck_url);
	embed.setFooter({ text: 'Dữ liệu từ YGOProDeck API' });
	embed.setTimestamp();

	return embed;
}

// Helper function để lấy màu theo loại bài
function getCardColor(type) {
	if (type.includes('Normal Monster')) return '#FDE68A';
	if (type.includes('Effect Monster')) return '#FF8B53';
	if (type.includes('Fusion Monster')) return '#A020F0';
	if (type.includes('Synchro Monster')) return '#FFFFFF';
	if (type.includes('Xyz Monster')) return '#000000';
	if (type.includes('Link Monster')) return '#00008B';
	if (type.includes('Ritual Monster')) return '#9DB5CC';
	if (type.includes('Spell Card')) return '#1D9E74';
	if (type.includes('Trap Card')) return '#BC5A84';
	return '#808080';
}
