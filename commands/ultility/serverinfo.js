const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('serverinfo')
		.setDescription('Xem thông tin chi tiết về server Discord'),
	async execute(interaction) {
		const guild = interaction.guild;

		// Đếm members theo trạng thái
		await guild.members.fetch(); // Fetch tất cả members
		const members = guild.members.cache;
		const onlineMembers = members.filter(m => m.presence?.status === 'online').size;
		const idleMembers = members.filter(m => m.presence?.status === 'idle').size;
		const dndMembers = members.filter(m => m.presence?.status === 'dnd').size;
		const offlineMembers = members.filter(m => !m.presence || m.presence.status === 'offline').size;
		
		const totalMembers = guild.memberCount;
		const bots = members.filter(m => m.user.bot).size;
		const humans = totalMembers - bots;

		// Đếm channels theo loại
		const channels = guild.channels.cache;
		const textChannels = channels.filter(c => c.type === ChannelType.GuildText).size;
		const voiceChannels = channels.filter(c => c.type === ChannelType.GuildVoice).size;
		const categories = channels.filter(c => c.type === ChannelType.GuildCategory).size;
		const announcements = channels.filter(c => c.type === ChannelType.GuildAnnouncement).size;
		const stages = channels.filter(c => c.type === ChannelType.GuildStageVoice).size;
		const forums = channels.filter(c => c.type === ChannelType.GuildForum).size;

		// Đếm roles
		const roles = guild.roles.cache.size - 1; // Trừ @everyone

		// Đếm emojis
		const emojis = guild.emojis.cache.size;
		const staticEmojis = guild.emojis.cache.filter(e => !e.animated).size;
		const animatedEmojis = guild.emojis.cache.filter(e => e.animated).size;

		// Đếm stickers
		const stickers = guild.stickers.cache.size;

		// Boost information
		const boostLevel = guild.premiumTier;
		const boostCount = guild.premiumSubscriptionCount || 0;
		const boosters = members.filter(m => m.premiumSince).size;

		const boostLevelNames = {
			0: 'Không có',
			1: 'Level 1',
			2: 'Level 2',
			3: 'Level 3'
		};

		// Verification level
		const verificationLevels = {
			0: 'Không có',
			1: 'Thấp',
			2: 'Trung bình',
			3: 'Cao',
			4: 'Rất cao'
		};

		// Explicit content filter
		const contentFilters = {
			0: 'Tắt',
			1: 'Không có vai trò',
			2: 'Tất cả thành viên'
		};

		// Server features
		const features = guild.features.map(feature => {
			const featureNames = {
				ANIMATED_ICON: '🎬 Icon động',
				BANNER: '🖼️ Banner',
				COMMERCE: '🛒 Commerce',
				COMMUNITY: '🌐 Community',
				DISCOVERABLE: '🔍 Discoverable',
				FEATURABLE: '⭐ Featurable',
				INVITE_SPLASH: '🎨 Invite Splash',
				MEMBER_VERIFICATION_GATE_ENABLED: '✅ Member Screening',
				MONETIZATION_ENABLED: '💰 Monetization',
				MORE_STICKERS: '😀 More Stickers',
				NEWS: '📰 News Channels',
				PARTNERED: '🤝 Partnered',
				PREVIEW_ENABLED: '👁️ Preview',
				PRIVATE_THREADS: '🧵 Private Threads',
				ROLE_ICONS: '🎭 Role Icons',
				TICKETED_EVENTS_ENABLED: '🎫 Ticketed Events',
				VANITY_URL: '🔗 Vanity URL',
				VERIFIED: '✅ Verified',
				VIP_REGIONS: '🌍 VIP Regions',
				WELCOME_SCREEN_ENABLED: '👋 Welcome Screen'
			};
			return featureNames[feature] || feature;
		}).join(', ') || 'Không có';

		// Tính tuổi server
		const createdAt = guild.createdAt;
		const serverAge = Math.floor((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24));

		// Owner
		const owner = await guild.fetchOwner();

		// Tạo embed
		const embed = new EmbedBuilder()
			.setColor('#5865F2')
			.setTitle(`📊 Thông Tin Server: ${guild.name}`)
			.setThumbnail(guild.iconURL({ dynamic: true, size: 256 }))
			.addFields(
				{ name: '🆔 Server ID', value: guild.id, inline: true },
				{ name: '👑 Chủ sở hữu', value: owner.user.tag, inline: true },
				{ name: '📅 Ngày tạo', value: `<t:${Math.floor(createdAt.getTime() / 1000)}:F>\n(${serverAge} ngày trước)`, inline: true },
				
				{ name: '\u200B', value: '\u200B', inline: false }, // Spacer
				
				{ name: '👥 Thành viên', value: `**Tổng:** ${totalMembers}\n👤 Người: ${humans}\n🤖 Bot: ${bots}`, inline: true },
				{ name: '📊 Trạng thái', value: `🟢 Online: ${onlineMembers}\n🟡 Idle: ${idleMembers}\n🔴 DND: ${dndMembers}\n⚫ Offline: ${offlineMembers}`, inline: true },
				{ name: '💜 Boost', value: `**Level:** ${boostLevelNames[boostLevel]}\n**Boosts:** ${boostCount}\n**Boosters:** ${boosters}`, inline: true },
				
				{ name: '\u200B', value: '\u200B', inline: false }, // Spacer
				
				{ name: '📝 Channels', value: `**Tổng:** ${channels.size}\n💬 Text: ${textChannels}\n🔊 Voice: ${voiceChannels}\n📁 Categories: ${categories}\n📢 Announcements: ${announcements}\n🎤 Stages: ${stages}\n💬 Forums: ${forums}`, inline: true },
				{ name: '🎭 Vai trò', value: `${roles} vai trò`, inline: true },
				{ name: '😀 Emojis & Stickers', value: `**Emojis:** ${emojis}\n📷 Static: ${staticEmojis}\n🎬 Animated: ${animatedEmojis}\n**Stickers:** ${stickers}`, inline: true },
				
				{ name: '\u200B', value: '\u200B', inline: false }, // Spacer
				
				{ name: '🛡️ Xác minh', value: verificationLevels[guild.verificationLevel], inline: true },
				{ name: '🔞 Lọc nội dung', value: contentFilters[guild.explicitContentFilter], inline: true },
				{ name: '🌍 Khu vực', value: guild.preferredLocale || 'N/A', inline: true },
				
				{ name: '✨ Tính năng', value: features, inline: false }
			)
			.setTimestamp()
			.setFooter({ text: `Yêu cầu bởi ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() });

		// Thêm banner nếu có
		if (guild.banner) {
			embed.setImage(guild.bannerURL({ size: 512 }));
		}

		// Thêm vanity URL nếu có
		if (guild.vanityURLCode) {
			embed.addFields({ name: '🔗 Vanity URL', value: `discord.gg/${guild.vanityURLCode}`, inline: true });
		}

		// Thêm description nếu có
		if (guild.description) {
			embed.setDescription(guild.description);
		}

		await interaction.reply({ embeds: [embed] });
	},
};
