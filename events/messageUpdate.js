const { Events, EmbedBuilder } = require('discord.js');
const logManager = require('../utils/logManager');

module.exports = {
	name: Events.MessageUpdate,
	async execute(oldMessage, newMessage) {
		if (newMessage.author?.bot) return; // Ignore bots
		if (oldMessage.content === newMessage.content) return; // Ignore embed updates/link previews

		try {
			const logChannelId = logManager.getLogChannel(newMessage.guild.id);
			if (!logChannelId) return;

			const logChannel = newMessage.guild.channels.cache.get(logChannelId);
			if (!logChannel) return;

			const oldContent = oldMessage.content ? oldMessage.content.substring(0, 1000) : '[Không rõ/Rỗng]';
			const newContent = newMessage.content ? newMessage.content.substring(0, 1000) : '[Rỗng]';

			const embed = new EmbedBuilder()
				.setColor('#FFA500') // Orange
				.setAuthor({ name: newMessage.author.tag, iconURL: newMessage.author.displayAvatarURL() })
				.setDescription(`**✏️ Tin nhắn được chỉnh sửa trong ${newMessage.channel}** [Jump to Message](${newMessage.url})`)
				.addFields(
					{ name: 'Trước', value: oldContent },
					{ name: 'Sau', value: newContent }
				)
				.setFooter({ text: `User ID: ${newMessage.author.id} | Message ID: ${newMessage.id}` })
				.setTimestamp();

			await logChannel.send({ embeds: [embed] });
		} catch (error) {
			console.error('Lỗi trong event messageUpdate:', error);
		}
	},
};
