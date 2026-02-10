const fs = require('fs');
const path = require('path');
const { EmbedBuilder } = require('discord.js');

class GiveawayManager {
	constructor() {
		this.dataPath = path.join(__dirname, '../data/giveaways.json');
		this.giveaways = this.loadData();
	}

	loadData() {
		try {
			if (!fs.existsSync(path.dirname(this.dataPath))) {
				fs.mkdirSync(path.dirname(this.dataPath), { recursive: true });
			}
			if (fs.existsSync(this.dataPath)) {
				const raw = fs.readFileSync(this.dataPath, 'utf8');
				return JSON.parse(raw);
			}
		} catch (error) {
			console.error('Error loading giveaways:', error);
		}
		return [];
	}

	saveData() {
		try {
			fs.writeFileSync(this.dataPath, JSON.stringify(this.giveaways, null, 2));
		} catch (error) {
			console.error('Error saving giveaways:', error);
		}
	}

	async create(interaction, durationMs, winnersCount, prize) {
		const endTime = Date.now() + durationMs;
		
		const embed = new EmbedBuilder()
			.setTitle('🎉 GIVEAWAY START! 🎉')
			.setDescription(`Phần thưởng: **${prize}**\n\n⏰ Kết thúc: <t:${Math.floor(endTime/1000)}:R> (<t:${Math.floor(endTime/1000)}:f>)\n👑 Số giải: ${winnersCount}\n👤 Host: ${interaction.user}\n\n👉 **React với 🎉 bên dưới để tham gia!**`)
			.setColor('#FF00FF')
			.setFooter({ text: 'Giveaway System' })
			.setTimestamp(endTime);

		const message = await interaction.channel.send({ embeds: [embed], fetchReply: true });
		await message.react('🎉');

		this.giveaways.push({
			messageId: message.id,
			channelId: interaction.channelId,
			guildId: interaction.guildId,
			prize,
			winnersCount,
			endTime,
			ended: false,
			hostId: interaction.user.id
		});
		
		this.saveData();
		return message;
	}

	async end(client, messageId) {
		const giveaway = this.giveaways.find(g => g.messageId === messageId);
		if (!giveaway || giveaway.ended) return false;

		giveaway.ended = true;
		this.saveData();

		try {
			const channel = await client.channels.fetch(giveaway.channelId);
			if (!channel) return;

			const message = await channel.messages.fetch(giveaway.messageId);
			if (!message) return;

			const reaction = message.reactions.cache.get('🎉');
			if (!reaction) {
				await channel.send('❌ Giveaway đã kết thúc, nhưng không tìm thấy reaction!');
				return;
			}

			const users = await reaction.users.fetch();
			const entries = users.filter(user => !user.bot);

			if (entries.size === 0) {
				const endEmbed = EmbedBuilder.from(message.embeds[0])
					.setTitle('🎉 GIVEAWAY ENDED 🎉')
					.setDescription(`Phần thưởng: **${giveaway.prize}**\n\n😕 Không có ai tham gia!`)
					.setColor('#2F3136');
				await message.edit({ embeds: [endEmbed] });
				await channel.send(`Giveaway **${giveaway.prize}** đã kết thúc mà không có người chiến thắng.`);
				return;
			}

			// Random winners
			const winners = entries.random(Math.min(entries.size, giveaway.winnersCount));
			const winnerMentions = Array.isArray(winners) ? winners.map(w => w.toString()).join(', ') : winners.toString();

			const endEmbed = EmbedBuilder.from(message.embeds[0])
				.setTitle('🎉 GIVEAWAY ENDED 🎉')
				.setDescription(`Phần thưởng: **${giveaway.prize}**\n\n👑 **Người chiến thắng:** ${winnerMentions}`)
				.setColor('#2F3136');
			
			await message.edit({ embeds: [endEmbed] });
			await channel.send(`🎉 Chúc mừng ${winnerMentions} đã thắng giải **${giveaway.prize}**!`);

		} catch (error) {
			console.error('Error ending giveaway:', error);
		}
	}

	async reroll(client, messageId) {
		const giveaway = this.giveaways.find(g => g.messageId === messageId);
		if (!giveaway) return 'Không tìm thấy giveaway này!';
		if (!giveaway.ended) return 'Giveaway này chưa kết thúc!';

		try {
			const channel = await client.channels.fetch(giveaway.channelId);
			const message = await channel.messages.fetch(giveaway.messageId);
			const reaction = message.reactions.cache.get('🎉');
			const users = await reaction.users.fetch();
			const entries = users.filter(user => !user.bot);

			if (entries.size === 0) return 'Không có ai tham gia để reroll!';

			const winner = entries.random();
			await channel.send(`🎉 Reroll! Người chiến thắng mới là: ${winner}!`);
			return 'Đã reroll thành công!';
		} catch (error) {
			console.error(error);
			return 'Có lỗi xảy ra khi reroll.';
		}
	}

	// Hàm check loop được gọi từ main process
	async checkGiveaways(client) {
		const now = Date.now();
		const activeGiveaways = this.giveaways.filter(g => !g.ended && g.endTime <= now);

		for (const giveaway of activeGiveaways) {
			await this.end(client, giveaway.messageId);
		}
	}
}

module.exports = new GiveawayManager();
