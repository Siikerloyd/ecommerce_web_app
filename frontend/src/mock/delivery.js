/**
 * Mock data for Delivery Management dashboards (Admin + Delivery role).
 * Mirrors the actual backend schema:
 *   - delivery_profiles: delivery_id, user_id, vehicle_type, license_number, status (AVAILABLE|BUSY|OFFLINE)
 *   - orders: order_id, order_number, status, total_price, created_at, delivery_id, address_id
 *   - users: user_id, first_name, last_name, email, phone_number, role
 *   - addresses: street, city, postal_code, country, phone_number
 *   - order_items: product_id, product_name, quantity, price
 *
 * Assignment rule (from backend):
 *   - Only orders with status = "SHIPPED" can be assigned.
 *   - On assignment, order status becomes "OUT_FOR_DELIVERY".
 *
 * Delivery personnel availability statuses:
 *   AVAILABLE | BUSY | OFFLINE   (PATCH /delivery/status)
 *
 * Order statuses:
 *   PENDING | CONFIRMED | PREPARING | SHIPPED | OUT_FOR_DELIVERY | DELIVERED | CANCELLED
 */

// --- Delivery Personnel ---
export const MOCK_DELIVERY_PERSONNEL = [
  {
    delivery_id: 1,
    user_id: 101,
    first_name: "Karim",
    last_name: "Benali",
    email: "karim.benali@zento-delivery.com",
    phone_number: "+213 555 0101",
    role: "DELIVERY",
    vehicle_type: "MOTORCYCLE",
    license_number: "ALG-MTC-4421",
    status: "AVAILABLE",
    // address (default address of this delivery person)
    street: "12 Rue Didouche Mourad",
    city: "Algiers",
    postal_code: "16000",
    country: "Algeria",
    address_phone_number: "+213 555 0101",
  },
  {
    delivery_id: 2,
    user_id: 102,
    first_name: "Amira",
    last_name: "Saidi",
    email: "amira.saidi@zento-delivery.com",
    phone_number: "+213 555 0202",
    role: "DELIVERY",
    vehicle_type: "CAR",
    license_number: "ALG-CAR-8832",
    status: "BUSY",
    street: "5 Boulevard Zighout Youcef",
    city: "Oran",
    postal_code: "31000",
    country: "Algeria",
    address_phone_number: "+213 555 0202",
  },
  {
    delivery_id: 3,
    user_id: 103,
    first_name: "Yacine",
    last_name: "Meziane",
    email: "yacine.meziane@zento-delivery.com",
    phone_number: "+213 555 0303",
    role: "DELIVERY",
    vehicle_type: "BICYCLE",
    license_number: "ALG-BCY-1104",
    status: "OFFLINE",
    street: "8 Rue du 1er Novembre",
    city: "Constantine",
    postal_code: "25000",
    country: "Algeria",
    address_phone_number: "+213 555 0303",
  },
  {
    delivery_id: 4,
    user_id: 104,
    first_name: "Lina",
    last_name: "Chouaib",
    email: "lina.chouaib@zento-delivery.com",
    phone_number: "+213 555 0404",
    role: "DELIVERY",
    vehicle_type: "MOTORCYCLE",
    license_number: "ALG-MTC-7733",
    status: "AVAILABLE",
    street: "3 Avenue des Frères Bouadou",
    city: "Blida",
    postal_code: "09000",
    country: "Algeria",
    address_phone_number: "+213 555 0404",
  },
];

