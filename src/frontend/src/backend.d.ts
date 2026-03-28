import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Job {
    status: JobStatus;
    colorMode: string;
    owner: Principal;
    blob: ExternalBlob;
    jobId: JobId;
    paperSize: string;
    filename: string;
    notes: string;
    timestamp: Time;
    copies: bigint;
}
export type Time = bigint;
export type JobId = bigint;
export enum JobStatus {
    pending = "pending",
    printed = "printed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteJob(id: JobId): Promise<void>;
    deleteOldJobs(): Promise<void>;
    getAllJobs(): Promise<Array<Job>>;
    getCallerUserRole(): Promise<UserRole>;
    getMyJobs(): Promise<Array<Job>>;
    getPendingJobs(): Promise<Array<Job>>;
    getPrintedJobs(): Promise<Array<Job>>;
    isCallerAdmin(): Promise<boolean>;
    markJobPrinted(id: JobId): Promise<void>;
    submitJob(copies: bigint, paperSize: string, colorMode: string, notes: string, blob: ExternalBlob, filename: string): Promise<JobId>;
}
