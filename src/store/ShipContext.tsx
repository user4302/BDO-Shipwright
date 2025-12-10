/**
 * @file ShipContext.tsx
 * @description React context and provider for managing ship building state across the application.
 * This context provides ship data and operations to update ship requirements, reset ship progress,
 * and mark ships as completed.
 * @version 0.13.5
 */

import { createContext, useContext, useReducer, ReactNode } from 'react';
import { shipReducer, ShipState } from './shipReducer';

/**
 * Represents the shape of the ship context value that will be available to consuming components.
 * Extends ShipState to include state management methods.
 * @interface ShipContextType
 * @extends {ShipState}
 * @property {Function} updateShipRequirement - Updates the collected quantity of a specific requirement for a ship
 * @property {Function} resetShip - Resets all collected quantities to zero for a specific ship
 * @property {Function} completeShip - Marks all requirements as collected for a specific ship
 */
interface ShipContextType extends ShipState {
    updateShipRequirement: (shipId: number, item: string, newQuantity: number) => void;
    resetShip: (shipId: number) => void;
    completeShip: (shipId: number) => void;
}

/**
 * Creates a React context for ship state management.
 * Initialized with undefined as the default value, which helps with type safety
 * when the context is used outside of a provider.
 */
export const ShipContext = createContext<ShipContextType | undefined>(undefined);

/**
 * Initial state for the ship reducer.
 * @constant {ShipState}
 */
const initialState: ShipState = {
    ships: [],        // Array to store ship data
    loading: true,    // Loading state flag
    error: null,      // Error state for error handling
};

/**
 * Props for the ShipProvider component.
 * @interface ShipProviderProps
 * @property {ReactNode} children - Child components that will have access to the ship context
 */
interface ShipProviderProps {
    children: ReactNode;
}

/**
 * Provider component that wraps the application and provides ship state and operations
 * to all child components via the ShipContext.
 * @component
 * @param {ShipProviderProps} props - The component props
 * @returns {JSX.Element} The provider component with ship context
 */
export function ShipProvider({ children }: ShipProviderProps) {
    // Initialize the reducer with initial state
    const [state, dispatch] = useReducer(shipReducer, initialState);

    /**
     * Updates the collected quantity of a specific requirement for a ship.
     * @param {number} shipId - The ID of the ship to update
     * @param {string} item - The name/identifier of the requirement item
     * @param {number} newQuantity - The new collected quantity
     */
    const updateShipRequirement = (shipId: number, item: string, newQuantity: number) => {
        dispatch({
            type: 'UPDATE_REQUIREMENT',
            payload: { shipId, item, newQuantity }
        });
    };

    /**
     * Resets all collected quantities to zero for a specific ship.
     * @param {number} shipId - The ID of the ship to reset
     */
    const resetShip = (shipId: number) => {
        dispatch({
            type: 'RESET_SHIP',
            payload: shipId
        });
    };

    /**
     * Marks all requirements as collected for a specific ship by setting
     * collected quantities equal to required quantities.
     * @param {number} shipId - The ID of the ship to mark as complete
     */
    const completeShip = (shipId: number) => {
        dispatch({
            type: 'COMPLETE_SHIP',
            payload: shipId
        });
    };

    // Combine state and action methods into a single context value
    const value: ShipContextType = {
        ...state,                   // Spread in all state properties (ships, loading, error)
        updateShipRequirement,      // Add action methods
        resetShip,
        completeShip,
    };

    // Provide the context value to all child components
    return (
        <ShipContext.Provider value={value}>
            {children}
        </ShipContext.Provider>
    );
}

/**
 * Custom hook for accessing the ship context.
 * @throws {Error} If used outside of a ShipProvider
 * @returns {ShipContextType} The ship context value
 */
export function useShipContext() {
    const context = useContext(ShipContext);
    if (context === undefined) {
        throw new Error('useShipContext must be used within a ShipProvider');
    }
    return context;
}
