import { Request, Response } from 'express';
export declare const getDashboard: (_req: Request, res: Response) => Promise<void>;
export declare const getMasterData: (_req: Request, res: Response) => Promise<void>;
export declare const createMasterItem: (req: Request, res: Response) => Promise<void>;
export declare const updateMasterItem: (req: Request, res: Response) => Promise<void>;
export declare const deleteMasterItem: (req: Request, res: Response) => Promise<void>;
export declare const getAllOrders: (req: Request, res: Response) => Promise<void>;
export declare const getOrderDetail: (req: Request, res: Response) => Promise<void>;
export declare const dispatchOrder: (req: Request, res: Response) => Promise<void>;
export declare const updateOrderStatus: (req: Request, res: Response) => Promise<void>;
export declare const getAllMitra: (_req: Request, res: Response) => Promise<void>;
export declare const createMitra: (req: Request, res: Response) => Promise<void>;
export declare const updateMitra: (req: Request, res: Response) => Promise<void>;
export declare const getAllDrivers: (_req: Request, res: Response) => Promise<void>;
export declare const createDriver: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=admin.controller.d.ts.map