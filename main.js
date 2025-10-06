import sqlite3 from 'sqlite3';
import { winesData, customersData, salesOrdersData, orderItemsData } from './data/data.js';
import fs from 'fs';
import path from 'path';

// transform
// dimCustomer
const dimCustomer = customersData.map((c, index) => {
    const lastOrder = salesOrdersData.filter(so => so.customer_id === c.customer_id).pop();
    return {
        customer_id: index + 1,
        customer_first_name: c.first_name,
        customer_last_name: c.last_name,
        customer_city: lastOrder ? lastOrder.shipping_city : 'Unknown'
    };
});

// dimWine
const dimWine = winesData.map((w, index) => ({
    wine_id: index + 1,
    wine_name: w.wine_name,
    wine_type: w.wine_types,
}));

// dimLocation
const uniqueLocations = [...new Set(salesOrdersData.map(so => `${so.shipping_city}|${so.shipping_country}`))];
const dimLocation = uniqueLocations.map((loc, index) => {
    const [city, country] = loc.split('|');
    return {
        location_id: index + 1,
        city: city,
        country: country
    };
});

// dimDate
const uniqueDates = [...new Set(salesOrdersData.map(so => new Date(so.created_at).toISOString().split('T')[0]))];
uniqueDates.sort();
const dimDate = uniqueDates.map((d, index) => {
    const dateObj = new Date(d);
    return {
        date_id: index + 1, // Kunci surrogate
        full_date: dateObj.toISOString().split('T')[0],
        year: dateObj.getFullYear(),
        month: dateObj.getMonth() + 1
    };
});

// factSales
const factSales = orderItemsData.map(item => {
    const salesOrder = salesOrdersData.find(so => so.order_id === item.order_id);
    const wine = winesData.find(w => w.wine_id === item.wine_id);
    
    const customer = dimCustomer.find(c => c.customer_first_name === customersData.find(cd => cd.customer_id === salesOrder.customer_id).first_name);
    const location = dimLocation.find(l => l.city === salesOrder.shipping_city);
    const date = dimDate.find(d => d.full_date === new Date(salesOrder.created_at).toISOString().split('T')[0]);
    const dimWineItem = dimWine.find(dw => dw.wine_name === wine.wine_name);

    const net_amount = (item.price * item.quantity) - item.discount;
    const cost_of_goods_sold = wine.wine_cost * item.quantity;
    const profit_margin = net_amount - cost_of_goods_sold;

    return {
        date_id: date.date_id,
        wine_id: dimWineItem.wine_id,
        customer_id: customer.customer_id,
        location_id: location.location_id,
        order_status: salesOrder.order_status || 1,
        quantity_sold: item.quantity,
        net_amount: net_amount,
        profit_margin: profit_margin
    };
});

console.log('Transformation finished.');

// load

const outputDir = './output';
if (!fs.existsSync(outputDir)){
    fs.mkdirSync(outputDir);
    console.log(`Created directory: ${outputDir}`);
}

const dbPath = path.join(outputDir, 'wine_warehouse.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error(err.message);
});

db.serialize(() => {
    db.run(`DROP TABLE IF EXISTS dimDate`);
    db.run(`DROP TABLE IF EXISTS dimWine`);
    db.run(`DROP TABLE IF EXISTS dimCustomer`);
    db.run(`DROP TABLE IF EXISTS dimLocation`);
    db.run(`DROP TABLE IF EXISTS factSales`);

    db.run(`CREATE TABLE dimDate (date_id INTEGER PRIMARY KEY, full_date TEXT, month INTEGER, year INTEGER)`);
    db.run(`CREATE TABLE dimWine (wine_id INTEGER PRIMARY KEY, wine_name TEXT, wine_type TEXT)`);
    db.run(`CREATE TABLE dimCustomer (customer_id INTEGER PRIMARY KEY, customer_first_name TEXT, customer_last_name TEXT, customer_city TEXT)`);
    db.run(`CREATE TABLE dimLocation (location_id INTEGER PRIMARY KEY, city TEXT, country TEXT)`);
    db.run(`CREATE TABLE factSales (fact_id INTEGER PRIMARY KEY AUTOINCREMENT, date_id INTEGER, wine_id INTEGER, customer_id INTEGER, location_id INTEGER, order_status INTEGER, quantity_sold INTEGER, net_amount REAL, profit_margin REAL)`);

    const insert = (table, data) => {
        const keys = Object.keys(data[0]);
        const placeholders = keys.map(() => '?').join(',');
        const stmt = db.prepare(`INSERT INTO ${table} (${keys.join(',')}) VALUES (${placeholders})`);
        data.forEach(row => stmt.run(Object.values(row)));
        stmt.finalize();
    };

    insert('dimDate', dimDate);
    insert('dimWine', dimWine);
    insert('dimCustomer', dimCustomer);
    insert('dimLocation', dimLocation);
    insert('factSales', factSales);
});

db.close((err) => {
    if (err) console.error(err.message);
    else {
    console.log('Load process finished.');
    console.log('ETL process completed successfully!');
    }
});