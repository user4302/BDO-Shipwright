import React from 'react';
import Button, { ButtonProps } from '../Button/Button';

interface IconButtonProps extends ButtonProps {
    icon: React.ReactNode;
    label: string;
}

export const IconButton: React.FC<IconButtonProps> = ({
    icon,
    label,
    ...props
}) => {
    return (
        <Button
            variant="ghost"
            size="sm"
            aria-label={label}
            {...props}
        >
            {icon}
        </Button>
    );
};

export default IconButton;
