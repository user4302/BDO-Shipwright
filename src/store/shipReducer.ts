import { Ship } from '../types/ships';

export type ShipAction =
    | { type: 'SET_SHIPS'; payload: Ship[] }
    | { type: 'SET_LOADING'; payload: boolean }
    | { type: 'SET_ERROR'; payload: string | null }
    | { type: 'UPDATE_REQUIREMENT'; payload: { shipId: number; item: string; newQuantity: number } }
    | { type: 'RESET_SHIP'; payload: number }
    | { type: 'COMPLETE_SHIP'; payload: number }
    | { type: 'LOAD_FROM_STORAGE'; payload: Ship[] };

export interface ShipState {
    ships: Ship[];
    loading: boolean;
    error: string | null;
}

export function shipReducer(state: ShipState, action: ShipAction): ShipState {
    switch (action.type) {
        case 'SET_SHIPS':
            return {
                ...state,
                ships: action.payload,
                loading: false,
                error: null,
            };

        case 'SET_LOADING':
            return {
                ...state,
                loading: action.payload,
            };

        case 'SET_ERROR':
            return {
                ...state,
                error: action.payload,
                loading: false,
            };

        case 'UPDATE_REQUIREMENT':
            return {
                ...state,
                ships: state.ships.map(ship =>
                    ship.id === action.payload.shipId
                        ? {
                            ...ship,
                            requirements: ship.requirements.map(req =>
                                req.item === action.payload.item
                                    ? { ...req, collected: action.payload.newQuantity }
                                    : req
                            ),
                        }
                        : ship
                ),
            };

        case 'RESET_SHIP':
            return {
                ...state,
                ships: state.ships.map(ship =>
                    ship.id === action.payload
                        ? {
                            ...ship,
                            requirements: ship.requirements.map(req => ({ ...req, collected: 0 })),
                        }
                        : ship
                ),
            };

        case 'COMPLETE_SHIP':
            return {
                ...state,
                ships: state.ships.map(ship =>
                    ship.id === action.payload
                        ? {
                            ...ship,
                            requirements: ship.requirements.map(req => ({ ...req, collected: req.quantity })),
                        }
                        : ship
                ),
            };

        case 'LOAD_FROM_STORAGE':
            return {
                ...state,
                ships: action.payload,
                loading: false,
                error: null,
            };

        default:
            return state;
    }
}
