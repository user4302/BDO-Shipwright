import React from 'react';
import './MaterialCard.css';
import QuantityButton from '@/components/atoms/QuantityButton';

export interface MaterialCardProps {
    name: string;
    quantity: number;
    totalNeeded: number;
    collected: number;
    processingType?: string;
    notes?: string;
    onIncrement: () => void;
    onDecrement: () => void;
}

export const MaterialCard: React.FC<MaterialCardProps> = ({
    name,
    totalNeeded,
    collected,
    processingType,
    notes,
    onIncrement,
    onDecrement,
}) => {
    const progress = Math.min(100, (collected / totalNeeded) * 100);

    return (
        <div className="material-card">
            <div className="material-header">
                <h4>{name}</h4>
                {processingType && <span className="processing-type">{processingType}</span>}
            </div>

            <div className="material-quantity">
                <QuantityButton type="decrement" onClick={onDecrement} />
                <span>{collected} / {totalNeeded}</span>
                <QuantityButton type="increment" onClick={onIncrement} />
            </div>

            <div className="progress-container">
                <div className="progress-bar" style={{ width: `${progress}%` }} />
            </div>

            {notes && <p className="material-notes">{notes}</p>}
        </div>
    );
};

export default MaterialCard;
