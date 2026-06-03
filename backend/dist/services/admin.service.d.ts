export declare const getAllMasterItems: () => Promise<{
    id: string;
    name: string;
    createdAt: Date;
    type: import("@prisma/client").$Enums.ItemType;
    price: number;
    description: string | null;
    imageUrl: string | null;
    mitraId: string | null;
    deletedAt: Date | null;
}[]>;
export declare const createMasterItem: (data: {
    name: string;
    type: "SERVICE" | "PART";
    price: number;
    description?: string;
    imageUrl?: string;
}) => Promise<{
    id: string;
    name: string;
    createdAt: Date;
    type: import("@prisma/client").$Enums.ItemType;
    price: number;
    description: string | null;
    imageUrl: string | null;
    mitraId: string | null;
    deletedAt: Date | null;
}>;
export declare const updateMasterItem: (id: string, data: {
    name?: string;
    price?: number;
    description?: string;
    imageUrl?: string;
}) => Promise<{
    id: string;
    name: string;
    createdAt: Date;
    type: import("@prisma/client").$Enums.ItemType;
    price: number;
    description: string | null;
    imageUrl: string | null;
    mitraId: string | null;
    deletedAt: Date | null;
}>;
export declare const deleteMasterItem: (id: string) => Promise<{
    id: string;
    name: string;
    createdAt: Date;
    type: import("@prisma/client").$Enums.ItemType;
    price: number;
    description: string | null;
    imageUrl: string | null;
    mitraId: string | null;
    deletedAt: Date | null;
}>;
export declare const getAllOrders: (status?: string) => Promise<({
    mitra: ({
        user: {
            phone: string;
        };
    } & {
        id: string;
        name: string;
        address: string;
        createdAt: Date;
        imageUrl: string | null;
        userId: string;
        status: import("@prisma/client").$Enums.MitraStatus;
        latitude: number | null;
        longitude: number | null;
        maxCapacity: number;
        currentServiceCount: number;
    }) | null;
    customer: {
        id: string;
        phone: string;
        name: string;
        address: string | null;
    };
    vehicle: {
        id: string;
        createdAt: Date;
        plateNumber: string;
        brand: string;
        model: string | null;
        nickname: string | null;
        customerId: string;
    };
    items: ({
        item: {
            id: string;
            name: string;
            createdAt: Date;
            type: import("@prisma/client").$Enums.ItemType;
            price: number;
            description: string | null;
            imageUrl: string | null;
            mitraId: string | null;
            deletedAt: Date | null;
        };
    } & {
        id: string;
        quantity: number;
        priceSnapshot: number;
        isApproved: boolean;
        itemId: string;
        orderId: string;
    })[];
} & {
    id: string;
    createdAt: Date;
    mitraId: string | null;
    status: import("@prisma/client").$Enums.OrderStatus;
    latitude: number | null;
    longitude: number | null;
    customerId: string;
    ticketId: string;
    serviceType: import("@prisma/client").$Enums.ServiceType;
    complaint: string;
    diagnosis: string | null;
    inspectionNotes: string | null;
    pickupAddress: string | null;
    serviceCost: number;
    deliveryFee: number;
    totalPrice: number;
    pickupSchedule: Date | null;
    updatedAt: Date;
    driverId: string | null;
    vehicleId: string;
})[]>;
export declare const getOrderDetail: (orderId: string) => Promise<{
    mitra: ({
        user: {
            phone: string;
            name: string;
        };
    } & {
        id: string;
        name: string;
        address: string;
        createdAt: Date;
        imageUrl: string | null;
        userId: string;
        status: import("@prisma/client").$Enums.MitraStatus;
        latitude: number | null;
        longitude: number | null;
        maxCapacity: number;
        currentServiceCount: number;
    }) | null;
    customer: {
        id: string;
        phone: string;
        name: string;
        password: string;
        role: import("@prisma/client").$Enums.Role;
        address: string | null;
        createdAt: Date;
        managedByMitraId: string | null;
    };
    vehicle: {
        id: string;
        createdAt: Date;
        plateNumber: string;
        brand: string;
        model: string | null;
        nickname: string | null;
        customerId: string;
    };
    items: ({
        item: {
            id: string;
            name: string;
            createdAt: Date;
            type: import("@prisma/client").$Enums.ItemType;
            price: number;
            description: string | null;
            imageUrl: string | null;
            mitraId: string | null;
            deletedAt: Date | null;
        };
    } & {
        id: string;
        quantity: number;
        priceSnapshot: number;
        isApproved: boolean;
        itemId: string;
        orderId: string;
    })[];
    payment: {
        id: string;
        createdAt: Date;
        status: import("@prisma/client").$Enums.PaymentStatus;
        updatedAt: Date;
        amount: number;
        paymentMethod: import("@prisma/client").$Enums.PaymentMethod | null;
        referenceCode: string | null;
        paidAt: Date | null;
        orderId: string;
    } | null;
    statusHistory: {
        id: string;
        createdAt: Date;
        status: import("@prisma/client").$Enums.OrderStatus;
        notes: string | null;
        orderId: string;
    }[];
} & {
    id: string;
    createdAt: Date;
    mitraId: string | null;
    status: import("@prisma/client").$Enums.OrderStatus;
    latitude: number | null;
    longitude: number | null;
    customerId: string;
    ticketId: string;
    serviceType: import("@prisma/client").$Enums.ServiceType;
    complaint: string;
    diagnosis: string | null;
    inspectionNotes: string | null;
    pickupAddress: string | null;
    serviceCost: number;
    deliveryFee: number;
    totalPrice: number;
    pickupSchedule: Date | null;
    updatedAt: Date;
    driverId: string | null;
    vehicleId: string;
}>;
export declare const dispatchOrder: (orderId: string, driverId: string, mitraId: string) => Promise<{
    mitra: ({
        user: {
            phone: string;
        };
    } & {
        id: string;
        name: string;
        address: string;
        createdAt: Date;
        imageUrl: string | null;
        userId: string;
        status: import("@prisma/client").$Enums.MitraStatus;
        latitude: number | null;
        longitude: number | null;
        maxCapacity: number;
        currentServiceCount: number;
    }) | null;
    customer: {
        phone: string;
        name: string;
    };
    driver: {
        phone: string;
        name: string;
    } | null;
    items: ({
        item: {
            id: string;
            name: string;
            createdAt: Date;
            type: import("@prisma/client").$Enums.ItemType;
            price: number;
            description: string | null;
            imageUrl: string | null;
            mitraId: string | null;
            deletedAt: Date | null;
        };
    } & {
        id: string;
        quantity: number;
        priceSnapshot: number;
        isApproved: boolean;
        itemId: string;
        orderId: string;
    })[];
    statusHistory: {
        id: string;
        createdAt: Date;
        status: import("@prisma/client").$Enums.OrderStatus;
        notes: string | null;
        orderId: string;
    }[];
} & {
    id: string;
    createdAt: Date;
    mitraId: string | null;
    status: import("@prisma/client").$Enums.OrderStatus;
    latitude: number | null;
    longitude: number | null;
    customerId: string;
    ticketId: string;
    serviceType: import("@prisma/client").$Enums.ServiceType;
    complaint: string;
    diagnosis: string | null;
    inspectionNotes: string | null;
    pickupAddress: string | null;
    serviceCost: number;
    deliveryFee: number;
    totalPrice: number;
    pickupSchedule: Date | null;
    updatedAt: Date;
    driverId: string | null;
    vehicleId: string;
}>;
export declare const updateOrderStatus: (orderId: string, status: string) => Promise<{
    mitra: ({
        user: {
            phone: string;
        };
    } & {
        id: string;
        name: string;
        address: string;
        createdAt: Date;
        imageUrl: string | null;
        userId: string;
        status: import("@prisma/client").$Enums.MitraStatus;
        latitude: number | null;
        longitude: number | null;
        maxCapacity: number;
        currentServiceCount: number;
    }) | null;
    customer: {
        phone: string;
        name: string;
    };
    driver: {
        phone: string;
        name: string;
    } | null;
    items: ({
        item: {
            id: string;
            name: string;
            createdAt: Date;
            type: import("@prisma/client").$Enums.ItemType;
            price: number;
            description: string | null;
            imageUrl: string | null;
            mitraId: string | null;
            deletedAt: Date | null;
        };
    } & {
        id: string;
        quantity: number;
        priceSnapshot: number;
        isApproved: boolean;
        itemId: string;
        orderId: string;
    })[];
    statusHistory: {
        id: string;
        createdAt: Date;
        status: import("@prisma/client").$Enums.OrderStatus;
        notes: string | null;
        orderId: string;
    }[];
} & {
    id: string;
    createdAt: Date;
    mitraId: string | null;
    status: import("@prisma/client").$Enums.OrderStatus;
    latitude: number | null;
    longitude: number | null;
    customerId: string;
    ticketId: string;
    serviceType: import("@prisma/client").$Enums.ServiceType;
    complaint: string;
    diagnosis: string | null;
    inspectionNotes: string | null;
    pickupAddress: string | null;
    serviceCost: number;
    deliveryFee: number;
    totalPrice: number;
    pickupSchedule: Date | null;
    updatedAt: Date;
    driverId: string | null;
    vehicleId: string;
}>;
export declare const getAllMitra: () => Promise<({
    user: {
        id: string;
        phone: string;
        name: string;
    };
} & {
    id: string;
    name: string;
    address: string;
    createdAt: Date;
    imageUrl: string | null;
    userId: string;
    status: import("@prisma/client").$Enums.MitraStatus;
    latitude: number | null;
    longitude: number | null;
    maxCapacity: number;
    currentServiceCount: number;
})[]>;
export declare const createMitra: (data: {
    name: string;
    ownerName: string;
    phone: string;
    address: string;
    password: string;
}) => Promise<{
    id: string;
    name: string;
    address: string;
    createdAt: Date;
    imageUrl: string | null;
    userId: string;
    status: import("@prisma/client").$Enums.MitraStatus;
    latitude: number | null;
    longitude: number | null;
    maxCapacity: number;
    currentServiceCount: number;
}>;
export declare const updateMitra: (id: string, data: {
    name?: string;
    address?: string;
    status?: "ACTIVE" | "INACTIVE";
}) => Promise<{
    id: string;
    name: string;
    address: string;
    createdAt: Date;
    imageUrl: string | null;
    userId: string;
    status: import("@prisma/client").$Enums.MitraStatus;
    latitude: number | null;
    longitude: number | null;
    maxCapacity: number;
    currentServiceCount: number;
}>;
export declare const getAllDrivers: () => Promise<{
    id: string;
    phone: string;
    name: string;
    password: string;
    role: import("@prisma/client").$Enums.Role;
    address: string | null;
    createdAt: Date;
    managedByMitraId: string | null;
}[]>;
export declare const createDriver: (data: {
    name: string;
    phone: string;
    password: string;
    address?: string;
}) => Promise<{
    id: string;
    phone: string;
    name: string;
    password: string;
    role: import("@prisma/client").$Enums.Role;
    address: string | null;
    createdAt: Date;
    managedByMitraId: string | null;
}>;
export declare const getDashboardStats: () => Promise<{
    totalOrders: number;
    pendingOrders: number;
    activeOrders: number;
    completedOrders: number;
    todayOrders: number;
    pendingMitra: ({
        user: {
            id: string;
            phone: string;
            name: string;
            password: string;
            role: import("@prisma/client").$Enums.Role;
            address: string | null;
            createdAt: Date;
            managedByMitraId: string | null;
        };
    } & {
        id: string;
        name: string;
        address: string;
        createdAt: Date;
        imageUrl: string | null;
        userId: string;
        status: import("@prisma/client").$Enums.MitraStatus;
        latitude: number | null;
        longitude: number | null;
        maxCapacity: number;
        currentServiceCount: number;
    })[];
    totalMitra: number;
    activeMitra: number;
    totalDrivers: number;
    totalCustomers: number;
    totalRevenue: number;
    todayRevenue: number;
}>;
//# sourceMappingURL=admin.service.d.ts.map