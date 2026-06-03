export declare const registerCustomer: (name: string, phone: string, password: string, address?: string) => Promise<{
    user: {
        id: string;
        name: string;
        phone: string;
        role: import("@prisma/client").$Enums.Role;
    };
    token: string;
}>;
export declare const loginUser: (phone: string, password: string) => Promise<{
    user: {
        id: string;
        name: string;
        phone: string;
        role: import("@prisma/client").$Enums.Role;
    };
    token: string;
}>;
export declare const getServiceCatalog: (mitraId?: string) => Promise<{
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
export declare const getActiveMitra: () => Promise<{
    id: string;
    name: string;
    ownerName: string;
    address: string;
    phone: string;
    imageUrl: string | null;
    latitude: number | null;
    longitude: number | null;
}[]>;
export declare const registerVehicle: (customerId: string, plateNumber: string, brand: string, model?: string, nickname?: string) => Promise<{
    id: string;
    createdAt: Date;
    plateNumber: string;
    brand: string;
    model: string | null;
    nickname: string | null;
    customerId: string;
}>;
export declare const getMyVehicles: (customerId: string) => Promise<{
    id: string;
    createdAt: Date;
    plateNumber: string;
    brand: string;
    model: string | null;
    nickname: string | null;
    customerId: string;
}[]>;
export declare const renameVehicle: (customerId: string, vehicleId: string, nickname: string) => Promise<{
    id: string;
    createdAt: Date;
    plateNumber: string;
    brand: string;
    model: string | null;
    nickname: string | null;
    customerId: string;
}>;
export declare const createOrder: (customerId: string, data: {
    mitraId: string;
    vehicleId: string;
    complaint: string;
    pickupSchedule?: string;
    address: string;
    latitude?: number;
    longitude?: number;
    serviceType: "PICKUP_DELIVERY" | "ON_SITE";
    serviceIds: string[];
}) => Promise<{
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
export declare const getMyOrders: (userId: string, role: string) => Promise<({
    mitra: {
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
    } | null;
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
})[]>;
export declare const getOrderDetail: (orderId: string, userId: string, role: string) => Promise<{
    mitra: {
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
    } | null;
    driver: {
        id: string;
        phone: string;
        name: string;
        password: string;
        role: import("@prisma/client").$Enums.Role;
        address: string | null;
        createdAt: Date;
        managedByMitraId: string | null;
    } | null;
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
export declare const approveAdditionalItems: (orderId: string, customerId: string, approve: boolean) => Promise<{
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
}>;
export declare const driverUpdateOrderStatus: (orderId: string, driverId: string, status: string) => Promise<{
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
export declare const getProfile: (userId: string) => Promise<{
    id: string;
    phone: string;
    name: string;
    role: import("@prisma/client").$Enums.Role;
    address: string | null;
    createdAt: Date;
}>;
export declare const updateProfile: (userId: string, data: {
    name?: string;
    phone?: string;
    address?: string;
}) => Promise<{
    id: string;
    phone: string;
    name: string;
    role: import("@prisma/client").$Enums.Role;
    address: string | null;
}>;
export declare const getAddresses: (userId: string) => Promise<{
    id: string;
    address: string;
    createdAt: Date;
    userId: string;
    latitude: number | null;
    longitude: number | null;
    label: string;
    isDefault: boolean;
}[]>;
export declare const addAddress: (userId: string, data: {
    label: string;
    address: string;
    latitude?: number;
    longitude?: number;
    isDefault?: boolean;
}) => Promise<{
    id: string;
    address: string;
    createdAt: Date;
    userId: string;
    latitude: number | null;
    longitude: number | null;
    label: string;
    isDefault: boolean;
}>;
export declare const updateAddress: (userId: string, addressId: string, data: {
    label?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
}) => Promise<{
    id: string;
    address: string;
    createdAt: Date;
    userId: string;
    latitude: number | null;
    longitude: number | null;
    label: string;
    isDefault: boolean;
}>;
export declare const deleteAddress: (userId: string, addressId: string) => Promise<{
    message: string;
}>;
export declare const setDefaultAddress: (userId: string, addressId: string) => Promise<{
    id: string;
    address: string;
    createdAt: Date;
    userId: string;
    latitude: number | null;
    longitude: number | null;
    label: string;
    isDefault: boolean;
}>;
//# sourceMappingURL=user.service.d.ts.map