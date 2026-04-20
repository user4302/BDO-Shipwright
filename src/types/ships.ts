export interface ProcessingMaterialProgress {
    name: string;
    collected: number;
}

export interface ProcessingProgress {
    itemName: string;
    materials: ProcessingMaterialProgress[];
}

export interface BarteringMaterialProgress {
    name: string;
    collected: number;
}

export interface BarteringProgress {
    itemName: string;
    materials: BarteringMaterialProgress[];
}

export interface MaterialRequirement {
    item: string;
    quantity: number;
    collected?: number;
    methods: string[];
    bdo_item_id: number;
    processingProgress?: ProcessingProgress[];
    barteringProgress?: BarteringProgress[];
}

export interface Ship {
    id: number;
    ship_name: string;
    isCompleted?: boolean;
    requirements: MaterialRequirement[];
}

export interface TrackedRequirement {
    item: string;
    collected: number;
    processingProgress?: ProcessingProgress[];
    barteringProgress?: BarteringProgress[];
}

export interface TrackedShip {
    id: number;
    isCompleted: boolean;
    requirements: TrackedRequirement[];
}

export interface TrackedData {
    version: string;
    lastUpdated: string;
    ships: TrackedShip[];
    goalShipId?: number;
}

export interface ShipListProps {
    ships: Ship[];
    onShipSelect: (ship: Ship) => void;
}

export interface ShipDetailsProps {
    ship: Ship;
    onBack: () => void;
    onUpdateShip: (updatedShip: Ship) => void;
}

export interface SavedData {
    version: string;
    lastUpdated: string;
    ships: Ship[];
}
