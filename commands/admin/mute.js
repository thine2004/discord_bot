const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('mute')
		.setDescription('Mute một thành viên')
		.addUserOption(option =>
			option.setName('user')
				.setDescription('Thành viên cần mute')
				.setRequired(true))
		.addIntegerOption(option =>
			option.setName('thoi-gian')
				.setDescription('Thời gian mute (phút)')
				.setRequired(true)
				.setMinValue(1)
				.setMaxValue(40320)) // 28 ngày
		.addStringOption(option =>
			option.setName('lido')
				.setDescription('Lý do mute'))
		.setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
		.setDMPermission(false),
	async execute(interaction) {
		const target = interaction.options.getUser('user');
		const duration = interaction.options.getInteger('thoi-gian');
		const reason = interaction.options.getString('lido') || 'Không có lý do';
		const member = interaction.guild.members.cache.get(target.id);

		// Kiểm tra quyền của bot
		if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ModerateMembers)) {
			return interaction.reply({ content: '❌ Bot không có quyền mute thành viên!', ephemeral: true });
		}

		// Kiểm tra quyền của user
		if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
			return interaction.reply({ content: '❌ Bạn không có quyền mute thành viên!', ephemeral: true });
		}

		// Không thể mute chính mình
		if (target.id === interaction.user.id) {
			return interaction.reply({ content: '❌ Bạn không thể mute chính mình!', ephemeral: true });
		}

		// Không thể mute owner
		if (target.id === interaction.guild.ownerId) {
			return interaction.reply({ content: '❌ Không thể mute chủ server!', ephemeral: true });
		}

		// Kiểm tra member có trong server không
		if (!member) {
			return interaction.reply({ content: '❌ Không tìm thấy thành viên này trong server!', ephemeral: true });
		}

		// Kiểm tra role hierarchy
		if (member.roles.highest.position >= interaction.member.roles.highest.position) {
			return interaction.reply({ content: '❌ Bạn không thể mute người có vai trò cao hơn hoặc bằng bạn!', ephemeral: true });
		}

		if (member.roles.highest.position >= interaction.guild.members.me.roles.highest.position) {
			return interaction.reply({ content: '❌ Bot không thể mute người có vai trò cao hơn hoặc bằng bot!', ephemeral: true });
		}

		try {
			// Mute member (sử dụng timeout)
			await member.timeout(duration * 60 * 1000, `${reason} | Bởi: ${interaction.user.tag}`);

			// Tính thời gian kết thúc
			const endTime = Math.floor((Date.now() + (duration * 60 * 1000)) / 1000);

			const embed = new EmbedBuilder()
				.setColor('#FF9900')
				.setTitle('🔇 Mute Thành Viên')
				.addFields(
					{ name: '👤 Thành viên', value: `${target.tag}`, inline: true },
					{ name: '⏱️ Thời gian', value: `${duration} phút`, inline: true },
					{ name: '⏰ Kết thúc', value: `<t:${endTime}:R>`, inline: true },
					{ name: '📝 Lý do', value: reason, inline: false },
					{ name: '👮 Admin', value: interaction.user.tag, inline: false }
				)
				.setTimestamp();

			return interaction.reply({ embeds: [embed] });
		} catch (error) {
			console.error(error);
			return interaction.reply({ content: '❌ Có lỗi xảy ra khi mute thành viên!', ephemeral: true });
		}
	},
};
