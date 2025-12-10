/**
 * @file Type definitions for Black Desert Online (BDO) Ship Building Tracker
 * @description This module contains TypeScript interfaces and types for managing ship building requirements
 * and ship data in the BDO Ship Building Tracker application.
 * @version 1.0.0
 */

/**
 * Represents a single material requirement for ship construction or upgrade
 * @interface ShipRequirement
 * @property {string} item - The name of the required item
 * @property {number} quantity - The quantity of the item needed
 * @property {string[]} methods - Array of methods to obtain the item (e.g., ["Crafting", "Market"])
 * @property {number} [bdo_item_id] - Optional BDO item ID for game integration
 * @property {number} [bdo_mount_id] - Optional BDO mount ID for game integration
 * @property {Object} [processing] - Optional processing information if the item requires processing
 * @property {boolean} processing.required - Whether processing is required for this item
 * @property {Array<Object>} processing.methods - Available processing methods
 * @property {string} processing.methods[].type - Type of processing (e.g., "Chopping", "Heating")
 * @property {Array<Object>} processing.methods[].items - Items required for this processing method
 * @property {string} processing.methods[].items[].name - Name of the material needed
 * @property {number} processing.methods[].items[].quantity - Quantity of the material needed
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
 * Represents a ship or ship upgrade in Black Desert Online
 * @interface Ship
 * @property {number} id - Unique numeric identifier for the ship
 * @property {string} ship_name - The display name of the ship
 * @property {ShipRequirement[]} requirements - Array of material requirements needed to build/upgrade the ship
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
 * Type definition for the collection of ships in the application
 * @typedef {Ship[]} ShipsData
 * @description An array of Ship objects representing all available ships and their requirements
 */
export type ShipsData = Ship[];
