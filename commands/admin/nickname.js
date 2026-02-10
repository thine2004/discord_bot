const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('nickname')
		.setDescription('Đổi nickname của một thành viên')
		.addUserOption(option =>
			option.setName('user')
				.setDescription('Thành viên cần đổi nickname')
				.setRequired(true))
		.addStringOption(option =>
			option.setName('ten-moi')
				.setDescription('Nickname mới (để trống để reset)')
				.setMaxLength(32))
		.setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames)
		.setDMPermission(false),
	async execute(interaction) {
		const target = interaction.options.getUser('user');
		const newNickname = interaction.options.getString('ten-moi');
		const member = interaction.guild.members.cache.get(target.id);

		// Kiểm tra quyền của bot
		if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageNicknames)) {
			return interaction.reply({ content: '❌ Bot không có quyền đổi nickname!', ephemeral: true });
		}

		// Kiểm tra quyền của user
		if (!interaction.member.permissions.has(PermissionFlagsBits.ManageNicknames)) {
			return interaction.reply({ content: '❌ Bạn không có quyền đổi nickname!', ephemeral: true });
		}

		// Kiểm tra member có trong server không
		if (!member) {
			return interaction.reply({ content: '❌ Không tìm thấy thành viên này trong server!', ephemeral: true });
		}

		// Không thể đổi nickname của owner
		if (target.id === interaction.guild.ownerId) {
			return interaction.reply({ content: '❌ Không thể đổi nickname của chủ server!', ephemeral: true });
		}

		// Kiểm tra role hierarchy
		if (member.roles.highest.position >= interaction.member.roles.highest.position && target.id !== interaction.user.id) {
			return interaction.reply({ content: '❌ Bạn không thể đổi nickname của người có vai trò cao hơn hoặc bằng bạn!', ephemeral: true });
		}

		if (member.roles.highest.position >= interaction.guild.members.me.roles.highest.position) {
			return interaction.reply({ content: '❌ Bot không thể đổi nickname của người có vai trò cao hơn hoặc bằng bot!', ephemeral: true });
		}

		try {
			const oldNickname = member.nickname || target.username;
			await member.setNickname(newNickname);

			if (newNickname) {
				return interaction.reply({
					content: `✅ Đã đổi nickname của **${target.tag}**\n**Cũ:** ${oldNickname}\n**Mới:** ${newNickname}\n**Bởi:** ${interaction.user.tag}`
				});
			} else {
				return interaction.reply({
					content: `✅ Đã reset nickname của **${target.tag}** về tên gốc: **${target.username}**\n**Bởi:** ${interaction.user.tag}`
				});
			}
		} catch (error) {
			console.error(error);
			return interaction.reply({ content: '❌ Có lỗi xảy ra khi đổi nickname!', ephemeral: true });
		}
	},
};
