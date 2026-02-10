const { AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage } = require('canvas');

module.exports = {
	name: 'guildMemberAdd',
	async execute(member) {
		// Channel ID để gửi welcome message (thay đổi theo server của bạn)
		const welcomeChannelId = '1470712957469065282';
		const welcomeChannel = member.guild.channels.cache.get(welcomeChannelId);

		if (!welcomeChannel) {
			console.log('Welcome channel not found!');
			return;
		}

		try {
			// Tạo canvas
			const canvas = createCanvas(800, 300);
			const ctx = canvas.getContext('2d');

			// Background gradient (xanh lá cho welcome)
			const gradient = ctx.createLinearGradient(0, 0, 800, 300);
			gradient.addColorStop(0, '#00D4FF');
			gradient.addColorStop(1, '#00FF88');
			ctx.fillStyle = gradient;
			ctx.fillRect(0, 0, 800, 300);

			// Overlay semi-transparent
			ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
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
			ctx.fillText('Chào mừng!', 270, 90);

			ctx.font = 'bold 28px Arial';
			const displayName = member.user.displayName || member.user.username;
			ctx.fillText(displayName, 270, 140);

			ctx.font = '24px Arial';
			ctx.fillStyle = '#F0F0F0';
			ctx.fillText(`@${member.user.username}`, 270, 175);

			ctx.font = '22px Arial';
			ctx.fillStyle = '#FFFFFF';
			ctx.fillText(`🎉 Thành viên thứ #${member.guild.memberCount}`, 270, 220);

			// Export
			const attachment = new AttachmentBuilder(canvas.toBuffer(), { name: 'welcome.png' });

			// Gửi welcome message
			await welcomeChannel.send({
				content: `🎉 Chào mừng ${member} đến với **${member.guild.name}**! 🎊`,
				files: [attachment]
			});

		} catch (error) {
			console.error('Error creating welcome card:', error);
			// Fallback: gửi message đơn giản nếu có lỗi
			try {
				await welcomeChannel.send(`🎉 Chào mừng ${member} đến với **${member.guild.name}**!`);
			} catch (e) {
				console.error('Error sending fallback welcome message:', e);
			}
		}

		// Auto-Role Logic
		const roleManager = require('../utils/roleManager');
		const autoRoleId = roleManager.getAutoRole(member.guild.id);
		if (autoRoleId) {
			try {
				const role = member.guild.roles.cache.get(autoRoleId);
				if (role) {
					await member.roles.add(role);
					console.log(`[AutoRole] Added ${role.name} to ${member.user.tag}`);
				}
			} catch (err) {
				console.error('[AutoRole] Failed:', err);
			}
		}
	},
};
