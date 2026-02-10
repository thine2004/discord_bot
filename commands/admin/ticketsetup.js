const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, ChannelType } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('ticketsetup')
		.setDescription('Thiết lập bảng điều khiển Ticket (Hỗ trợ)')
		.addChannelOption(option => 
			option.setName('channel')
				.setDescription('Kênh để gửi bảng ticket')
				.addChannelTypes(ChannelType.GuildText)
				.setRequired(true))
		.addStringOption(option =>
			option.setName('title')
				.setDescription('Tiêu đề bảng ticket'))
		.setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
	async execute(interaction) {
		const channel = interaction.options.getChannel('channel');
		const title = interaction.options.getString('title') || '📩 Đội Ngũ Hỗ Trợ';

		const embed = new EmbedBuilder()
			.setColor('#2F3136')
			.setTitle(title)
			.setDescription('Cần giúp đỡ? Hãy nhấn vào nút **"Tạo Vé Hỗ Trợ"** bên dưới.\n\nMột kênh riêng tư sẽ được tạo ra giữa bạn và đội ngũ quản trị viên.')
			.setThumbnail('https://cdn-icons-png.flaticon.com/512/4712/4712109.png')
			.setFooter({ text: 'Vui lòng không spam vé hỗ trợ' })
			.setTimestamp();

		const button = new ButtonBuilder()
			.setCustomId('ticket_create')
			.setLabel('Tạo Vé Hỗ Trợ')
			.setEmoji('🎫')
			.setStyle(ButtonStyle.Primary);

		const row = new ActionRowBuilder().addComponents(button);

		await channel.send({ embeds: [embed], components: [row] });
		return interaction.reply({ content: `✅ Đã thiết lập Ticket Panel tại ${channel}!`, ephemeral: true });
	},
};
