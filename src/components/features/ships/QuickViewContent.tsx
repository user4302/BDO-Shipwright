// src/components/features/ships/QuickViewContent.tsx
import React from 'react';
import { ShipRequirement } from '../../../types/ships';
import ProgressBar from '../../atoms/ProgressBar/ProgressBar';
import './QuickViewContent.css';

interface QuickViewContentProps {
    requirements: ShipRequirement[];
}

export const QuickViewContent: React.FC<QuickViewContentProps> = ({ requirements }) => {
    return (
        <div className="quick-view-content">
            {requirements.map((req) => (
                <div key={req.id} className="requirement-card">
                    <div className="requirement-header">
                        <h4>{req.name}</h4>
                        <span className="completion-badge">
                            {req.completed ? '✓' : '✗'}
                        </span>
                    </div>
                    <div className="progress-container">
                        <ProgressBar
                            value={req.progress}
                            max={100}
                            showPercentage
                        />
                    </div>
                    <div className="requirement-details">
                        <span>{req.completedCount} of {req.totalCount} completed</span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default QuickViewContent;