// --- Orders (for Admin view) ---
export const MOCK_ADMIN_ORDERS = [
  {
    order_id: 1001,
    order_number: "ZNT-2026-1001",
    status: "SHIPPED",
    total_price: "149.99",
    created_at: "2026-11-20T09:14:00.000Z",
    delivery_id: null,
    // customer
    user_id: 201,
    first_name: "Sara",
    last_name: "Mansouri",
    phone_number: "+213 661 110011",
    // address
    street: "24 Rue Hamani",
    city: "Algiers",
    postal_code: "16001",
    country: "Algeria",
    address_phone_number: "+213 661 110011",
    // items
    items: [
      { product_id: 14, product_name: "ZENTO ProAudio X1 Headphones", quantity: 1, price: "149.99" },
    ],
  },
  {
    order_id: 1002,
    order_number: "ZNT-2026-1002",
    status: "SHIPPED",
    total_price: "349.00",
    created_at: "2026-11-21T11:30:00.000Z",
    delivery_id: null,
    user_id: 202,
    first_name: "Omar",
    last_name: "Djemaa",
    phone_number: "+213 770 220022",
    street: "7 Cité Champ de Manœuvre",
    city: "Annaba",
    postal_code: "23000",
    country: "Algeria",
    address_phone_number: "+213 770 220022",
    items: [
      { product_id: 8, product_name: "ZENTO UltraView 4K Monitor", quantity: 1, price: "299.00" },
      { product_id: 3, product_name: "ZENTO MechKey Pro Keyboard", quantity: 1, price: "50.00" },
    ],
  },
  {
    order_id: 1003,
    order_number: "ZNT-2026-1003",
    status: "OUT_FOR_DELIVERY",
    total_price: "89.00",
    created_at: "2026-11-19T08:00:00.000Z",
    delivery_id: 2,
    user_id: 203,
    first_name: "Nadia",
    last_name: "Ferhat",
    phone_number: "+213 540 330033",
    street: "19 Boulevard Colonel Amirouche",
    city: "Béjaïa",
    postal_code: "06000",
    country: "Algeria",
    address_phone_number: "+213 540 330033",
    items: [
      { product_id: 5, product_name: "ZENTO SmartHub 7-Port USB-C", quantity: 1, price: "89.00" },
    ],
  },
  {
    order_id: 1004,
    order_number: "ZNT-2026-1004",
    status: "OUT_FOR_DELIVERY",
    total_price: "219.98",
    created_at: "2026-11-22T14:00:00.000Z",
    delivery_id: 1,
    user_id: 204,
    first_name: "Bilal",
    last_name: "Haddad",
    phone_number: "+213 661 440044",
    street: "10 Rue Larbi Ben M'Hidi",
    city: "Tlemcen",
    postal_code: "13000",
    country: "Algeria",
    address_phone_number: "+213 661 440044",
    items: [
      { product_id: 2, product_name: "ZENTO SlimPad Pro 13 Sleeve", quantity: 2, price: "109.99" },
    ],
  },
  {
    order_id: 1005,
    order_number: "ZNT-2026-1005",
    status: "DELIVERED",
    total_price: "499.00",
    created_at: "2026-11-15T10:00:00.000Z",
    delivery_id: 2,
    user_id: 205,
    first_name: "Rania",
    last_name: "Zerrouk",
    phone_number: "+213 770 550055",
    street: "33 Cité Bastos",
    city: "Algiers",
    postal_code: "16010",
    country: "Algeria",
    address_phone_number: "+213 770 550055",
    items: [
      { product_id: 1, product_name: "ZENTO A9 Wireless Earbuds", quantity: 1, price: "499.00" },
    ],
  },
  {
    order_id: 1006,
    order_number: "ZNT-2026-1006",
    status: "PREPARING",
    total_price: "75.00",
    created_at: "2026-11-26T16:45:00.000Z",
    delivery_id: null,
    user_id: 206,
    first_name: "Djamel",
    last_name: "Achour",
    phone_number: "+213 660 660066",
    street: "2 Allée des Jasmins",
    city: "Sétif",
    postal_code: "19000",
    country: "Algeria",
    address_phone_number: "+213 660 660066",
    items: [
      { product_id: 7, product_name: "ZENTO NanoStick USB Drive 256GB", quantity: 3, price: "25.00" },
    ],
  },
];

// --- Delivery personnel availability statuses (from validator) ---
export const DELIVERY_AVAILABILITY_STATUSES = ["AVAILABLE", "BUSY", "OFFLINE"];

// --- Order statuses (from orders service) ---
export const ORDER_STATUS_LABELS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

// --- Vehicle type labels ---
export const VEHICLE_TYPE_LABELS = {
  MOTORCYCLE: "Motorcycle",
  CAR: "Car",
  BICYCLE: "Bicycle",
  VAN: "Van",
  TRUCK: "Truck",
};

// --- Delivery availability status labels ---
export const AVAILABILITY_STATUS_LABELS = {
  AVAILABLE: "Available",
  BUSY: "Busy",
  OFFLINE: "Offline",
};
