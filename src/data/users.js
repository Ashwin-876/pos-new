export const users = [
    {
        id: 1,
        name: 'Admin User',
        email: 'admin@expronix.com',
        username: 'admin',
        password: '123',
        role: 'ADMIN',
        avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=10B981&color=fff'
    },
    {
        id: 2,
        name: 'Cashier One',
        email: 'cashier1@expronix.com',
        username: 'cashier1',
        password: '123',
        role: 'CASHIER',
        avatar: 'https://ui-avatars.com/api/?name=Cashier+One&background=6366f1&color=fff'
    },
    {
        id: 3,
        name: 'John Storekeeper',
        email: 'john@expronix.com',
        username: 'john',
        password: '123',
        role: 'MANAGER',
        avatar: 'https://ui-avatars.com/api/?name=John+Storekeeper&background=f59e0b&color=fff'
    }
];

export const ROLES = {
    ADMIN: 'ADMIN',
    MANAGER: 'MANAGER',
    CASHIER: 'CASHIER'
};

export const PERMISSIONS = {
    VIEW_DASHBOARD: 'view_dashboard',
    MANAGE_INVENTORY: 'manage_inventory',
    EDIT_PRICE: 'edit_price',
    DELETE_RECORD: 'delete_record',
    MANAGE_CUSTOMERS: 'manage_customers',
    MANAGE_DEALERS: 'manage_dealers',
    PERFORM_BILLING: 'perform_billing',
    VIEW_REPORTS: 'view_reports',
    VIEW_FINANCE: 'view_finance',
    MANAGE_SETTINGS: 'manage_settings',
    MANAGE_USERS: 'manage_users',
    EXPORT_DATA: 'export_data'
};

export const ROLE_PERMISSIONS = {
    [ROLES.ADMIN]: Object.values(PERMISSIONS),
    [ROLES.MANAGER]: [
        PERMISSIONS.VIEW_DASHBOARD,
        PERMISSIONS.MANAGE_INVENTORY,
        PERMISSIONS.EDIT_PRICE,
        PERMISSIONS.MANAGE_CUSTOMERS,
        PERMISSIONS.MANAGE_DEALERS,
        PERMISSIONS.PERFORM_BILLING,
        PERMISSIONS.VIEW_REPORTS,
        PERMISSIONS.VIEW_FINANCE
    ],
    [ROLES.CASHIER]: [
        PERMISSIONS.PERFORM_BILLING,
        PERMISSIONS.MANAGE_CUSTOMERS
    ]
};
