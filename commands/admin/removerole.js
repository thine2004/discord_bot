const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('removerole')
		.setDescription('Xóa role của một thành viên')
		.addUserOption(option =>
			option.setName('user')
				.setDescription('Thành viên cần xóa role')
				.setRequired(true))
		.addRoleOption(option =>
			option.setName('role')
				.setDescription('Role cần xóa')
				.setRequired(true))
		.addStringOption(option =>
			option.setName('lido')
				.setDescription('Lý do xóa role'))
		.setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
		.setDMPermission(false),
	async execute(interaction) {
		const target = interaction.options.getUser('user');
		const role = interaction.options.getRole('role');
		const reason = interaction.options.getString('lido') || 'Không có lý do';
		const member = interaction.guild.members.cache.get(target.id);

		// Kiểm tra quyền của bot
		if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageRoles)) {
			return interaction.reply({ content: '❌ Bot không có quyền quản lý roles!', ephemeral: true });
		}

		// Kiểm tra quyền của user
		if (!interaction.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
			return interaction.reply({ content: '❌ Bạn không có quyền quản lý roles!', ephemeral: true });
		}

		// Kiểm tra member có trong server không
		if (!member) {
			return interaction.reply({ content: '❌ Không tìm thấy thành viên này trong server!', ephemeral: true });
		}

		// Không thể xóa role @everyone
		if (role.id === interaction.guild.id) {
			return interaction.reply({ content: '❌ Không thể xóa role @everyone!', ephemeral: true });
		}

		// Kiểm tra role hierarchy
		if (role.position >= interaction.member.roles.highest.position) {
			return interaction.reply({ content: '❌ Bạn không thể xóa role cao hơn hoặc bằng role cao nhất của bạn!', ephemeral: true });
		}

		if (role.position >= interaction.guild.members.me.roles.highest.position) {
			return interaction.reply({ content: '❌ Bot không thể xóa role cao hơn hoặc bằng role cao nhất của bot!', ephemeral: true });
		}

		// Kiểm tra member có role này không
		if (!member.roles.cache.has(role.id)) {
			return interaction.reply({ content: `❌ **${target.tag}** không có role ${role}!`, ephemeral: true });
		}

		try {
			await member.roles.remove(role, `${reason} | Bởi: ${interaction.user.tag}`);

			return interaction.reply({
				content: `✅ Đã xóa role ${role} của **${target.tag}**\n**Lý do:** ${reason}\n**Bởi:** ${interaction.user.tag}`
			});
		} catch (error) {
			console.error(error);
			return interaction.reply({ content: '❌ Có lỗi xảy ra khi xóa role!', ephemeral: true });
		}
	},
};
