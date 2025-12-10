export interface ProcessingMaterial {
    id: string;
    name: string;
    quantity: number;
    totalNeeded: number;
    collected: number;
    processingType?: string;
    notes?: string;
}

export interface ShipRequirement {
    id: string;
    name: string;
    completed: boolean;
    progress: number;
    completedCount: number;
    totalCount: number;
}
