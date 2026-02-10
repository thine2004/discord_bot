const fs = require('fs');
const path = require('path');

class RoleManager {
	constructor() {
		this.dataPath = path.join(__dirname, '../data/roleConfig.json');
		this.data = this.loadData();
	}

	loadData() {
		try {
			if (fs.existsSync(this.dataPath)) {
				const rawData = fs.readFileSync(this.dataPath, 'utf8');
				return JSON.parse(rawData);
			}
		} catch (error) {
			console.error('Error loading role config:', error);
		}
		return { autoRoles: {} };
	}

	saveData() {
		try {
			fs.writeFileSync(this.dataPath, JSON.stringify(this.data, null, 2));
		} catch (error) {
			console.error('Error saving role config:', error);
		}
	}

	setAutoRole(guildId, roleId) {
		if (!this.data.autoRoles) this.data.autoRoles = {};
		this.data.autoRoles[guildId] = roleId;
		this.saveData();
	}

	getAutoRole(guildId) {
		return this.data.autoRoles ? this.data.autoRoles[guildId] : null;
	}
}

module.exports = new RoleManager();
