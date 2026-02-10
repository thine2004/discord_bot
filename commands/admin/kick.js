const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('kick')
		.setDescription('Kick một thành viên khỏi server')
		.addUserOption(option =>
			option.setName('user')
				.setDescription('Thành viên cần kick')
				.setRequired(true))
		.addStringOption(option =>
			option.setName('lido')
				.setDescription('Lý do kick'))
		.setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
		.setDMPermission(false),
	async execute(interaction) {
		const target = interaction.options.getUser('user');
		const reason = interaction.options.getString('lido') || 'Không có lý do';
		const member = interaction.guild.members.cache.get(target.id);

		// Kiểm tra quyền của bot
		if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.KickMembers)) {
			return interaction.reply({ content: '❌ Bot không có quyền kick thành viên!', ephemeral: true });
		}

		// Kiểm tra quyền của user
		if (!interaction.member.permissions.has(PermissionFlagsBits.KickMembers)) {
			return interaction.reply({ content: '❌ Bạn không có quyền kick thành viên!', ephemeral: true });
		}

		// Không thể kick chính mình
		if (target.id === interaction.user.id) {
			return interaction.reply({ content: '❌ Bạn không thể kick chính mình!', ephemeral: true });
		}

		// Không thể kick owner
		if (target.id === interaction.guild.ownerId) {
			return interaction.reply({ content: '❌ Không thể kick chủ server!', ephemeral: true });
		}

		// Kiểm tra member có trong server không
		if (!member) {
			return interaction.reply({ content: '❌ Không tìm thấy thành viên này trong server!', ephemeral: true });
		}

		// Kiểm tra role hierarchy
		if (member.roles.highest.position >= interaction.member.roles.highest.position) {
			return interaction.reply({ content: '❌ Bạn không thể kick người có vai trò cao hơn hoặc bằng bạn!', ephemeral: true });
		}

		if (member.roles.highest.position >= interaction.guild.members.me.roles.highest.position) {
			return interaction.reply({ content: '❌ Bot không thể kick người có vai trò cao hơn hoặc bằng bot!', ephemeral: true });
		}

		// Không thể kick bot
		if (!member.kickable) {
			return interaction.reply({ content: '❌ Không thể kick thành viên này!', ephemeral: true });
		}

		// Kick member
		try {
			await member.kick(reason);
			return interaction.reply({
				content: `✅ Đã kick **${target.tag}**\n**Lý do:** ${reason}\n**Bởi:** ${interaction.user.tag}`
			});
		} catch (error) {
			console.error(error);
			return interaction.reply({ content: '❌ Có lỗi xảy ra khi kick thành viên!', ephemeral: true });
		}
	},
};
