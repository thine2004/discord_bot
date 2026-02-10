const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('ban')
		.setDescription('Ban một thành viên khỏi server')
		.addUserOption(option =>
			option.setName('user')
				.setDescription('Thành viên cần ban')
				.setRequired(true))
		.addStringOption(option =>
			option.setName('lido')
				.setDescription('Lý do ban'))
		.addIntegerOption(option =>
			option.setName('xoa-tin-nhan')
				.setDescription('Xóa tin nhắn trong bao nhiêu ngày (0-7)')
				.setMinValue(0)
				.setMaxValue(7))
		.setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
		.setDMPermission(false),
	async execute(interaction) {
		const target = interaction.options.getUser('user');
		const reason = interaction.options.getString('lido') || 'Không có lý do';
		const deleteMessageDays = interaction.options.getInteger('xoa-tin-nhan') || 0;
		const member = interaction.guild.members.cache.get(target.id);

		// Kiểm tra quyền của bot
		if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.BanMembers)) {
			return interaction.reply({ content: '❌ Bot không có quyền ban thành viên!', ephemeral: true });
		}

		// Kiểm tra quyền của user
		if (!interaction.member.permissions.has(PermissionFlagsBits.BanMembers)) {
			return interaction.reply({ content: '❌ Bạn không có quyền ban thành viên!', ephemeral: true });
		}

		// Không thể ban chính mình
		if (target.id === interaction.user.id) {
			return interaction.reply({ content: '❌ Bạn không thể ban chính mình!', ephemeral: true });
		}

		// Không thể ban owner
		if (target.id === interaction.guild.ownerId) {
			return interaction.reply({ content: '❌ Không thể ban chủ server!', ephemeral: true });
		}

		// Kiểm tra role hierarchy (nếu member còn trong server)
		if (member) {
			if (member.roles.highest.position >= interaction.member.roles.highest.position) {
				return interaction.reply({ content: '❌ Bạn không thể ban người có vai trò cao hơn hoặc bằng bạn!', ephemeral: true });
			}

			if (member.roles.highest.position >= interaction.guild.members.me.roles.highest.position) {
				return interaction.reply({ content: '❌ Bot không thể ban người có vai trò cao hơn hoặc bằng bot!', ephemeral: true });
			}

			if (!member.bannable) {
				return interaction.reply({ content: '❌ Không thể ban thành viên này!', ephemeral: true });
			}
		}

		// Ban member
		try {
			await interaction.guild.members.ban(target, {
				reason: `${reason} | Bởi: ${interaction.user.tag}`,
				deleteMessageSeconds: deleteMessageDays * 24 * 60 * 60
			});

			let message = `✅ Đã ban **${target.tag}**\n**Lý do:** ${reason}\n**Bởi:** ${interaction.user.tag}`;
			if (deleteMessageDays > 0) {
				message += `\n**Xóa tin nhắn:** ${deleteMessageDays} ngày`;
			}

			return interaction.reply({ content: message });
		} catch (error) {
			console.error(error);
			return interaction.reply({ content: '❌ Có lỗi xảy ra khi ban thành viên!', ephemeral: true });
		}
	},
};
