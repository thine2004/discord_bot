const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const giveawayManager = require('../../utils/giveawayManager');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('giveaway')
		.setDescription('Quản lý hệ thống Giveaway')
		.addSubcommand(subcommand =>
			subcommand.setName('start')
				.setDescription('Bắt đầu một giveaway mới')
				.addStringOption(option => option.setName('duration').setDescription('Thời gian (VD: 10m, 1h, 2d)').setRequired(true))
				.addIntegerOption(option => option.setName('winners').setDescription('Số người thắng').setRequired(true))
				.addStringOption(option => option.setName('prize').setDescription('Phần thưởng').setRequired(true)))
		.addSubcommand(subcommand =>
			subcommand.setName('end')
				.setDescription('Kết thúc sớm giveaway')
				.addStringOption(option => option.setName('message_id').setDescription('ID tin nhắn giveaway').setRequired(true)))
		.addSubcommand(subcommand =>
			subcommand.setName('reroll')
				.setDescription('Chọn lại người thắng')
				.addStringOption(option => option.setName('message_id').setDescription('ID tin nhắn giveaway').setRequired(true)))
		.setDefaultMemberPermissions(PermissionFlagsBits.ManageEvents), 

	async execute(interaction) {
		const subcommand = interaction.options.getSubcommand();

		if (subcommand === 'start') {
			const durationStr = interaction.options.getString('duration');
			const winners = interaction.options.getInteger('winners');
			const prize = interaction.options.getString('prize');

			// Parse duration
			const match = durationStr.match(/^(\d+)([smhd])$/);
			if (!match) {
				return interaction.reply({ content: '❌ Định dạng thời gian không hợp lệ! VD: 10m, 1h, 2d.', ephemeral: true });
			}

			const value = parseInt(match[1]);
			const unit = match[2];
			let ms = 0;

			if (unit === 's') ms = value * 1000;
			else if (unit === 'm') ms = value * 60 * 1000;
			else if (unit === 'h') ms = value * 60 * 60 * 1000;
			else if (unit === 'd') ms = value * 24 * 60 * 60 * 1000;

			await giveawayManager.create(interaction, ms, winners, prize);
			
			// Không reply bằng message ẩn để mọi người thấy command đã chạy, hoặc reply ẩn tuỳ ý
			// Ở đây manager.create return message object, nhưng logic trong đó đã gửi message giveaway.
			// Mình chỉ cần confirm cho người chạy lệnh.
			return interaction.reply({ content: `✅ Giveaway **${prize}** đã được tạo thành công!`, ephemeral: true });
		}

		if (subcommand === 'end') {
			const messageId = interaction.options.getString('message_id');
			const result = await giveawayManager.end(interaction.client, messageId);
			if (result === false) {
				return interaction.reply({ content: '❌ Không tìm thấy giveaway hoặc đã kết thúc!', ephemeral: true });
			}
			// Hàm end trong manager sẽ tự động edit message.
			return interaction.reply({ content: '✅ Đã kết thúc giveaway!', ephemeral: true });
		}

		if (subcommand === 'reroll') {
			const messageId = interaction.options.getString('message_id');
			const result = await giveawayManager.reroll(interaction.client, messageId);
			return interaction.reply({ content: result, ephemeral: true });
		}
	},
};
