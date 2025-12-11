/**
 * Represents the progress of collecting a specific material for processing
 */
/**
 * Represents the progress of collecting a specific material for processing
 */
export interface ProcessingMaterialProgress {
    /** Name of the material */
    name: string;
    /** Number of materials collected */
    collected: number;
    /** Total quantity needed */
    quantity: number;
}

/**
 * Tracks the processing progress of an item and its required materials
 */
export interface ProcessingProgress {
    /** Type of processing (e.g., "Heating", "Chopping") */
    type: string;
    /** Materials required for this processing step */
    materials: ProcessingMaterialProgress[];
}

/**
 * Defines a material required for ship construction
 */
export interface MaterialRequirement {
    /** Name of the required item */
    item: string;
    /** Total quantity needed */
    quantity: number;
    /** Number of items collected so far (optional) */
    collected?: number;
    /** Methods to obtain this material */
    methods: string[];
    /** Black Desert Online item ID */
    bdo_item_id?: number;
    /** Black Desert Online mount ID (for ships) */
    bdo_mount_id?: number;
    /** Processing configuration for this material */
    processing?: {
        /** Whether this material requires processing */
        required: boolean;
        /** Processing steps required to create this material */
        steps?: ProcessingProgress[];
    };
}

// Update the Ship interface to remove the processing property
export interface Ship {
    /** Unique identifier for the ship */
    id: number;
    /** Display name of the ship */
    ship_name: string;
    /** Whether the ship has been completed */
    isCompleted?: boolean;
    /** List of materials required to build this ship */
    requirements: MaterialRequirement[];
}

/**
 * Tracks the collection progress of a specific requirement
 */
export interface TrackedRequirement {
    /** Name of the item being tracked */
    item: string;
    /** Number of items collected */
    collected: number;
    /** Processing progress if the item requires processing */
    processingProgress?: ProcessingProgress[];
}

/**
 * Tracks the construction progress of a ship
 */
export interface TrackedShip {
    /** ID of the ship being tracked */
    id: number;
    /** Whether the ship has been completed */
    isCompleted: boolean;
    /** Collection progress of all required materials */
    requirements: TrackedRequirement[];
}

/**
 * Represents the complete tracking data for all ships
 */
export interface TrackedData {
    /** Version of the tracking data format */
    version: string;
    /** ISO timestamp of last update */
    lastUpdated: string;
    /** List of tracked ships and their progress */
    ships: TrackedShip[];
    /** ID of the ship currently in quick view (optional) */
    quickViewShipId?: number;
}

/**
 * Props for the ShipList component
 */
export interface ShipListProps {
    /** Array of ships to display */
    ships: Ship[];
    /** Callback when a ship is selected */
    onShipSelect: (ship: Ship) => void;
}

/**
 * Props for the ShipDetails component
 */
export interface ShipDetailsProps {
    /** The ship to display details for */
    ship: Ship;
    /** Callback when navigating back from details */
    onBack: () => void;
    /** Callback when ship data is updated */
    onUpdateShip: (updatedShip: Ship) => void;
}

/**
 * Structure for saved ship data
 */
export interface SavedData {
    /** Data format version */
    version: string;
    /** ISO timestamp of last save */
    lastUpdated: string;
    /** Array of saved ships */
    ships: Ship[];
}
