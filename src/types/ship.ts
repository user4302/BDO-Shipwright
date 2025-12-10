/**
 * Type definitions for BDO Ship Building Tracker
 */

/**
 * Represents a single requirement for a ship
 */
export interface ShipRequirement {
    /** Name of the required item */
    item: string;

    /** Quantity of the item required */
    quantity: number;

    /** Array of methods to obtain the item */
    methods: string[];

    /** BDO item ID for the requirement (optional) */
    bdo_item_id?: number;

    /** BDO mount ID for the requirement (optional) */
    bdo_mount_id?: number;

    /** Processing information if the item requires processing (optional) */
    processing?: {
        /** Whether processing is required */
        required: boolean;

        /** Methods of processing */
        methods: Array<{
            /** Type of processing (e.g., Chopping, Heating, etc.) */
            type: string;

            /** Items required for this processing method */
            items: Array<{
                /** Name of the item */
                name: string;

                /** Quantity needed */
                quantity: number;
            }>;
        }>;
    };
}

/**
 * Represents a ship in the game
 */
export interface Ship {
    /** Unique identifier for the ship */
    id: number;

    /** Name of the ship */
    ship_name: string;

    /** Array of requirements to build/upgrade the ship */
    requirements: ShipRequirement[];
}

/**
 * Type for the ships data array
 */
export type ShipsData = Ship[];
