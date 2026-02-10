const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('reactionrole')
		.setDescription('Tạo panel nhận role bằng nút (Tối đa 5 roles)')
		.addStringOption(option => option.setName('title').setDescription('Tiêu đề panel').setRequired(true))
		.addRoleOption(option => option.setName('role1').setDescription('Role 1').setRequired(true))
		.addStringOption(option => option.setName('label1').setDescription('Tên nút 1').setRequired(true))
		.addRoleOption(option => option.setName('role2').setDescription('Role 2'))
		.addStringOption(option => option.setName('label2').setDescription('Tên nút 2'))
		.addRoleOption(option => option.setName('role3').setDescription('Role 3'))
		.addStringOption(option => option.setName('label3').setDescription('Tên nút 3'))
		.addRoleOption(option => option.setName('role4').setDescription('Role 4'))
		.addStringOption(option => option.setName('label4').setDescription('Tên nút 4'))
		.addRoleOption(option => option.setName('role5').setDescription('Role 5'))
		.addStringOption(option => option.setName('label5').setDescription('Tên nút 5'))
		.setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
	async execute(interaction) {
		const title = interaction.options.getString('title');
		const roles = [];

		for (let i = 1; i <= 5; i++) {
			const role = interaction.options.getRole(`role${i}`);
			const label = interaction.options.getString(`label${i}`);
			if (role && label) {
				roles.push({ role, label });
			}
		}

		if (roles.length === 0) {
			return interaction.reply({ content: '❌ Cần ít nhất 1 role & label!', ephemeral: true });
		}

		const embed = new EmbedBuilder()
			.setTitle(title)
			.setDescription('👇 Nhấn vào nút bên dưới để nhận hoặc bỏ role:')
			.setColor('Random');

		const row = new ActionRowBuilder();

		roles.forEach((r) => {
			row.addComponents(
				new ButtonBuilder()
					.setCustomId(`ReactionRole_${r.role.id}`) // ID chua role ID
					.setLabel(r.label)
					.setStyle(ButtonStyle.Primary)
			);
		});

		// Check bot permission
		const botMember = interaction.guild.members.me;
		if (roles.some(r => r.role.position >= botMember.roles.highest.position)) {
			return interaction.reply({ content: '⚠️ Một số role có vị trí cao hơn role của bot, bot sẽ không thể add được!', ephemeral: true });
		}

		await interaction.channel.send({ embeds: [embed], components: [row] });
		return interaction.reply({ content: '✅ Đã tạo Reaction Role panel thành công!', ephemeral: true });
	},
};
