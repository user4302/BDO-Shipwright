import { createContext, useContext, useReducer, ReactNode } from 'react';
import { shipReducer, ShipState } from './shipReducer';

interface ShipContextType extends ShipState {
    updateShipRequirement: (shipId: number, item: string, newQuantity: number) => void;
    resetShip: (shipId: number) => void;
    completeShip: (shipId: number) => void;
}

const ShipContext = createContext<ShipContextType | undefined>(undefined);

const initialState: ShipState = {
    ships: [],
    loading: true,
    error: null,
};

interface ShipProviderProps {
    children: ReactNode;
}

export function ShipProvider({ children }: ShipProviderProps) {
    const [state, dispatch] = useReducer(shipReducer, initialState);

    const updateShipRequirement = (shipId: number, item: string, newQuantity: number) => {
        dispatch({
            type: 'UPDATE_REQUIREMENT',
            payload: { shipId, item, newQuantity }
        });
    };

    const resetShip = (shipId: number) => {
        dispatch({
            type: 'RESET_SHIP',
            payload: shipId
        });
    };

    const completeShip = (shipId: number) => {
        dispatch({
            type: 'COMPLETE_SHIP',
            payload: shipId
        });
    };

    const value: ShipContextType = {
        ...state,
        updateShipRequirement,
        resetShip,
        completeShip,
    };

    return (
        <ShipContext.Provider value={value}>
            {children}
        </ShipContext.Provider>
    );
}

export function useShipContext() {
    const context = useContext(ShipContext);
    if (context === undefined) {
        throw new Error('useShipContext must be used within a ShipProvider');
    }
    return context;
}
