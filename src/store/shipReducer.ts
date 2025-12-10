/**
 * @file shipReducer.ts
 * @description Reducer function for managing ship building state.
 * Handles all state updates for ship requirements, loading states, and errors.
 * @version 0.13.5
 */

import { Ship } from '../types/ships';

/**
 * Union type representing all possible actions that can be dispatched to the reducer.
 * Each action has a type and a payload that contains the necessary data for the state update.
 */
export type ShipAction =
    | { type: 'SET_SHIPS'; payload: Ship[] }                       // Set the list of ships
    | { type: 'SET_LOADING'; payload: boolean }                    // Set loading state
    | { type: 'SET_ERROR'; payload: string | null }                // Set error message
    | {
        type: 'UPDATE_REQUIREMENT'; payload: {                     // Update a single requirement
            shipId: number;
            item: string;
            newQuantity: number;
        }
    }
    | { type: 'RESET_SHIP'; payload: number }                      // Reset all requirements for a ship
    | { type: 'COMPLETE_SHIP'; payload: number }                   // Mark all requirements as complete
    | { type: 'LOAD_FROM_STORAGE'; payload: Ship[] };              // Load ships from storage

/**
 * Interface representing the shape of the ship state.
 * @interface ShipState
 * @property {Ship[]} ships - Array of ship objects
 * @property {boolean} loading - Indicates if data is being loaded
 * @property {string | null} error - Holds error message if any
 */
export interface ShipState {
    ships: Ship[];
    loading: boolean;
    error: string | null;
}

/**
 * The main reducer function that handles state updates based on dispatched actions.
 * Uses a switch statement to handle different action types and return the new state.
 * 
 * @param {ShipState} state - The current state
 * @param {ShipAction} action - The action to process
 * @returns {ShipState} The new state after applying the action
 * 
 * @example
 * // Example usage:
 * const [state, dispatch] = useReducer(shipReducer, initialState);
 * dispatch({ type: 'SET_LOADING', payload: true });
 */
export function shipReducer(state: ShipState, action: ShipAction): ShipState {
    switch (action.type) {
        // Handle setting the list of ships
        case 'SET_SHIPS':
            return {
                ...state,
                ships: action.payload,
                loading: false,         // Reset loading state
                error: null,            // Clear any previous errors
            };

        // Handle loading state changes
        case 'SET_LOADING':
            return {
                ...state,
                loading: action.payload,
            };

        // Handle error state changes
        case 'SET_ERROR':
            return {
                ...state,
                error: action.payload,
                loading: false,         // Ensure loading is false when error occurs
            };

        // Update a specific requirement's collected quantity
        case 'UPDATE_REQUIREMENT':
            return {
                ...state,
                ships: state.ships.map(ship =>
                    // Find the ship to update by ID
                    ship.id === action.payload.shipId
                        ? {
                            ...ship,
                            // Update only the matching requirement's collected quantity
                            requirements: ship.requirements.map(req =>
                                req.item === action.payload.item
                                    ? { ...req, collected: action.payload.newQuantity }
                                    : req
                            ),
                        }
                        : ship  // Return unchanged ship if IDs don't match
                ),
            };

        // Reset all collected quantities for a specific ship to zero
        case 'RESET_SHIP':
            return {
                ...state,
                ships: state.ships.map(ship =>
                    ship.id === action.payload
                        ? {
                            ...ship,
                            // Set collected to 0 for all requirements
                            requirements: ship.requirements.map(req => ({
                                ...req,
                                collected: 0
                            })),
                        }
                        : ship  // Return unchanged ship if IDs don't match
                ),
            };

        // Mark all requirements as complete by setting collected equal to required quantity
        case 'COMPLETE_SHIP':
            return {
                ...state,
                ships: state.ships.map(ship =>
                    ship.id === action.payload
                        ? {
                            ...ship,
                            // Set collected equal to quantity for all requirements
                            requirements: ship.requirements.map(req => ({
                                ...req,
                                collected: req.quantity
                            })),
                        }
                        : ship  // Return unchanged ship if IDs don't match
                ),
            };

        // Load ships from persistent storage
        case 'LOAD_FROM_STORAGE':
            return {
                ...state,
                ships: action.payload,
                loading: false,     // Reset loading state
                error: null,        // Clear any previous errors
            };

        // Return current state for unknown action types
        default:
            return state;
    }
}
