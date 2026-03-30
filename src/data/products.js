import { addDays, subDays, format } from 'date-fns';

const today = new Date();

export const initialProducts = [
  {
    id: 1,
    name: "Double Horse Matta Rice 5kg",
    price: 345.00,
    category: "Staples",
    expiryDate: format(addDays(today, 180), 'yyyy-MM-dd'),
    stock: 45,
    batch: "KB-201"
  },
  {
    id: 2,
    name: "Kera Coconut Oil 1L",
    price: 195.00,
    category: "Oils",
    expiryDate: format(addDays(today, 90), 'yyyy-MM-dd'),
    stock: 30,
    batch: "CO-552"
  },
  {
    id: 3,
    name: "Milma Milk (Blue) 500ml",
    price: 26.00,
    category: "Dairy",
    expiryDate: format(addDays(today, 2), 'yyyy-MM-dd'),
    stock: 50,
    batch: "D-112"
  },
  {
    id: 4,
    name: "Premium Banana Chips 500g",
    price: 220.00,
    category: "Snacks",
    expiryDate: format(addDays(today, 20), 'yyyy-MM-dd'),
    stock: 25,
    batch: "SN-909"
  },
  {
    id: 5,
    name: "Eastern Chicken Masala 100g",
    price: 48.00,
    category: "Spices",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 100,
    batch: "SP-303"
  },
  {
    id: 6,
    name: "Modern Bread (Whole Wheat)",
    price: 45.00,
    category: "Bakery",
    expiryDate: format(addDays(today, 1), 'yyyy-MM-dd'), // Expiring soon
    stock: 12,
    batch: "BK-008"
  },
  {
    id: 7,
    name: "Nendra Pazham (Banana) 1kg",
    price: 55.00,
    category: "Produce",
    expiryDate: format(addDays(today, 4), 'yyyy-MM-dd'),
    stock: 15,
    batch: "FR-221"
  },
  {
    id: 8,
    name: "Tata Tea Gold 500g",
    price: 320.00,
    category: "Beverages",
    expiryDate: format(addDays(today, 200), 'yyyy-MM-dd'),
    stock: 40,
    batch: "B-555"
  },
  {
    id: 9,
    name: "Milma Curd 500ml",
    price: 35.00,
    category: "Dairy",
    expiryDate: format(subDays(today, 1), 'yyyy-MM-dd'), // Expired
    stock: 5,
    batch: "D-110"
  },
  {
    id: 10,
    name: "Nirapara Sambar Powder",
    price: 42.00,
    category: "Spices",
    expiryDate: format(addDays(today, 150), 'yyyy-MM-dd'),
    stock: 60,
    batch: "SP-305"
  },
  {
    id: 11,
    name: "Parle-G Gold Biscuits",
    price: 20.00,
    category: "Snacks",
    expiryDate: format(addDays(today, 90), 'yyyy-MM-dd'),
    stock: 120,
    batch: "SN-101"
  },
  {
    id: 12,
    name: "Sharkara (Jaggery) 1kg",
    price: 85.00,
    category: "Staples",
    expiryDate: format(addDays(today, 60), 'yyyy-MM-dd'),
    stock: 8, // Low Stock
    batch: "ST-888"
  },
  {
    id: 13,
    name: "Guruvayoor Pappadam (Pack)",
    price: 30.00,
    category: "Sides",
    expiryDate: format(addDays(today, 15), 'yyyy-MM-dd'),
    stock: 50,
    batch: "SD-404"
  },
  {
    id: 14,
    name: "Bru Instant Coffee 100g",
    price: 190.00,
    category: "Beverages",
    expiryDate: format(addDays(today, 300), 'yyyy-MM-dd'),
    stock: 22,
    batch: "BV-606"
  },
  {
    id: 15,
    name: "Ashirvaad Atta 5kg",
    price: 260.00,
    category: "Staples",
    expiryDate: format(addDays(today, 45), 'yyyy-MM-dd'),
    stock: 18,
    batch: "ST-111"
  },
  {
    id: 16,
    name: "Seeraga Samba Rice 1kg",
    price: 110.00,
    category: "Staples",
    expiryDate: format(addDays(today, 120), 'yyyy-MM-dd'),
    stock: 35,
    batch: "KB-205"
  },
  {
    id: 17,
    name: "Idli/Dosa Batter 1kg",
    price: 60.00,
    category: "Fresh Food",
    expiryDate: format(addDays(today, 2), 'yyyy-MM-dd'),
    stock: 6, // Low Stock + Expiring Soon
    batch: "FF-777"
  },
  {
    id: 18,
    name: "Little Heart Biscuits",
    price: 25.00,
    category: "Snacks",
    expiryDate: format(addDays(today, 100), 'yyyy-MM-dd'),
    stock: 45,
    batch: "SN-202"
  },
  {
    id: 19,
    name: "Puttu Podi (Rice) 1kg",
    price: 65.00,
    category: "Staples",
    expiryDate: format(addDays(today, 90), 'yyyy-MM-dd'),
    stock: 28,
    batch: "ST-333"
  },
  {
    id: 20,
    name: "Coconut Milk (Pack) 200ml",
    price: 45.00,
    category: "Pantry",
    expiryDate: format(addDays(today, 180), 'yyyy-MM-dd'),
    stock: 15,
    batch: "PA-555"
  },
  {
    id: 21,
    name: "Maggi 2-Minute Noodles 70g",
    price: 14.00,
    category: "Snacks",
    expiryDate: format(addDays(today, 180), 'yyyy-MM-dd'),
    stock: 100,
    batch: "MG-001"
  },
  {
    id: 22,
    name: "Lifebuoy Soap 125g",
    price: 36.00,
    category: "Personal Care",
    expiryDate: format(addDays(today, 730), 'yyyy-MM-dd'),
    stock: 60,
    batch: "PC-101"
  },
  {
    id: 23,
    name: "Rin Detergent Bar 250g",
    price: 25.00,
    category: "Household",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 80,
    batch: "HH-202"
  },
  {
    id: 24,
    name: "Colgate Strong Teeth 100g",
    price: 65.00,
    category: "Personal Care",
    expiryDate: format(addDays(today, 500), 'yyyy-MM-dd'),
    stock: 45,
    batch: "PC-105"
  },
  {
    id: 25,
    name: "Vim Dishwash Bar 200g",
    price: 20.00,
    category: "Household",
    expiryDate: format(addDays(today, 300), 'yyyy-MM-dd'),
    stock: 75,
    batch: "HH-210"
  },
  {
    id: 26,
    name: "Toor Dal 1kg",
    price: 160.00,
    category: "Staples",
    expiryDate: format(addDays(today, 180), 'yyyy-MM-dd'),
    stock: 40,
    batch: "ST-001"
  },
  {
    id: 27,
    name: "Moong Dal 1kg",
    price: 130.00,
    category: "Staples",
    expiryDate: format(addDays(today, 180), 'yyyy-MM-dd'),
    stock: 35,
    batch: "ST-002"
  },
  {
    id: 28,
    name: "Chana Dal 500g",
    price: 55.00,
    category: "Staples",
    expiryDate: format(addDays(today, 180), 'yyyy-MM-dd'),
    stock: 25,
    batch: "ST-003"
  },
  {
    id: 29,
    name: "Urad Dal (White) 1kg",
    price: 150.00,
    category: "Staples",
    expiryDate: format(addDays(today, 180), 'yyyy-MM-dd'),
    stock: 30,
    batch: "ST-004"
  },
  {
    id: 30,
    name: "Green Peas (Dried) 500g",
    price: 60.00,
    category: "Staples",
    expiryDate: format(addDays(today, 200), 'yyyy-MM-dd'),
    stock: 20,
    batch: "ST-005"
  },
  {
    id: 31,
    name: "Sunflower Oil 1L",
    price: 145.00,
    category: "Oils",
    expiryDate: format(addDays(today, 270), 'yyyy-MM-dd'),
    stock: 50,
    batch: "OL-101"
  },
  {
    id: 32,
    name: "Gingelly Oil 500ml",
    price: 180.00,
    category: "Oils",
    expiryDate: format(addDays(today, 270), 'yyyy-MM-dd'),
    stock: 25,
    batch: "OL-102"
  },
  {
    id: 33,
    name: "Milma Ghee 500ml",
    price: 360.00,
    category: "Dairy",
    expiryDate: format(addDays(today, 180), 'yyyy-MM-dd'),
    stock: 15,
    batch: "DY-001"
  },
  {
    id: 34,
    name: "Amul Butter 100g",
    price: 58.00,
    category: "Dairy",
    expiryDate: format(addDays(today, 180), 'yyyy-MM-dd'),
    stock: 30,
    batch: "DY-002"
  },
  {
    id: 35,
    name: "Britannia Marie Gold",
    price: 35.00,
    category: "Snacks",
    expiryDate: format(addDays(today, 120), 'yyyy-MM-dd'),
    stock: 60,
    batch: "SN-005"
  },
  {
    id: 36,
    name: "Good Day Cashew Cookies",
    price: 40.00,
    category: "Snacks",
    expiryDate: format(addDays(today, 120), 'yyyy-MM-dd'),
    stock: 55,
    batch: "SN-006"
  },
  {
    id: 37,
    name: "Lays Classic Salted",
    price: 20.00,
    category: "Snacks",
    expiryDate: format(addDays(today, 90), 'yyyy-MM-dd'),
    stock: 48,
    batch: "SN-007"
  },
  {
    id: 38,
    name: "Kurkure Masala Munch",
    price: 20.00,
    category: "Snacks",
    expiryDate: format(addDays(today, 90), 'yyyy-MM-dd'),
    stock: 50,
    batch: "SN-008"
  },
  {
    id: 39,
    name: "Dark Fantasy Choco Fills",
    price: 45.00,
    category: "Snacks",
    expiryDate: format(addDays(today, 150), 'yyyy-MM-dd'),
    stock: 30,
    batch: "SN-009"
  },
  {
    id: 40,
    name: "Kissan Tomato Ketchup 500g",
    price: 125.00,
    category: "Pantry",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 25,
    batch: "PA-010"
  },
  {
    id: 41,
    name: "Soya Chunks 200g",
    price: 55.00,
    category: "Staples",
    expiryDate: format(addDays(today, 270), 'yyyy-MM-dd'),
    stock: 35,
    batch: "ST-015"
  },
  {
    id: 42,
    name: "Vermicelli 500g",
    price: 45.00,
    category: "Staples",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 40,
    batch: "ST-016"
  },
  {
    id: 43,
    name: "Rava (Semolina) 1kg",
    price: 65.00,
    category: "Staples",
    expiryDate: format(addDays(today, 90), 'yyyy-MM-dd'),
    stock: 28,
    batch: "ST-017"
  },
  {
    id: 44,
    name: "Maida 1kg",
    price: 55.00,
    category: "Staples",
    expiryDate: format(addDays(today, 90), 'yyyy-MM-dd'),
    stock: 32,
    batch: "ST-018"
  },
  {
    id: 45,
    name: "Surf Excel Easy Wash 1kg",
    price: 135.00,
    category: "Household",
    expiryDate: format(addDays(today, 730), 'yyyy-MM-dd'),
    stock: 40,
    batch: "HH-005"
  },
  {
    id: 46,
    name: "Comfort Fabric Conditioner 200ml",
    price: 58.00,
    category: "Household",
    expiryDate: format(addDays(today, 500), 'yyyy-MM-dd'),
    stock: 20,
    batch: "HH-006"
  },
  {
    id: 47,
    name: "Harpic Toilet Cleaner 500ml",
    price: 95.00,
    category: "Household",
    expiryDate: format(addDays(today, 730), 'yyyy-MM-dd'),
    stock: 30,
    batch: "HH-007"
  },
  {
    id: 48,
    name: "Lizol Floor Cleaner 500ml",
    price: 110.00,
    category: "Household",
    expiryDate: format(addDays(today, 730), 'yyyy-MM-dd'),
    stock: 30,
    batch: "HH-008"
  },
  {
    id: 49,
    name: "Dettol Antiseptic Liquid 250ml",
    price: 130.00,
    category: "Personal Care",
    expiryDate: format(addDays(today, 1000), 'yyyy-MM-dd'),
    stock: 25,
    batch: "PC-005"
  },
  {
    id: 50,
    name: "Santoor Soap 4x100g",
    price: 140.00,
    category: "Personal Care",
    expiryDate: format(addDays(today, 730), 'yyyy-MM-dd'),
    stock: 20,
    batch: "PC-006"
  },
  {
    id: 51,
    name: "Pears Soap 100g",
    price: 55.00,
    category: "Personal Care",
    expiryDate: format(addDays(today, 730), 'yyyy-MM-dd'),
    stock: 25,
    batch: "PC-007"
  },
  {
    id: 52,
    name: "Head & Shoulders Shampoo 180ml",
    price: 195.00,
    category: "Personal Care",
    expiryDate: format(addDays(today, 730), 'yyyy-MM-dd'),
    stock: 15,
    batch: "PC-008"
  },
  {
    id: 53,
    name: "Clinic Plus Shampoo 340ml",
    price: 180.00,
    category: "Personal Care",
    expiryDate: format(addDays(today, 730), 'yyyy-MM-dd'),
    stock: 20,
    batch: "PC-009"
  },
  {
    id: 54,
    name: "Pond's Talcum Powder 100g",
    price: 95.00,
    category: "Personal Care",
    expiryDate: format(addDays(today, 1000), 'yyyy-MM-dd'),
    stock: 18,
    batch: "PC-010"
  },
  {
    id: 55,
    name: "Fair & Lovely 50g",
    price: 110.00,
    category: "Personal Care",
    expiryDate: format(addDays(today, 500), 'yyyy-MM-dd'),
    stock: 22,
    batch: "PC-011"
  },
  {
    id: 56,
    name: "Parachute Coconut Oil 250ml",
    price: 105.00,
    category: "Personal Care",
    expiryDate: format(addDays(today, 540), 'yyyy-MM-dd'),
    stock: 30,
    batch: "PC-012"
  },
  {
    id: 57,
    name: "Boost Health Drink 500g",
    price: 275.00,
    category: "Beverages",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 20,
    batch: "BV-005"
  },
  {
    id: 58,
    name: "Horlicks 500g",
    price: 260.00,
    category: "Beverages",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 20,
    batch: "BV-006"
  },
  {
    id: 59,
    name: "3 Roses Tea Dust 250g",
    price: 150.00,
    category: "Beverages",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 30,
    batch: "BV-007"
  },
  {
    id: 60,
    name: "Taj Mahal Tea 250g",
    price: 190.00,
    category: "Beverages",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 15,
    batch: "BV-008"
  },
  {
    id: 61,
    name: "Nescafe Sunrise 100g",
    price: 180.00,
    category: "Beverages",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 25,
    batch: "BV-009"
  },
  {
    id: 62,
    name: "Coca-Cola 750ml",
    price: 40.00,
    category: "Beverages",
    expiryDate: format(addDays(today, 90), 'yyyy-MM-dd'),
    stock: 40,
    batch: "BV-010"
  },
  {
    id: 63,
    name: "7Up 750ml",
    price: 40.00,
    category: "Beverages",
    expiryDate: format(addDays(today, 90), 'yyyy-MM-dd'),
    stock: 40,
    batch: "BV-011"
  },
  {
    id: 64,
    name: "Maaza Mango Drink 600ml",
    price: 42.00,
    category: "Beverages",
    expiryDate: format(addDays(today, 120), 'yyyy-MM-dd'),
    stock: 35,
    batch: "BV-012"
  },
  {
    id: 65,
    name: "Tropicana Mixed Fruit 1L",
    price: 110.00,
    category: "Beverages",
    expiryDate: format(addDays(today, 180), 'yyyy-MM-dd'),
    stock: 15,
    batch: "BV-013"
  },
  {
    id: 66,
    name: "Real Apple Juice 1L",
    price: 115.00,
    category: "Beverages",
    expiryDate: format(addDays(today, 180), 'yyyy-MM-dd'),
    stock: 15,
    batch: "BV-014"
  },
  {
    id: 67,
    name: "Coriander Powder 100g",
    price: 35.00,
    category: "Spices",
    expiryDate: format(addDays(today, 270), 'yyyy-MM-dd'),
    stock: 45,
    batch: "SP-005"
  },
  {
    id: 68,
    name: "Turmeric Powder 100g",
    price: 30.00,
    category: "Spices",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 50,
    batch: "SP-006"
  },
  {
    id: 69,
    name: "Chilli Powder 100g",
    price: 40.00,
    category: "Spices",
    expiryDate: format(addDays(today, 270), 'yyyy-MM-dd'),
    stock: 55,
    batch: "SP-007"
  },
  {
    id: 70,
    name: "Pepper Powder 50g",
    price: 65.00,
    category: "Spices",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 30,
    batch: "SP-008"
  },
  {
    id: 71,
    name: "Cumin Seeds (Jeera) 100g",
    price: 85.00,
    category: "Spices",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 25,
    batch: "SP-009"
  },
  {
    id: 72,
    name: "Mustard Seeds 100g",
    price: 25.00,
    category: "Spices",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 40,
    batch: "SP-010"
  },
  {
    id: 73,
    name: "Fenugreek Seeds 100g",
    price: 20.00,
    category: "Spices",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 30,
    batch: "SP-011"
  },
  {
    id: 74,
    name: "Kashmiri Chilli Powder 100g",
    price: 55.00,
    category: "Spices",
    expiryDate: format(addDays(today, 270), 'yyyy-MM-dd'),
    stock: 35,
    batch: "SP-012"
  },
  {
    id: 75,
    name: "Garam Masala 50g",
    price: 45.00,
    category: "Spices",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 40,
    batch: "SP-013"
  },
  {
    id: 76,
    name: "Meat Masala 100g",
    price: 52.00,
    category: "Spices",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 45,
    batch: "SP-014"
  },
  {
    id: 77,
    name: "Fish Masala 100g",
    price: 52.00,
    category: "Spices",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 45,
    batch: "SP-015"
  },
  {
    id: 78,
    name: "Egg 6Nos",
    price: 42.00,
    category: "Fresh Food",
    expiryDate: format(addDays(today, 15), 'yyyy-MM-dd'),
    stock: 60,
    batch: "FF-005"
  },
  {
    id: 79,
    name: "Bread (Slashed) Medium",
    price: 35.00,
    category: "Bakery",
    expiryDate: format(addDays(today, 3), 'yyyy-MM-dd'),
    stock: 25,
    batch: "BK-009"
  },
  {
    id: 80,
    name: "Bun (Pack of 4)",
    price: 20.00,
    category: "Bakery",
    expiryDate: format(addDays(today, 4), 'yyyy-MM-dd'),
    stock: 30,
    batch: "BK-010"
  },
  {
    id: 81,
    name: "Rusk 200g",
    price: 40.00,
    category: "Bakery",
    expiryDate: format(addDays(today, 20), 'yyyy-MM-dd'),
    stock: 25,
    batch: "BK-011"
  },
  {
    id: 82,
    name: "Cake (Plum) 250g",
    price: 120.00,
    category: "Bakery",
    expiryDate: format(addDays(today, 10), 'yyyy-MM-dd'),
    stock: 15,
    batch: "BK-012"
  },
  {
    id: 83,
    name: "Kadalaykka (Groundnut) 200g",
    price: 45.00,
    category: "Snacks",
    expiryDate: format(addDays(today, 60), 'yyyy-MM-dd'),
    stock: 30,
    batch: "SN-020"
  },
  {
    id: 84,
    name: "Dates (Imported) 250g",
    price: 150.00,
    category: "Dry Fruits",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 20,
    batch: "DF-001"
  },
  {
    id: 85,
    name: "Cashew Nuts 100g",
    price: 160.00,
    category: "Dry Fruits",
    expiryDate: format(addDays(today, 180), 'yyyy-MM-dd'),
    stock: 25,
    batch: "DF-002"
  },
  {
    id: 86,
    name: "Raisins 100g",
    price: 90.00,
    category: "Dry Fruits",
    expiryDate: format(addDays(today, 180), 'yyyy-MM-dd'),
    stock: 30,
    batch: "DF-003"
  },
  {
    id: 87,
    name: "Badam (Almonds) 100g",
    price: 140.00,
    category: "Dry Fruits",
    expiryDate: format(addDays(today, 270), 'yyyy-MM-dd'),
    stock: 25,
    batch: "DF-004"
  },
  {
    id: 88,
    name: "Aashirvaad Salt 1kg",
    price: 24.00,
    category: "Pantry",
    expiryDate: format(addDays(today, 730), 'yyyy-MM-dd'),
    stock: 60,
    batch: "PA-020"
  },
  {
    id: 89,
    name: "Tata Salt 1kg",
    price: 25.00,
    category: "Pantry",
    expiryDate: format(addDays(today, 730), 'yyyy-MM-dd'),
    stock: 65,
    batch: "PA-021"
  },
  {
    id: 90,
    name: "Sugar 1kg",
    price: 44.00,
    category: "Pantry",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 100,
    batch: "PA-022"
  },
  {
    id: 91,
    name: "Matchbox (Pack of 10)",
    price: 15.00,
    category: "Household",
    expiryDate: format(addDays(today, 1000), 'yyyy-MM-dd'),
    stock: 50,
    batch: "HH-050"
  },
  {
    id: 92,
    name: "Agarbatti (Incense Sticks)",
    price: 40.00,
    category: "Household",
    expiryDate: format(addDays(today, 730), 'yyyy-MM-dd'),
    stock: 45,
    batch: "HH-051"
  },
  {
    id: 93,
    name: "Dishwash Liquid 250ml",
    price: 65.00,
    category: "Household",
    expiryDate: format(addDays(today, 365), 'yyyy-MM-dd'),
    stock: 30,
    batch: "HH-052"
  },
  {
    id: 94,
    name: "Scrubber (Steel)",
    price: 15.00,
    category: "Household",
    expiryDate: format(addDays(today, 2000), 'yyyy-MM-dd'),
    stock: 60,
    batch: "HH-053"
  },
  {
    id: 95,
    name: "Scrubber (Green Pad)",
    price: 10.00,
    category: "Household",
    expiryDate: format(addDays(today, 2000), 'yyyy-MM-dd'),
    stock: 70,
    batch: "HH-054"
  },
  {
    id: 96,
    name: "Mosquito Coil (Pack)",
    price: 55.00,
    category: "Household",
    expiryDate: format(addDays(today, 1000), 'yyyy-MM-dd'),
    stock: 40,
    batch: "HH-055"
  },
  {
    id: 97,
    name: "Candles (Pack of 6)",
    price: 35.00,
    category: "Household",
    expiryDate: format(addDays(today, 2000), 'yyyy-MM-dd'),
    stock: 30,
    batch: "HH-056"
  },
  {
    id: 98,
    name: "Battery AA (Pair)",
    price: 30.00,
    category: "Household",
    expiryDate: format(addDays(today, 1000), 'yyyy-MM-dd'),
    stock: 40,
    batch: "HH-057"
  },
  {
    id: 99,
    name: "Battery AAA (Pair)",
    price: 30.00,
    category: "Household",
    expiryDate: format(addDays(today, 1000), 'yyyy-MM-dd'),
    stock: 35,
    batch: "HH-058"
  },
  {
    id: 100,
    name: "LED Bulb 9W",
    price: 90.00,
    category: "Household",
    expiryDate: format(addDays(today, 2000), 'yyyy-MM-dd'),
    stock: 50,
    batch: "HH-059"
  }
];
