const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const logManager = require('../../utils/logManager');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('setlog')
		.setDescription('Thiết lập kênh ghi log (tin nhắn bị xóa, sửa, v.v.)')
		.addChannelOption(option =>
			option.setName('channel')
				.setDescription('Kênh log (để trống để tắt)')
				.addChannelTypes(ChannelType.GuildText))
		.setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
	async execute(interaction) {
		const channel = interaction.options.getChannel('channel');

		if (channel) {
			logManager.setLogChannel(interaction.guildId, channel.id);
			return interaction.reply(`✅ Đã thiết lập kênh log tại ${channel}!`);
		} else {
			// Nếu không truyen channel, co the xoa log channel
			logManager.setLogChannel(interaction.guildId, null);
			return interaction.reply('🚫 Đã tắt tính năng ghi log.');
		}
	},
};
