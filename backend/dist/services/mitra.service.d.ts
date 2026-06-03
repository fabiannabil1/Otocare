export declare const loginMitra: (phone: string, password: string) => Promise<{
    user: {
        id: string;
        name: string;
        phone: string;
        role: import("@prisma/client").$Enums.Role;
    };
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
    token: string;
}>;
export declare const registerMitra: (name: string, ownerName: string, phone: string, address: string, password: string, imageUrl?: string) => Promise<{
    message: string;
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
    };
}>;
export declare const getActiveJobs: (mitraId: string) => Promise<({
    customer: {
        phone: string;
        name: string;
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
export declare const getJobDetail: (orderId: string, mitraId: string) => Promise<{
    customer: {
        phone: string;
        name: string;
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
}>;
export declare const getJobHistory: (mitraId: string) => Promise<({
    customer: {
        phone: string;
        name: string;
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
export declare const addExtraItems: (orderId: string, mitraId: string, itemIds: string[]) => Promise<{
    customer: {
        phone: string;
        name: string;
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
}>;
export declare const inputDiagnosis: (orderId: string, mitraId: string, diagnosis: string, inspectionNotes?: string) => Promise<{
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
export declare const getMitraProducts: (mitraId: string) => Promise<{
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
export declare const addMitraProduct: (mitraId: string, data: {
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
export declare const deleteMitraProduct: (id: string, mitraId: string) => Promise<{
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
export declare const confirmUnitReceipt: (mitraId: string, orderId: string) => Promise<{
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
export declare const updateMitraJobStatus: (mitraId: string, jobId: string, status: string) => Promise<{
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
export declare const getMitraProfile: (mitraId: string) => Promise<{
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
}>;
export declare const updateMitraProfile: (mitraId: string, data: {
    name?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
    imageUrl?: string;
    maxCapacity?: number;
    currentServiceCount?: number;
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
export declare const getMechanics: (mitraId: string) => Promise<{
    id: string;
    phone: string;
    name: string;
    createdAt: Date;
}[]>;
export declare const addMechanic: (mitraId: string, data: {
    name: string;
    phone: string;
    password?: string;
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
export declare const deleteMechanic: (mitraId: string, mechanicId: string) => Promise<{
    id: string;
    phone: string;
    name: string;
    password: string;
    role: import("@prisma/client").$Enums.Role;
    address: string | null;
    createdAt: Date;
    managedByMitraId: string | null;
}>;
export declare const assignMechanicToOrder: (mitraId: string, orderId: string, mechanicId: string) => Promise<{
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
//# sourceMappingURL=mitra.service.d.ts.map