const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('unban')
		.setDescription('Unban một thành viên')
		.addStringOption(option =>
			option.setName('userid')
				.setDescription('ID của thành viên cần unban')
				.setRequired(true))
		.addStringOption(option =>
			option.setName('lido')
				.setDescription('Lý do unban'))
		.setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
		.setDMPermission(false),
	async execute(interaction) {
		const userId = interaction.options.getString('userid');
		const reason = interaction.options.getString('lido') || 'Không có lý do';

		// Kiểm tra quyền
		if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.BanMembers)) {
			return interaction.reply({ content: '❌ Bot không có quyền unban thành viên!', ephemeral: true });
		}

		if (!interaction.member.permissions.has(PermissionFlagsBits.BanMembers)) {
			return interaction.reply({ content: '❌ Bạn không có quyền unban thành viên!', ephemeral: true });
		}

		try {
			// Kiểm tra xem user có bị ban không
			const bans = await interaction.guild.bans.fetch();
			const bannedUser = bans.get(userId);

			if (!bannedUser) {
				return interaction.reply({ content: '❌ Không tìm thấy user này trong danh sách ban!', ephemeral: true });
			}

			// Unban
			await interaction.guild.members.unban(userId, `${reason} | Bởi: ${interaction.user.tag}`);

			return interaction.reply({
				content: `✅ Đã unban **${bannedUser.user.tag}** (${userId})\n**Lý do:** ${reason}\n**Bởi:** ${interaction.user.tag}`
			});
		} catch (error) {
			console.error(error);
			return interaction.reply({ content: '❌ Có lỗi xảy ra! Hãy kiểm tra lại User ID.', ephemeral: true });
		}
	},
};
