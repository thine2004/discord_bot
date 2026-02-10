const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('unmute')
		.setDescription('Unmute một thành viên')
		.addUserOption(option =>
			option.setName('user')
				.setDescription('Thành viên cần unmute')
				.setRequired(true))
		.addStringOption(option =>
			option.setName('lido')
				.setDescription('Lý do unmute'))
		.setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
		.setDMPermission(false),
	async execute(interaction) {
		const target = interaction.options.getUser('user');
		const reason = interaction.options.getString('lido') || 'Không có lý do';
		const member = interaction.guild.members.cache.get(target.id);

		// Kiểm tra quyền
		if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ModerateMembers)) {
			return interaction.reply({ content: '❌ Bot không có quyền unmute thành viên!', ephemeral: true });
		}

		if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
			return interaction.reply({ content: '❌ Bạn không có quyền unmute thành viên!', ephemeral: true });
		}

		// Kiểm tra member có trong server không
		if (!member) {
			return interaction.reply({ content: '❌ Không tìm thấy thành viên này trong server!', ephemeral: true });
		}

		// Kiểm tra member có bị mute không
		if (!member.isCommunicationDisabled()) {
			return interaction.reply({ content: '❌ Thành viên này không bị mute!', ephemeral: true });
		}

		try {
			await member.timeout(null, `${reason} | Bởi: ${interaction.user.tag}`);

			return interaction.reply({
				content: `✅ Đã unmute **${target.tag}**\n**Lý do:** ${reason}\n**Bởi:** ${interaction.user.tag}`
			});
		} catch (error) {
			console.error(error);
			return interaction.reply({ content: '❌ Có lỗi xảy ra khi unmute thành viên!', ephemeral: true });
		}
	},
};
