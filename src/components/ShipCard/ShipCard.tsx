import React, { useMemo } from 'react';
import styles from './ShipCard.module.css';

/**
 * Interface defining the props for the ShipCard component
 * @interface ShipCardProps
 * @property {Object} ship - The ship data to display
 * @property {number} ship.id - Unique identifier for the ship
 * @property {string} ship.ship_name - Name of the ship
 * @property {boolean} [ship.isCompleted] - Whether the ship is marked as completed
 * @property {Array<Object>} ship.requirements - List of requirements for building the ship
 * @property {string} ship.requirements[].item - Name of the required item
 * @property {number} ship.requirements[].quantity - Total quantity needed
 * @property {number} [ship.requirements[].collected] - Quantity already collected
 * @property {Array<any>} [ship.requirements[].processingProgress] - Progress of processing for this requirement
 * @property {Function} [onClick] - Callback function when the card is clicked
 * @property {string} [className] - Additional CSS class names
 * @property {React.CSSProperties} [style] - Inline styles to apply to the card
 */
export interface ShipCardProps {
    ship: {
        id: number;
        ship_name: string;
        isCompleted?: boolean;
        requirements: Array<{
            item: string;
            quantity: number;
            collected?: number;
            processingProgress?: any[];
        }>;
    };
    onClick?: () => void;
    className?: string;
    style?: React.CSSProperties;
}

/**
 * A component that displays a ship card with progress information.
 * Shows the ship name, completion status, and a progress bar indicating
 * the completion percentage of the ship's requirements.
 *
 * @component
 * @param {ShipCardProps} props - The props for the component
 * @returns {JSX.Element} The rendered ship card component
 */
const ShipCard: React.FC<ShipCardProps> = ({
    ship,
    onClick,
    className = '',
    style = {}
}) => {
    /**
     * Calculates the completion percentage of the ship's requirements
     * @type {number} - Completion percentage (0-100)
     */
    const completion = useMemo(() => {
        if (ship.requirements.length === 0) return 0;
        const total = ship.requirements.reduce((sum, req) => {
            const collected = req.collected || 0;
            const quantity = req.quantity || 1;
            const itemCompletion = Math.min(1, Math.max(0, collected / quantity));
            return sum + itemCompletion;
        }, 0);
        return Number((total / ship.requirements.length * 100).toFixed(3));
    }, [ship.requirements]);

    const isCompleted = ship.isCompleted || completion >= 100;

    return (
        <div
            className={`${styles.shipCard} ${isCompleted ? styles.completed : ''} ${className}`}
            onClick={onClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
            style={style}
            id={`ship-${ship.ship_name.replace(/[\s:]+/g, '-').toLowerCase()}`}
        >
            {isCompleted && (
                <div className={styles.completedBadge}>
                    <i className="bi bi-check"></i>
                </div>
            )}
            <h3 className={styles.shipName}>{ship.ship_name}</h3>
            <div className={styles.progressBar}>
                <div
                    className={styles.progressFill}
                    style={{ width: `${completion}%` }}
                />
            </div>
            <div className={styles.progressText}>
                {completion.toFixed(3)}%
            </div>
        </div>
    );
};

export default ShipCard;
