import { faker } from '@faker-js/faker';

const winemakers = [{ winemaker_id: 1, first_name: 'Diluc', last_name: 'Ragnvindr' }];
const grape_varieties = [{ variety_id: 1, variety_name: 'Trebbiano', origin_country: 'Italy' }];
const harvests = [{ harvest_id: 1, variety_id: 1, harvest_date: '2023-09-15', quantity_ton: 5.5 }];
const production_batchs = [{ batch_id: 1, harvest_id: 1, winemaker_id: 1, bottling_date: '2024-05-20' }];

export const winesData = [
    { wine_id: 101, batch_id: 1, wine_name: 'Dandelion Wine.', wine_types: 'aromatized', vintage_year: 2022, wine_price: 450000, wine_cost: 180000 },
    { wine_id: 102, batch_id: 1, wine_name: 'Sweet Dew', wine_types: 'still', vintage_year: 2023, wine_price: 320000, wine_cost: 150000 },
];

export const customersData = [
    { customer_id: 1, first_name: 'Dottore', last_name: 'aja', email: 'dottore_topeng@example.com' },
    { customer_id: 2, first_name: 'Zhongli', last_name: 'king', email: 'zhongli_shielder@example.com' },
    { customer_id: 3, first_name: 'John', last_name: 'Watson', email: 'Watsonzzz@example.com' },
    { customer_id: 4, first_name: 'Aventurine', last_name: 'stratagems', email: 'aventurine_of_stratagems@example.com' }
];

export const salesOrdersData = [
    { order_id: 1, customer_id: 1, sales_channel: 'WEB', created_at: '2025-10-06 10:00:00', shipping_city: 'Berlin', shipping_country: 'German' },
    { order_id: 2, customer_id: 2, sales_channel: 'EVENT', created_at: '2025-10-05 15:30:00', shipping_city: 'Saint Petersburg', shipping_country: 'Russia' },
    { order_id: 3, customer_id: 4, sales_channel: 'WEB', created_at: '2025-10-04 20:00:00', shipping_city: 'Rome', shipping_country: 'Italy' },
];

export const orderItemsData = [
    { item_id: 1, order_id: 1, wine_id: 101, quantity: 2, price: 450000, discount: 50000 },
    { item_id: 2, order_id: 1, wine_id: 102, quantity: 1, price: 320000, discount: 0 },
    { item_id: 3, order_id: 2, wine_id: 101, quantity: 6, price: 425000, discount: 150000 },
    { item_id: 4, order_id: 3, wine_id: 102, quantity: 3, price: 320000, discount: 20000 },
];