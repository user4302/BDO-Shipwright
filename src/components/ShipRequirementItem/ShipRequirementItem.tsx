// src/components/ShipRequirementItem/ShipRequirementItem.tsx
import React, { useState } from 'react';
import styles from './ShipRequirementItem.module.css';

interface ShipRequirementItemProps {
    item: string;
    quantity: number;
    collected?: number;
    onUpdateCollected: (newValue: number) => void;
    processingProgress?: any[];
    methods?: string[];
    bdoItemId?: number;
    hasProcessingMethod?: boolean;
    bdoCodexUrl?: string;
    onProcessingClick: () => void;
}

/**
 * A component that displays an individual ship requirement item with quantity tracking.
 * 
 * @component
 * @param {Object} props - The component props
 * @param {string} props.item - The name of the required item
 * @param {number} props.quantity - The total quantity needed
 * @param {number} [props.collected=0] - The quantity already collected
 * @param {Function} props.onUpdateCollected - Callback when collected quantity changes
 * @param {Array} [props.processingProgress] - Progress of processing for this requirement
 * @param {string[]} [props.methods] - List of methods to obtain the item
 * @param {string} [props.bdoItemId] - BDO Codex item ID
 * @param {boolean} [props.hasProcessingMethod] - Whether the item has a processing method
 * @param {string} [props.bdoCodexUrl] - URL to the item on BDO Codex
 * @param {Function} props.onProcessingClick - Callback when processing button is clicked
 * @returns {JSX.Element} The rendered ship requirement item
 */
const ShipRequirementItem: React.FC<ShipRequirementItemProps> = ({
    item,
    quantity,
    collected = 0,
    onUpdateCollected,
    processingProgress = [],
    methods = [],
    hasProcessingMethod,
    bdoCodexUrl,
    onProcessingClick
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(collected.toString());

    const progress = Math.min(100, (collected / quantity) * 100);
    const isComplete = collected >= quantity;

    const handleIncrement = () => {
        onUpdateCollected(Math.min(quantity, collected + 1));
    };

    const handleDecrement = () => {
        onUpdateCollected(Math.max(0, collected - 1));
    };

    const handleEditClick = () => {
        setEditValue(collected.toString());
        setIsEditing(true);
    };

    const handleSaveEdit = () => {
        const newValue = parseInt(editValue) || 0;
        onUpdateCollected(Math.max(0, Math.min(quantity, newValue)));
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSaveEdit();
        } else if (e.key === 'Escape') {
            setIsEditing(false);
        }
    };

    const preventWheel = (e: React.WheelEvent<HTMLInputElement>) => {
        (e.target as HTMLInputElement).blur();
    };

    return (
        <div className={`${styles.requirementItem} ${isComplete ? styles.completed : ''}`}>
            <div className={styles.requirementHeader}>
                <div className={styles.itemName}>
                    {item}
                    {processingProgress && processingProgress.length > 0 && (
                        <span className={styles.processingBadge}>
                            <i className="bi bi-gear-fill"></i> Processing
                        </span>
                    )}
                </div>
                <div className={styles.quantity}>
                    {isEditing ? (
                        <input
                            type="number"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onBlur={handleSaveEdit}
                            onKeyDown={handleKeyDown}
                            onWheel={preventWheel}
                            min={0}
                            max={quantity}
                            className={styles.quantityInput}
                            autoFocus
                        />
                    ) : (
                        <span onClick={handleEditClick} className={styles.quantityText}>
                            {collected} / {quantity}
                        </span>
                    )}
                </div>
            </div>

            <div className={styles.progressBar}>
                <div
                    className={`${styles.progressFill} ${isComplete ? styles.completed : ''}`}
                    style={{ width: `${progress}%` }}
                />
            </div>

            <div className={styles.actions}>
                {hasProcessingMethod && (
                    <button
                        type="button"
                        className={styles.processingButton}
                        title="Show Processing Requirements"
                        onClick={onProcessingClick}
                    >
                        <i className="bi bi-hammer"></i>
                    </button>
                )}
                <button
                    onClick={handleDecrement}
                    className={`${styles.actionButton} ${styles.decrement}`}
                    disabled={collected <= 0}
                    aria-label="Decrement"
                >
                    -
                </button>
                <button
                    onClick={handleIncrement}
                    className={`${styles.actionButton} ${styles.increment}`}
                    disabled={collected >= quantity}
                    aria-label="Increment"
                >
                    +
                </button>
            </div>

            {methods && methods.length > 0 && (
                <div className={styles.requirementMethods}>
                    <h4>How to obtain:</h4>
                    <ul className={styles.methodList}>
                        {methods.map((method, i) => (
                            <li key={i} className={styles.methodItem}>{method}</li>
                        ))}
                    </ul>
                </div>
            )}

            {bdoCodexUrl && (
                <a
                    href={bdoCodexUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.bdoCodexLink}
                >
                    View on BDO Codex
                </a>
            )}
        </div>
    );
};

export default ShipRequirementItem;