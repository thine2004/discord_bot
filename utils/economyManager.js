const fs = require('fs');
const path = require('path');

class EconomyManager {
	constructor() {
		this.dataPath = path.join(__dirname, '../data/economy.json');
		this.data = this.loadData();
	}

	loadData() {
		try {
			if (fs.existsSync(this.dataPath)) {
				const rawData = fs.readFileSync(this.dataPath, 'utf8');
				return JSON.parse(rawData);
			}
		} catch (error) {
			console.error('Error loading economy data:', error);
		}
		return {};
	}

	saveData() {
		try {
			fs.writeFileSync(this.dataPath, JSON.stringify(this.data, null, 2));
		} catch (error) {
			console.error('Error saving economy data:', error);
		}
	}

	getUser(userId) {
		if (!this.data[userId]) {
			this.data[userId] = {
				coins: 1000, // Starting coins
				bank: 0,
				inventory: [],
				lastDaily: 0,
				lastWork: 0
			};
			this.saveData();
		}
		return this.data[userId];
	}

	addCoins(userId, amount) {
		const user = this.getUser(userId);
		user.coins += amount;
		this.saveData();
		return user.coins;
	}

	removeCoins(userId, amount) {
		const user = this.getUser(userId);
		if (user.coins < amount) return false;
		user.coins -= amount;
		this.saveData();
		return true;
	}

	getBalance(userId) {
		const user = this.getUser(userId);
		return { coins: user.coins, bank: user.bank };
	}

	deposit(userId, amount) {
		const user = this.getUser(userId);
		if (user.coins < amount) return false;
		user.coins -= amount;
		user.bank += amount;
		this.saveData();
		return true;
	}

	withdraw(userId, amount) {
		const user = this.getUser(userId);
		if (user.bank < amount) return false;
		user.bank -= amount;
		user.coins += amount;
		this.saveData();
		return true;
	}

	getLeaderboard(limit = 10) {
		return Object.entries(this.data)
			.map(([userId, data]) => ({
				userId,
				total: data.coins + data.bank
			}))
			.sort((a, b) => b.total - a.total)
			.slice(0, limit);
	}
}

module.exports = new EconomyManager();
