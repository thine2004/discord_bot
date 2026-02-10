const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const roleManager = require('../../utils/roleManager');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('autorole')
		.setDescription('Thiết lập role tự động cho thành viên mới')
		.addRoleOption(option =>
			option.setName('role')
				.setDescription('Role tự động (để trống để tắt)'))
		.setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
	async execute(interaction) {
		const role = interaction.options.getRole('role');

		if (role) {
			if (role.position >= interaction.guild.members.me.roles.highest.position) {
				return interaction.reply({ content: '❌ Role này cao hơn role của bot, không thể set!', ephemeral: true });
			}
			
			roleManager.setAutoRole(interaction.guildId, role.id);
			return interaction.reply(`✅ Đã thiết lập Auto-Role: **${role.name}**`);
		} else {
			roleManager.setAutoRole(interaction.guildId, null);
			return interaction.reply('🚫 Đã tắt tính năng Auto-Role.');
		}
	},
};
