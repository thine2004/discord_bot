const fs = require('fs');
const path = require('path');

class LogManager {
	constructor() {
		this.dataPath = path.join(__dirname, '../data/logConfig.json');
		this.data = this.loadData();
	}

	loadData() {
		try {
			if (fs.existsSync(this.dataPath)) {
				const rawData = fs.readFileSync(this.dataPath, 'utf8');
				return JSON.parse(rawData);
			}
		} catch (error) {
			console.error('Error loading log config:', error);
		}
		return {};
	}

	saveData() {
		try {
			fs.writeFileSync(this.dataPath, JSON.stringify(this.data, null, 2));
		} catch (error) {
			console.error('Error saving log config:', error);
		}
	}

	setLogChannel(guildId, channelId) {
		this.data[guildId] = channelId;
		this.saveData();
	}

	getLogChannel(guildId) {
		return this.data[guildId];
	}
}

module.exports = new LogManager();
