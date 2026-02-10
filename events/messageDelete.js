const { Events, EmbedBuilder } = require('discord.js');
const logManager = require('../utils/logManager');

module.exports = {
	name: Events.MessageDelete,
	async execute(message) {
		if (message.author?.bot) return; // Ignore bots
		
		try {
			// Check if we have log channel configured
			const logChannelId = logManager.getLogChannel(message.guild.id);
			if (!logChannelId) return;

			const logChannel = message.guild.channels.cache.get(logChannelId);
			if (!logChannel) return;

			const content = message.content ? message.content.substring(0, 1000) : '[Hình ảnh/File đính kèm]';

			const embed = new EmbedBuilder()
				.setColor('#FF0000') // Red
				.setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL() })
				.setDescription(`**🗑️ Tin nhắn bị xóa trong kênh ${message.channel}**`)
				.addFields({ name: 'Nội dung', value: content })
				.setFooter({ text: `User ID: ${message.author.id} | Message ID: ${message.id}` })
				.setTimestamp();

			if (message.attachments.size > 0) {
				const attachment = message.attachments.first();
				if (attachment.contentType && attachment.contentType.startsWith('image/')) {
					embed.setImage(attachment.url);
				} else {
					embed.addFields({ name: 'File đính kèm', value: `[${attachment.name}](${attachment.url})` });
				}
			}

			await logChannel.send({ embeds: [embed] });
		} catch (error) {
			console.error('Lỗi trong event messageDelete:', error);
		}
	},
};
