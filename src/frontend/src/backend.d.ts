import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Result_4 = {
    __kind__: "ok";
    ok: Array<Order>;
} | {
    __kind__: "err";
    err: string;
};
export interface Product {
    id: bigint;
    name: string;
    description: string;
    stock: bigint;
    imageUrl: string;
    category: string;
    price: number;
}
export type Result_2 = {
    __kind__: "ok";
    ok: LoginResult;
} | {
    __kind__: "err";
    err: string;
};
export type Result = {
    __kind__: "ok";
    ok: string;
} | {
    __kind__: "err";
    err: string;
};
export type Result_3 = {
    __kind__: "ok";
    ok: Array<UserInfo>;
} | {
    __kind__: "err";
    err: string;
};
export interface Order {
    id: bigint;
    status: string;
    userId: bigint;
    createdAt: bigint;
    shippingAddress: ShippingAddress;
    items: Array<OrderItem>;
    totalPrice: number;
}
export interface ShippingAddress {
    city: string;
    name: string;
    address: string;
    pincode: string;
}
export interface OrderItem {
    productId: bigint;
    quantity: bigint;
    price: number;
}
export interface LoginResult {
    id: bigint;
    name: string;
    role: string;
    email: string;
}
export interface UserInfo {
    id: bigint;
    name: string;
    createdAt: bigint;
    role: string;
    email: string;
}
export interface UserProfile {
    username: string;
    email: string;
}
export type Result_1 = {
    __kind__: "ok";
    ok: bigint;
} | {
    __kind__: "err";
    err: string;
};
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(name: string, price: number, description: string, imageUrl: string, category: string, stock: bigint, callerEmail: string): Promise<Result_1>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteProduct(id: bigint, callerEmail: string): Promise<Result>;
    getAllOrders(callerEmail: string): Promise<Result_4>;
    getAllUsers(callerEmail: string): Promise<Result_3>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getProduct(id: bigint): Promise<Product | null>;
    getProducts(): Promise<Array<Product>>;
    getUserOrders(userId: bigint): Promise<Array<Order>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    login(email: string, password: string): Promise<Result_2>;
    placeOrder(userId: bigint, items: Array<OrderItem>, shippingAddress: ShippingAddress): Promise<Result_1>;
    register(name: string, email: string, password: string): Promise<Result_1>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateOrderStatus(orderId: bigint, status: string, callerEmail: string): Promise<Result>;
    updateProduct(id: bigint, name: string, price: number, description: string, imageUrl: string, category: string, stock: bigint, callerEmail: string): Promise<Result>;
}
