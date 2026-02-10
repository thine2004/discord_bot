const { Events } = require('discord.js');

module.exports = {
	name: Events.InteractionCreate,
	async execute(interaction) {
		// Handle Slash Commands
		if (interaction.isChatInputCommand()) {
			const command = interaction.client.commands.get(interaction.commandName);

			if (!command) {
				console.error(`No command matching ${interaction.commandName} was found.`);
				return;
			}

			try {
				await command.execute(interaction);
			} catch (error) {
				console.error(`Error executing ${interaction.commandName}`);
				console.error(error);
				if (interaction.replied || interaction.deferred) {
					await interaction.followUp({
						content: 'There was an error while executing this command!',
						ephemeral: true,
					});
				} else {
					await interaction.reply({
						content: 'There was an error while executing this command!',
						ephemeral: true,
					});
				}
			}
		} 
		// Handle Button Interactions (Reaction Roles, Blackjack, etc.)
		else if (interaction.isButton()) {
			// Reaction Role Handler
			if (interaction.customId.startsWith('ReactionRole_')) {
				const roleId = interaction.customId.split('_')[1];
				const role = interaction.guild.roles.cache.get(roleId);
				const member = interaction.member;

				if (!role) {
					return interaction.reply({
						content: '❌ Role không tồn tại hoặc đã bị xóa!',
						ephemeral: true,
					});
				}

				try {
					if (member.roles.cache.has(roleId)) {
						await member.roles.remove(role);
						return interaction.reply({
							content: `✅ Đã xóa role **${role.name}**!`,
							ephemeral: true,
						});
					} else {
						await member.roles.add(role);
						return interaction.reply({
							content: `✅ Đã thêm role **${role.name}**!`,
							ephemeral: true,
						});
					}
				} catch (error) {
					console.error('Error in reaction role:', error);
					return interaction.reply({
						content: '❌ Bot không có quyền quản lý role này (hãy kiểm tra role hierarchy)!',
						ephemeral: true,
					});
				}
			}

			// 🎫 TICKET SYSTEM HANDLER
			if (interaction.customId === 'ticket_create') {
				// Check existing ticket
				const existingTicket = interaction.guild.channels.cache.find(c => c.name === `ticket-${interaction.user.username.toLowerCase().replace(/[^a-z0-9]/g, '')}`);
				if (existingTicket) {
					return interaction.reply({ content: `🚫 Bạn đang có một vé hỗ trợ chưa đóng: ${existingTicket}`, ephemeral: true });
				}

				try {
					const { ChannelType, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
					
					// Create private channel
					const ticketChannel = await interaction.guild.channels.create({
						name: `ticket-${interaction.user.username}`,
						type: ChannelType.GuildText,
						parent: interaction.channel.parent, // Create in same category if possible
						permissionOverwrites: [
							{
								id: interaction.guild.id,
								deny: [PermissionFlagsBits.ViewChannel],
							},
							{
								id: interaction.user.id,
								allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.AttachFiles],
							},
							{
								id: interaction.client.user.id,
								allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages],
							}
							// Add Moderator Role here if needed
						],
					});

					const embed = new EmbedBuilder()
						.setTitle(`🎫 Vé Hỗ Trợ của ${interaction.user.username}`)
						.setDescription('Xin chào! Vui lòng mô tả vấn đề của bạn để đội ngũ Admin hỗ trợ nhanh nhất.\n\nNhấn nút **"🔒 Đóng Vé"** khi vấn đề đã được giải quyết.')
						.setColor('Green');

					const row = new ActionRowBuilder()
						.addComponents(
							new ButtonBuilder()
								.setCustomId('ticket_close')
								.setLabel('🔒 Đóng Vé')
								.setStyle(ButtonStyle.Danger)
						);

					await ticketChannel.send({ content: `${interaction.user}`, embeds: [embed], components: [row] });
					
					return interaction.reply({ content: `✅ Vé hỗ trợ đã được tạo tại ${ticketChannel}`, ephemeral: true });

				} catch (error) {
					console.error('Error creating ticket:', error);
					return interaction.reply({ content: '❌ Có lỗi khi tạo vé! Vui lòng kiểm tra quyền của Bot.', ephemeral: true });
				}
			}

			if (interaction.customId === 'ticket_close') {
				const { EmbedBuilder } = require('discord.js');
				if (!interaction.channel.name.startsWith('ticket-')) {
					return interaction.reply({ content: '❌ Lệnh này chỉ dùng trong kênh ticket!', ephemeral: true });
				}
				
				const embed = new EmbedBuilder()
					.setDescription('🔒 Vé sẽ bị xóa sau **5 giây**...')
					.setColor('Red');
				
				await interaction.reply({ embeds: [embed] });
				
				setTimeout(() => {
					interaction.channel.delete().catch(() => {});
				}, 5000);
			}
		}
	},
};
