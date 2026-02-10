const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('userinfo')
		.setDescription('Xem thông tin chi tiết tài khoản Discord')
		.addUserOption(option =>
			option.setName('nguoidung')
				.setDescription('Người dùng cần xem thông tin (để trống để xem của bạn)')
				.setRequired(false)),
	async execute(interaction) {
		const targetUser = interaction.options.getUser('nguoidung') || interaction.user;
		const member = interaction.guild.members.cache.get(targetUser.id);

		// Tính thời gian tạo tài khoản
		const accountCreated = targetUser.createdAt;
		const accountAge = Math.floor((Date.now() - accountCreated.getTime()) / (1000 * 60 * 60 * 24));
		
		// Tính thời gian join server
		const joinedServer = member?.joinedAt;
		const serverAge = joinedServer ? Math.floor((Date.now() - joinedServer.getTime()) / (1000 * 60 * 60 * 24)) : null;

		// Lấy các vai trò (KHÔNG giới hạn, lấy tất cả)
		const roles = member?.roles.cache
			.filter(role => role.id !== interaction.guild.id) // Loại bỏ @everyone
			.sort((a, b) => b.position - a.position)
			.map(role => role.toString()) || [];

		// Vai trò cao nhất
		const highestRole = member?.roles.highest.id !== interaction.guild.id 
			? member?.roles.highest.toString() 
			: 'Không có';

		// Trạng thái
		const statusMap = {
			online: '🟢 Trực tuyến',
			idle: '🟡 Vắng mặt',
			dnd: '🔴 Không làm phiền',
			offline: '⚫ Ngoại tuyến'
		};
		const status = member?.presence?.status ? statusMap[member.presence.status] : '⚫ Ngoại tuyến';

		// Hoạt động hiện tại
		let activity = 'Không có';
		if (member?.presence?.activities && member.presence.activities.length > 0) {
			const act = member.presence.activities[0];
			const activityTypes = {
				0: '🎮 Đang chơi',
				1: '📺 Đang stream',
				2: '🎵 Đang nghe',
				3: '📺 Đang xem',
				4: '✏️ Tùy chỉnh',
				5: '🏆 Đang thi đấu'
			};
			activity = `${activityTypes[act.type] || ''} ${act.name}`;
			if (act.details) activity += `\n${act.details}`;
			if (act.state) activity += `\n${act.state}`;
		}

		// Badges/Huy hiệu
		const flags = targetUser.flags?.toArray() || [];
		const badgeEmojis = {
			Staff: '👨‍💼 Discord Staff',
			Partner: '🤝 Partnered Server Owner',
			Hypesquad: '🎉 HypeSquad Events',
			BugHunterLevel1: '🐛 Bug Hunter Level 1',
			BugHunterLevel2: '🐛 Bug Hunter Level 2',
			HypeSquadOnlineHouse1: '⚔️ HypeSquad Bravery',
			HypeSquadOnlineHouse2: '🔮 HypeSquad Brilliance',
			HypeSquadOnlineHouse3: '⚖️ HypeSquad Balance',
			PremiumEarlySupporter: '💎 Early Nitro Supporter',
			VerifiedDeveloper: '✅ Early Verified Bot Developer',
			CertifiedModerator: '🛡️ Discord Certified Moderator',
			ActiveDeveloper: '⚙️ Active Developer'
		};
		const badges = flags.map(flag => badgeEmojis[flag] || flag).join('\n') || 'Không có';

		// Kiểm tra Nitro
		let nitroStatus = 'Không có Nitro';
		if (targetUser.avatar && targetUser.avatar.startsWith('a_')) {
			nitroStatus = '💎 Nitro (Avatar động)';
		}
		if (targetUser.banner) {
			nitroStatus = '💎 Nitro (Có banner)';
		}

		// Quyền quan trọng (Tính toán CHÍNH XÁC từ tất cả role)
		const keyPermissions = [];
		if (member?.permissions.has('Administrator')) keyPermissions.push('👑 Administrator');
		if (member?.permissions.has('ManageGuild')) keyPermissions.push('⚙️ Manage Server');
		if (member?.permissions.has('ManageRoles')) keyPermissions.push('🎭 Manage Roles');
		if (member?.permissions.has('ManageChannels')) keyPermissions.push('📝 Manage Channels');
		if (member?.permissions.has('KickMembers')) keyPermissions.push('👢 Kick Members');
		if (member?.permissions.has('BanMembers')) keyPermissions.push('🔨 Ban Members');
		if (member?.permissions.has('ManageMessages')) keyPermissions.push('🗑️ Manage Messages');
		if (member?.permissions.has('MentionEveryone')) keyPermissions.push('📢 Mention Everyone');
		if (member?.permissions.has('ManageWebhooks')) keyPermissions.push('🔗 Manage Webhooks');
		if (member?.permissions.has('ManageEmojisAndStickers')) keyPermissions.push('😀 Manage Emojis');
		if (member?.permissions.has('ViewAuditLog')) keyPermissions.push('📜 View Audit Log');

		const permissions = keyPermissions.length > 0 ? keyPermissions.join(', ') : 'Không có quyền đặc biệt';

		// Xử lý hiển thị role (nếu quá nhiều thì chia nhỏ)
		let roleDisplay = 'Không có vai trò';
		if (roles.length > 0) {
			const roleText = roles.join(', ');
			// Discord embed field value giới hạn 1024 ký tự
			if (roleText.length > 1024) {
				roleDisplay = `${roles.slice(0, 20).join(', ')}... và ${roles.length - 20} vai trò khác`;
			} else {
				roleDisplay = roleText;
			}
		}

		// Tạo embed
		const embed = new EmbedBuilder()
			.setColor(member?.displayHexColor || '#5865F2')
			.setTitle(`📋 Thông Tin Tài Khoản: ${targetUser.tag}`)
			.setThumbnail(targetUser.displayAvatarURL({ dynamic: true, size: 256 }))
			.addFields(
				{ name: '🆔 ID', value: targetUser.id, inline: true },
				{ name: '👤 Tên hiển thị', value: member?.displayName || targetUser.username, inline: true },
				{ name: '📊 Trạng thái', value: status, inline: true },
				{ name: '📅 Tạo tài khoản', value: `<t:${Math.floor(accountCreated.getTime() / 1000)}:F>\n(${accountAge} ngày trước)`, inline: true },
				{ name: '📥 Tham gia server', value: joinedServer ? `<t:${Math.floor(joinedServer.getTime() / 1000)}:F>\n(${serverAge} ngày trước)` : 'N/A', inline: true },
				{ name: '💎 Nitro', value: nitroStatus, inline: true },
				{ name: '🎮 Hoạt động', value: activity, inline: false },
				{ name: '🏅 Huy hiệu', value: badges, inline: false },
				{ name: `🎭 Vai trò (${roles.length})`, value: roleDisplay, inline: false },
				{ name: '👑 Vai trò cao nhất', value: highestRole, inline: true },
				{ name: '🔑 Quyền quan trọng', value: permissions, inline: false }
			)
			.setTimestamp()
			.setFooter({ text: `Yêu cầu bởi ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() });

		// Thêm banner nếu có
		if (targetUser.banner) {
			const bannerURL = targetUser.bannerURL({ size: 512 });
			embed.setImage(bannerURL);
		}

		// Thêm thông tin bot nếu là bot
		if (targetUser.bot) {
			embed.addFields({ name: '🤖 Bot', value: 'Đây là tài khoản bot', inline: true });
		}

		// Thêm boost status nếu có
		if (member?.premiumSince) {
			const boostingSince = Math.floor(member.premiumSince.getTime() / 1000);
			embed.addFields({ 
				name: '💜 Server Booster', 
				value: `Đang boost từ <t:${boostingSince}:R>`, 
				inline: true 
			});
		}

		// Thêm timeout status nếu có
		if (member?.communicationDisabledUntil && member.communicationDisabledUntil > Date.now()) {
			const timeoutUntil = Math.floor(member.communicationDisabledUntil.getTime() / 1000);
			embed.addFields({ 
				name: '⏰ Timeout', 
				value: `Bị timeout đến <t:${timeoutUntil}:F>`, 
				inline: true 
			});
		}

		await interaction.reply({ embeds: [embed] });
	},
};
