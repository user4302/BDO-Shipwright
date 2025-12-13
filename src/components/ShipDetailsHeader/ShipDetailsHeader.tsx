import React from 'react';
import styles from './ShipDetailsHeader.module.css';

interface ShipDetailsHeaderProps {
    shipName: string;
    isCompleted: boolean;
    onBack: () => void;
}

/**
 * A component that displays the header section of the ship details view.
 * Includes a back button, ship name, and completion status.
 * 
 * @component
 * @param {Object} props - The component props
 * @param {string} props.shipName - The name of the ship to display
 * @param {boolean} props.isCompleted - Whether the ship is marked as completed
 * @param {Function} props.onBack - Callback function when the back button is clicked
 * @returns {JSX.Element} The rendered ship details header
 */
const ShipDetailsHeader: React.FC<ShipDetailsHeaderProps> = ({
    shipName,
    isCompleted,
    onBack
}) => {
    return (
        <>
            <div className={styles.shipDetailsHeader}>
                <button onClick={onBack} className={styles.backButton}>
                    &larr; Back to Ships
                </button>
                {isCompleted && (
                    <span className={styles.completionBadge}>Completed!</span>
                )}
            </div>
            <h2 className={styles.shipName}>{shipName}</h2>
        </>
    );
};

export default ShipDetailsHeader;
