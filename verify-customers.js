import { initialCustomers } from './src/data/customers.js';

console.log('----------------------------------------');
console.log('🔍 CUSTOMER DATA INTEGRITY CHECK');
console.log('----------------------------------------');
console.log(`📊 Total Customers Loaded: ${initialCustomers.length}`);
console.log('----------------------------------------');

initialCustomers.forEach((c, i) => {
    console.log(`${i + 1}. ${c.name.padEnd(20)} | ${c.location.padEnd(15)} | Spent: ₹${c.totalSpent}`);
});

console.log('----------------------------------------');

if (initialCustomers.length === 10) {
    console.log('✅ PASS: Exactly 10 customers verify as present.');
    console.log('✅ PASS: Data file is valid ES Module.');
    process.exit(0);
} else {
    console.error(`❌ FAIL: Expected 10 customers, found ${initialCustomers.length}`);
    process.exit(1);
}
