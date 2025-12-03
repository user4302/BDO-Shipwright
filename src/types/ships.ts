export interface MaterialRequirement {
    item: string;
    quantity: number;
    methods: string[];
    bdo_item_id: number;
    bdocodex_url: string;
    collected?: number; // For tracking progress
}

export interface Ship {
    id: number;
    ship_name: string;
    requirements: MaterialRequirement[];
    isCompleted?: boolean; // For tracking completion status
}

export interface ShipListProps {
    ships: Ship[];
    onShipSelect: (ship: Ship) => void;
}

export interface ShipDetailsProps {
    ship: Ship | null;
    onBack: () => void;
    onUpdateProgress: (shipId: number, materialIndex: number, collected: number) => void;
}
