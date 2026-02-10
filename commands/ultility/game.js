const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('game')
		.setDescription('Xem danh sách game thịnh hành từ Steam')
		.addSubcommand(subcommand =>
			subcommand
				.setName('trending')
				.setDescription('Game đang thịnh hành trên Steam (theo số người chơi)')
		)
		.addSubcommand(subcommand =>
			subcommand
				.setName('new')
				.setDescription('Game mới phát hành trên Steam')
		)
		.addSubcommand(subcommand =>
			subcommand
				.setName('search')
				.setDescription('Tìm kiếm game trên Steam')
				.addStringOption(option =>
					option.setName('ten')
						.setDescription('Tên game cần tìm')
						.setRequired(true))
		)
		.addSubcommand(subcommand =>
			subcommand
				.setName('info')
				.setDescription('Xem thông tin chi tiết game')
				.addIntegerOption(option =>
					option.setName('appid')
						.setDescription('Steam App ID của game')
						.setRequired(true))
		),
	async execute(interaction) {
		const subcommand = interaction.options.getSubcommand();

		await interaction.deferReply();

		try {
			if (subcommand === 'trending') {
				// Lấy danh sách top game từ Steam Charts API
				const topGamesAppIds = [
					730,   // CS2
					570,   // Dota 2
					1172470, // Apex Legends
					578080,  // PUBG
					271590,  // GTA V
					252490,  // Rust
					1938090, // Call of Duty
					2357570, // Helldivers 2
					1623730, // Palworld
					2519060  // Lethal Company
				];

				const embed = new EmbedBuilder()
					.setColor('#FF6B6B')
					.setTitle('🔥 Top Game Thịnh Hành Trên Steam')
					.setDescription('Dựa trên số người chơi hiện tại')
					.setTimestamp()
					.setFooter({ text: 'Dữ liệu từ Steam API' });

				let gameData = [];

				for (const appid of topGamesAppIds) {
					try {
						// Lấy số người chơi hiện tại
						const playerResponse = await fetch(`https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${appid}`);
						const playerData = await playerResponse.json();
						
						// Lấy thông tin game
						const gameResponse = await fetch(`https://store.steampowered.com/api/appdetails?appids=${appid}&l=vietnamese`);
						const gameInfo = await gameResponse.json();

						if (playerData.response && playerData.response.result === 1 && gameInfo[appid]?.success) {
							const players = playerData.response.player_count;
							const game = gameInfo[appid].data;
							
							gameData.push({
								name: game.name,
								players: players,
								appid: appid,
								genres: game.genres?.map(g => g.description).join(', ') || 'N/A'
							});
						}

						// Delay để tránh rate limit
						await new Promise(r => setTimeout(r, 300));
					} catch (err) {
						console.error(`Error fetching data for appid ${appid}:`, err);
					}
				}

				// Sắp xếp theo số người chơi
				gameData.sort((a, b) => b.players - a.players);

				gameData.slice(0, 10).forEach((game, index) => {
					const playerCount = game.players >= 1000 
						? `${(game.players / 1000).toFixed(1)}K` 
						: game.players;
					
					embed.addFields({
						name: `${index + 1}. ${game.name}`,
						value: `👥 ${playerCount} người chơi\n🎮 ${game.genres}\n🆔 App ID: ${game.appid}`,
						inline: false
					});
				});

				return interaction.editReply({ embeds: [embed] });
			}

			if (subcommand === 'new') {
				// Lấy game mới từ Steam Featured API
				const response = await fetch('https://store.steampowered.com/api/featuredcategories?l=vietnamese');
				const data = await response.json();

				const embed = new EmbedBuilder()
					.setColor('#4ECDC4')
					.setTitle('🆕 Game Mới Phát Hành Trên Steam')
					.setDescription('Những tựa game mới nhất được Steam đề xuất')
					.setTimestamp()
					.setFooter({ text: 'Dữ liệu từ Steam Store API' });

				const newReleases = data.new_releases?.items?.slice(0, 10) || [];

				for (const game of newReleases) {
					const price = game.discount_percent > 0 
						? `~~${game.original_price}~~ **${game.final_price}** (-${game.discount_percent}%)`
						: game.final_price || 'Miễn phí';

					embed.addFields({
						name: game.name,
						value: `💰 ${price}\n🆔 App ID: ${game.id}\n🔗 [Xem trên Steam](https://store.steampowered.com/app/${game.id})`,
						inline: true
					});
				}

				return interaction.editReply({ embeds: [embed] });
			}

			if (subcommand === 'search') {
				const searchTerm = interaction.options.getString('ten');
				
				// Tìm kiếm game trên Steam
				const response = await fetch(`https://steamcommunity.com/actions/SearchApps/${encodeURIComponent(searchTerm)}`);
				const results = await response.json();

				if (!results || results.length === 0) {
					return interaction.editReply('❌ Không tìm thấy game nào với tên này.');
				}

				const embed = new EmbedBuilder()
					.setColor('#95E1D3')
					.setTitle(`🔍 Kết Quả Tìm Kiếm: "${searchTerm}"`)
					.setDescription(`Tìm thấy ${results.length} kết quả`)
					.setTimestamp()
					.setFooter({ text: 'Dữ liệu từ Steam Community API' });

				results.slice(0, 10).forEach((game) => {
					embed.addFields({
						name: game.name,
						value: `🆔 App ID: ${game.appid}\n🔗 [Xem trên Steam](https://store.steampowered.com/app/${game.appid})\n💡 Dùng \`/game info appid:${game.appid}\` để xem chi tiết`,
						inline: false
					});
				});

				return interaction.editReply({ embeds: [embed] });
			}

			if (subcommand === 'info') {
				const appid = interaction.options.getInteger('appid');

				// Lấy thông tin chi tiết game
				const response = await fetch(`https://store.steampowered.com/api/appdetails?appids=${appid}&l=vietnamese`);
				const data = await response.json();

				if (!data[appid]?.success) {
					return interaction.editReply('❌ Không tìm thấy game với App ID này.');
				}

				const game = data[appid].data;

				// Lấy số người chơi hiện tại
				let currentPlayers = 'N/A';
				try {
					const playerResponse = await fetch(`https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${appid}`);
					const playerData = await playerResponse.json();
					if (playerData.response?.result === 1) {
						const count = playerData.response.player_count;
						currentPlayers = count >= 1000 ? `${(count / 1000).toFixed(1)}K` : count.toString();
					}
				} catch (err) {
					console.error('Error fetching player count:', err);
				}

				const price = game.is_free 
					? 'Miễn phí' 
					: game.price_overview 
						? `${game.price_overview.final_formatted}` 
						: 'N/A';

				const genres = game.genres?.map(g => g.description).join(', ') || 'N/A';
				const developers = game.developers?.join(', ') || 'N/A';
				const publishers = game.publishers?.join(', ') || 'N/A';
				const releaseDate = game.release_date?.date || 'N/A';

				const embed = new EmbedBuilder()
					.setColor('#F38181')
					.setTitle(game.name)
					.setDescription(game.short_description || 'Không có mô tả')
					.setURL(`https://store.steampowered.com/app/${appid}`)
					.setThumbnail(game.header_image)
					.addFields(
						{ name: '💰 Giá', value: price, inline: true },
						{ name: '👥 Đang chơi', value: currentPlayers, inline: true },
						{ name: '🎮 Thể loại', value: genres, inline: true },
						{ name: '👨‍💻 Nhà phát triển', value: developers, inline: true },
						{ name: '🏢 Nhà phát hành', value: publishers, inline: true },
						{ name: '📅 Ngày phát hành', value: releaseDate, inline: true }
					)
					.setTimestamp()
					.setFooter({ text: `App ID: ${appid}` });

				if (game.metacritic) {
					embed.addFields({
						name: '⭐ Metacritic',
						value: `${game.metacritic.score}/100`,
						inline: true
					});
				}

				return interaction.editReply({ embeds: [embed] });
			}

		} catch (error) {
			console.error('Error in /game command:', error);
			return interaction.editReply('❌ Có lỗi xảy ra khi lấy dữ liệu từ Steam. Vui lòng thử lại sau.');
		}
	},
};
