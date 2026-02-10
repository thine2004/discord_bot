const { AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage, registerFont } = require('canvas');

module.exports = {
	name: 'guildMemberRemove',
	async execute(member) {
		// Channel ID để gửi leave message (thay đổi theo server của bạn)
		const leaveChannelId = '1470750393486147695';
		const leaveChannel = member.guild.channels.cache.get(leaveChannelId);

		if (!leaveChannel) {
			console.log('Leave channel not found!');
			return;
		}

		try {
			// Tạo canvas
			const canvas = createCanvas(800, 300);
			const ctx = canvas.getContext('2d');

			// Background gradient
			const gradient = ctx.createLinearGradient(0, 0, 800, 300);
			gradient.addColorStop(0, '#7F00FF');
			gradient.addColorStop(1, '#E100FF');
			ctx.fillStyle = gradient;
			ctx.fillRect(0, 0, 800, 300);

			// Overlay semi-transparent
			ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
			ctx.fillRect(0, 0, 800, 300);

			// Avatar
			const avatarURL = member.user.displayAvatarURL({ extension: 'png', size: 256 });
			const avatar = await loadImage(avatarURL);
			
			// Draw circular avatar
			ctx.save();
			ctx.beginPath();
			ctx.arc(150, 150, 80, 0, Math.PI * 2);
			ctx.closePath();
			ctx.clip();
			ctx.drawImage(avatar, 70, 70, 160, 160);
			ctx.restore();

			// Avatar border
			ctx.strokeStyle = '#FFFFFF';
			ctx.lineWidth = 5;
			ctx.beginPath();
			ctx.arc(150, 150, 80, 0, Math.PI * 2);
			ctx.stroke();

			// Text
			ctx.fillStyle = '#FFFFFF';
			ctx.font = 'bold 36px Arial';
			ctx.fillText('Tạm biệt!', 270, 100);

			ctx.font = 'bold 28px Arial';
			const displayName = member.user.displayName || member.user.username;
			ctx.fillText(displayName, 270, 150);

			ctx.font = '24px Arial';
			ctx.fillStyle = '#CCCCCC';
			ctx.fillText(`@${member.user.username}`, 270, 185);

			ctx.font = '20px Arial';
			ctx.fillText(`Hiện còn ${member.guild.memberCount} thành viên`, 270, 230);

			// Export
			const attachment = new AttachmentBuilder(canvas.toBuffer(), { name: 'leave.png' });

			// Gửi leave message
			await leaveChannel.send({
				content: `👋 **${member.user.tag}** đã rời khỏi server.`,
				files: [attachment]
			});

		} catch (error) {
			console.error('Error creating leave card:', error);
			// Fallback: gửi message đơn giản nếu có lỗi
			try {
				await leaveChannel.send(`👋 **${member.user.tag}** đã rời khỏi server.`);
			} catch (e) {
				console.error('Error sending fallback leave message:', e);
			}
		}
	},
};
