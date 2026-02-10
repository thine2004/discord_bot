const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ComponentType } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('help')
		.setDescription('Xem danh sách lệnh và hướng dẫn sử dụng'),
	async execute(interaction) {
		const commandsPath = path.join(__dirname, '../');
		const commandFolders = fs.readdirSync(commandsPath).filter(folder => fs.statSync(path.join(commandsPath, folder)).isDirectory());

		const categories = {
			'admin': '🛡️ Admin & Moderation',
			'economy': '💰 Economy & Games',
			'games': '🎮 Mini Games',
			'moderation': '📝 Log & Config',
			'ultility': '⚙️ Utility & Info'
		};

		const commandsData = {};

		for (const folder of commandFolders) {
			const folderPath = path.join(commandsPath, folder);
			const commandFiles = fs.readdirSync(folderPath).filter(file => file.endsWith('.js'));
			
			const categoryName = categories[folder] || folder;
			commandsData[categoryName] = [];

			for (const file of commandFiles) {
				const command = require(path.join(folderPath, file));
				if (command.data) {
					commandsData[categoryName].push({
						name: command.data.name,
						description: command.data.description
					});
				}
			}
		}

		// Tạo Select Menu
		const selectMenu = new StringSelectMenuBuilder()
			.setCustomId('help_select')
			.setPlaceholder('Chọn danh mục lệnh...')
			.addOptions(
				Object.keys(commandsData).map(category => ({
					label: category,
					description: `Xem các lệnh trong mục ${category}`,
					value: category,
					emoji: category.split(' ')[0] // Lấy emoji đầu tiên
				}))
			);

		const row = new ActionRowBuilder().addComponents(selectMenu);

		const embed = new EmbedBuilder()
			.setColor('#00FFFF')
			.setTitle('🤖 Bot Help Menu')
			.setDescription(`Chào mừng **${interaction.user.username}**! Dưới đây là danh sách các lệnh của bot.\n\n👉 **Hãy chọn một danh mục từ menu bên dưới để xem chi tiết.**`)
			.setThumbnail(interaction.client.user.displayAvatarURL())
			.addFields({ name: '🌐 Tổng số lệnh', value: `${interaction.client.commands.size} lệnh` })
			.setTimestamp();

		const response = await interaction.reply({ 
			embeds: [embed], 
			components: [row],
			fetchReply: true 
		});

		const collector = response.createMessageComponentCollector({ 
			componentType: ComponentType.StringSelect, 
			time: 60000 
		});

		collector.on('collect', async i => {
			if (i.user.id !== interaction.user.id) {
				return i.reply({ content: '❌ Menu này không phải của bạn!', ephemeral: true });
			}

			const selectedCategory = i.values[0];
			const commands = commandsData[selectedCategory];

			const categoryEmbed = new EmbedBuilder()
				.setColor('#00AAFF')
				.setTitle(`${selectedCategory}`)
				.setDescription(`Danh sách lệnh trong mục **${selectedCategory}**:`)
				.setTimestamp();

			commands.forEach(cmd => {
				categoryEmbed.addFields({ 
					name: `\`/${cmd.name}\``, 
					value: cmd.description || 'Không có mô tả', 
					inline: true 
				});
			});

			await i.update({ embeds: [categoryEmbed], components: [row] });
		});

		collector.on('end', () => {
			// Disable select menu after timeout
			const disabledRow = new ActionRowBuilder().addComponents(
				selectMenu.setDisabled(true).setPlaceholder('Hết hạn sử dụng')
			);
			interaction.editReply({ components: [disabledRow] }).catch(() => {});
		});
	},
};
