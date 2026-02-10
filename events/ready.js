const { Events } = require('discord.js');
const giveawayManager = require('../utils/giveawayManager');

module.exports = {
	name: Events.ClientReady,
	once: true,
	execute(client) {
		console.log(`Ready! Logged in as ${client.user.tag}`);

		// Start Giveaway Loop (Check every 10 seconds)
		setInterval(() => {
			giveawayManager.checkGiveaways(client);
		}, 10000); 
	},
};
