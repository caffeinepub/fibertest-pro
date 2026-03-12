import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ProjectSummary {
    generalTestPassCount: bigint;
    otdrRecordPassCount: bigint;
    tubeRecordCount: bigint;
    generalTestCount: bigint;
    photoRecordCount: bigint;
    vflRecordCount: bigint;
    otdrRecordCount: bigint;
    lossTestFailCount: bigint;
    vflRecordPassCount: bigint;
    generalTestFailCount: bigint;
    otdrRecordFailCount: bigint;
    projectId: bigint;
    vflRecordFailCount: bigint;
    lossTestCount: bigint;
    lossTestPassCount: bigint;
}
export interface PhotoRecord {
    id: bigint;
    projectId: bigint;
    caption: string;
    blobId: string;
    uploadedAt: string;
    uploadedBy: string;
}
export interface OTDRRecord {
    id: bigint;
    fiberLabel: string;
    testDate: string;
    testedBy: string;
    totalLoss: number;
    maxReflectance: number;
    distanceKm: number;
    projectId: bigint;
    notes: string;
    wavelength: string;
    eventCount: bigint;
    tubeColor: string;
    passed: boolean;
    fileReference: string;
}
export interface GeneralTest {
    id: bigint;
    fiberLabel: string;
    value: number;
    testDate: string;
    unit: string;
    testType: string;
    testedBy: string;
    projectId: bigint;
    notes: string;
    passed: boolean;
}
export interface LossTest {
    id: bigint;
    fiberLabel: string;
    testDate: string;
    testedBy: string;
    projectId: bigint;
    notes: string;
    wavelength: string;
    tubeColor: string;
    directionAB: number;
    directionBA: number;
    passed: boolean;
    passFailThreshold: number;
}
export interface VFLRecord {
    id: bigint;
    fiberLabel: string;
    result: string;
    faultLocation: string;
    testDate: string;
    testedBy: string;
    projectId: bigint;
    notes: string;
    tubeColor: string;
}
export interface Project {
    id: bigint;
    status: string;
    technicianName: string;
    date: string;
    name: string;
    createdAt: string;
    createdBy: Principal;
    description: string;
    cableType: string;
    location: string;
}
export interface UserProfile {
    name: string;
    role: string;
}
export interface TubeRecord {
    id: bigint;
    projectId: bigint;
    notes: string;
    tubeNumber: bigint;
    fiberCount: bigint;
    tubeColor: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createGeneralTest(test: GeneralTest): Promise<bigint>;
    createLossTest(test: LossTest): Promise<bigint>;
    createOtdrRecord(record: OTDRRecord): Promise<bigint>;
    createPhotoRecord(record: PhotoRecord): Promise<bigint>;
    createProject(project: Project): Promise<bigint>;
    createTubeRecord(record: TubeRecord): Promise<bigint>;
    createVflRecord(record: VFLRecord): Promise<bigint>;
    deleteGeneralTest(id: bigint): Promise<void>;
    deleteLossTest(id: bigint): Promise<void>;
    deleteOtdrRecord(id: bigint): Promise<void>;
    deletePhotoRecord(id: bigint): Promise<void>;
    deleteProject(id: bigint): Promise<void>;
    deleteTubeRecord(id: bigint): Promise<void>;
    deleteVflRecord(id: bigint): Promise<void>;
    getAllProjects(): Promise<Array<Project>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getGeneralTest(id: bigint): Promise<GeneralTest | null>;
    getGeneralTestsByProject(projectId: bigint): Promise<Array<GeneralTest>>;
    getLossTest(id: bigint): Promise<LossTest | null>;
    getLossTestsByProject(projectId: bigint): Promise<Array<LossTest>>;
    getOtdrRecord(id: bigint): Promise<OTDRRecord | null>;
    getOtdrRecordsByProject(projectId: bigint): Promise<Array<OTDRRecord>>;
    getPhotoRecord(id: bigint): Promise<PhotoRecord | null>;
    getPhotoRecordsByProject(projectId: bigint): Promise<Array<PhotoRecord>>;
    getProject(id: bigint): Promise<Project | null>;
    getProjectSummary(projectId: bigint): Promise<ProjectSummary>;
    getTubeRecord(id: bigint): Promise<TubeRecord | null>;
    getTubeRecordsByProject(projectId: bigint): Promise<Array<TubeRecord>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getVflRecord(id: bigint): Promise<VFLRecord | null>;
    getVflRecordsByProject(projectId: bigint): Promise<Array<VFLRecord>>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateGeneralTest(test: GeneralTest): Promise<void>;
    updateLossTest(test: LossTest): Promise<void>;
    updateOtdrRecord(record: OTDRRecord): Promise<void>;
    updatePhotoRecord(record: PhotoRecord): Promise<void>;
    updateProject(project: Project): Promise<void>;
    updateTubeRecord(record: TubeRecord): Promise<void>;
    updateVflRecord(record: VFLRecord): Promise<void>;
}
