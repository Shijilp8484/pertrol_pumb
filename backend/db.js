const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const User = require('./models/User');
const Sale = require('./models/Sale');
const CommissionSetting = require('./models/CommissionSetting');
const CommissionHistory = require('./models/CommissionHistory');

let isMockDB = false;
const DATA_DIR = path.join(__dirname, 'data');
const SALES_FILE = path.join(DATA_DIR, 'sales_db.json');
const USERS_FILE = path.join(DATA_DIR, 'users_db.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings_db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helpers to read/write JSON fallback databases
function readJSON(file, defaultData = []) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(defaultData, null, 2));
    return defaultData;
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    console.error(`Error reading ${file}, returning default`, err);
    return defaultData;
  }
}

function writeJSON(file, data) {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`Error writing ${file}`, err);
  }
}

async function connectDB() {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/petrol_pump';
  try {
    console.log(`Connecting to MongoDB: ${mongoURI}`);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 15000
    });
    console.log('MongoDB connection established successfully!');
    isMockDB = false;
    
    // Seed default commission settings if none exist
    const settingsCount = await CommissionSetting.countDocuments();
    if (settingsCount === 0) {
      await CommissionSetting.create({
        msCommissionRate: 3.51,
        hsdCommissionRate: 2.14
      });
      console.log('MongoDB seed: Created default commission settings');
    }

  } catch (err) {
    console.warn('\n======================================================');
    console.warn('WARNING: Could not connect to MongoDB server.');
    console.warn(`Error: ${err.message}`);
    console.warn('FALLBACK: Using file-based JSON database in backend/data/');
    console.warn('======================================================\n');
    isMockDB = true;
  }

  await seedDefaultAdmin();
}

async function seedDefaultAdmin() {
  const defaultUsername = process.env.ADMIN_USERNAME || 'admin';
  const defaultPassword = process.env.ADMIN_PASSWORD || 'admin12345';
  const bcrypt = require('bcryptjs');
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(defaultPassword, salt);

  if (isMockDB) {
    const users = readJSON(USERS_FILE);
    const index = users.findIndex(u => u.username === defaultUsername);
    if (index === -1) {
      users.push({
        _id: 'mock-admin-id-' + Date.now(),
        username: defaultUsername,
        password: hashedPassword,
        createdAt: new Date().toISOString()
      });
      writeJSON(USERS_FILE, users);
      console.log(`Local JSON seed: Created admin account '${defaultUsername}'`);
    } else {
      users[index].password = hashedPassword;
      writeJSON(USERS_FILE, users);
      console.log(`Local JSON seed: Updated password for admin account '${defaultUsername}'`);
    }
  } else {
    try {
      const exists = await User.findOne({ username: defaultUsername });
      if (!exists) {
        await User.create({
          username: defaultUsername,
          password: hashedPassword
        });
        console.log(`MongoDB seed: Created admin account '${defaultUsername}'`);
      } else {
        await User.updateOne({ username: defaultUsername }, { password: hashedPassword });
        console.log(`MongoDB seed: Updated password for admin account '${defaultUsername}'`);
      }
    } catch (err) {
      console.error('Error seeding admin in MongoDB:', err);
    }
  }
}

const db = {
  connect: connectDB,
  isMock: () => isMockDB,

  findUserByUsername: async (username) => {
    if (isMockDB) {
      const users = readJSON(USERS_FILE);
      return users.find(u => u.username === username) || null;
    } else {
      return await User.findOne({ username });
    }
  },

  findSales: async () => {
    if (isMockDB) {
      const sales = readJSON(SALES_FILE);
      return sales.sort((a, b) => a.date.localeCompare(b.date));
    } else {
      return await Sale.find().sort({ date: 1 });
    }
  },

  findSaleByDate: async (date) => {
    if (isMockDB) {
      const sales = readJSON(SALES_FILE);
      return sales.find(s => s.date === date) || null;
    } else {
      return await Sale.findOne({ date });
    }
  },

  saveSale: async (saleData) => {
    const finalSale = {
      date: saleData.date,
      msSales: Number(saleData.msSales || 0),
      hsdSales: Number(saleData.hsdSales || 0),
      dailyTotal: Number(saleData.dailyTotal || 0),
      msCommissionRate: Number(saleData.msCommissionRate || 0),
      hsdCommissionRate: Number(saleData.hsdCommissionRate || 0),
      msCommissionAmount: Number(saleData.msCommissionAmount || 0),
      hsdCommissionAmount: Number(saleData.hsdCommissionAmount || 0),
      totalCommission: Number(saleData.totalCommission || 0),
      grandTotal: Number(saleData.grandTotal || 0),
      notes: saleData.notes || ''
    };

    if (isMockDB) {
      const sales = readJSON(SALES_FILE);
      const index = sales.findIndex(s => s.date === saleData.date);
      if (index > -1) {
        sales[index] = { ...sales[index], ...finalSale, updatedAt: new Date().toISOString() };
      } else {
        sales.push({ ...finalSale, _id: 'mock-sale-' + Date.now(), createdAt: new Date().toISOString() });
      }
      writeJSON(SALES_FILE, sales);
      return finalSale;
    } else {
      return await Sale.findOneAndUpdate(
        { date: saleData.date },
        finalSale,
        { new: true, upsert: true }
      );
    }
  },

  deleteSale: async (date) => {
    if (isMockDB) {
      const sales = readJSON(SALES_FILE);
      const filtered = sales.filter(s => s.date !== date);
      writeJSON(SALES_FILE, filtered);
      return true;
    } else {
      await Sale.deleteOne({ date });
      return true;
    }
  },

  getCommissionRates: async () => {
    if (isMockDB) {
      const settings = readJSON(SETTINGS_FILE, { msCommissionRate: 3.51, hsdCommissionRate: 2.14 });
      return settings;
    } else {
      const setting = await CommissionSetting.findOne().sort({ createdAt: -1 });
      return setting || { msCommissionRate: 3.51, hsdCommissionRate: 2.14 };
    }
  },

  updateCommissionRates: async (msRate, hsdRate, changedBy) => {
    if (isMockDB) {
      const current = readJSON(SETTINGS_FILE, { msCommissionRate: 3.51, hsdCommissionRate: 2.14 });
      const newSettings = { msCommissionRate: msRate, hsdCommissionRate: hsdRate };
      writeJSON(SETTINGS_FILE, newSettings);
      return newSettings;
    } else {
      const current = await CommissionSetting.findOne().sort({ createdAt: -1 });
      const oldMsRate = current ? current.msCommissionRate : 0;
      const oldHsdRate = current ? current.hsdCommissionRate : 0;

      await CommissionHistory.create({
        oldMsRate,
        newMsRate: msRate,
        oldHsdRate,
        newHsdRate: hsdRate,
        changedBy
      });

      // We just keep one setting doc and update it, or create if not exists
      let setting = await CommissionSetting.findOne();
      if (!setting) {
        setting = new CommissionSetting({ msCommissionRate: msRate, hsdCommissionRate: hsdRate });
      } else {
        setting.msCommissionRate = msRate;
        setting.hsdCommissionRate = hsdRate;
      }
      await setting.save();
      return setting;
    }
  }
};

module.exports = db;
