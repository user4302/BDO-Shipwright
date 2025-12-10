import React from 'react';
import Button, { ButtonProps } from '../Button/Button';

/**
 * Props for the IconButton component
 * @extends ButtonProps - Inherits all standard button props
 * @property {React.ReactNode} icon - The icon element to be displayed in the button
 * @property {string} label - Accessible label for the button (used as aria-label)
 */
interface IconButtonProps extends ButtonProps {
    icon: React.ReactNode;
    label: string;
}

/**
 * A reusable icon button component that wraps the base Button component
 * 
 * @component
 * @example
 * ```tsx
 * <IconButton
 *   icon={<SearchIcon />}
 *   label="Search"
 *   onClick={handleSearch}
 * />
 * ```
 * 
 * @param {IconButtonProps} props - The component props
 * @returns {React.ReactElement} A styled button with an icon
 */
export const IconButton: React.FC<IconButtonProps> = ({
    icon,
    label,
    ...props
}) => {
    // Using the base Button component with ghost variant and small size by default
    // All additional props are spread to allow for full customization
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
