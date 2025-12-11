import React, { useMemo } from 'react';
import styles from './ShipCard.module.css';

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

const ShipCard: React.FC<ShipCardProps> = ({
    ship,
    onClick,
    className = '',
    style = {}
}) => {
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
