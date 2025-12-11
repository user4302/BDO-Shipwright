# Changelog

## [0.14.0] - 2025-12-11

### Added
- Processing workflow for ship materials
- New ProcessingModal component for tracking material processing
- Enhanced RequirementItem with process buttons for materials that require processing
- Better state management for processing progress

### Changed
- Refactored StorageService for better data handling
- Moved export/import logic to StorageService
- Improved error handling and user feedback
- Updated UI for better mobile experience
- Removed unused ShipCard component

### Fixed
- Fixed issues with data persistence
- Improved type safety throughout the application
- Better handling of edge cases in data operations

## [0.13.8] - 2025-12-11

### Added
- BDO Codex integration with direct links to item details
- Display of item methods and obtainment information
- Enhanced accessibility with proper link attributes and tooltips

### Changed
- Improved RequirementItem component with better organization
- Removed duplicate ship name display in ShipHeader
- Centralized initializeShips function in ShipContext

### Fixed
- Fixed TypeScript type errors in ShipContext
- Improved state management for better performance
- Enhanced error handling for data operations

## [0.13.7] - 2025-12-11

### Fixed
- Fixed real-time updates in ShipDetails component
- Resolved TypeScript errors in ShipContext and related components
- Improved type safety and removed unused code
- Moved ship management logic to a custom hook
- Fixed issue with ship details not updating without page refresh

## [0.13.6] - 2025-12-11

### Documentation
- Added comprehensive JSDoc comments to all TypeScript interfaces and types
- Enhanced type definitions with detailed property descriptions
- Improved code documentation for better maintainability
- Added type safety improvements across the codebase

## [0.13.5] - 2025-12-11

### Refactor
- Moved `ProcessingManager` to the organisms directory
- Moved `ShipList` to the organisms directory
- Moved `Modal` from `ui/` to `atoms/Modal/`
- Moved `useProcessingManager` hook to `src/hooks/`
- Moved types to `src/types/processing.ts`
- Removed old and unused component files
- Updated all imports to use the new paths
- Improved project structure following atomic design principles

## [0.13.4] - 2025-12-11

### Refactor
- Renamed `goal-*` CSS classes to `quick-view-*` for better clarity and consistency
- Updated related component props and state variables to match new naming convention
- Moved from `goalShipId` to `quickViewShipId` in state management

### Added
- New `ShipContext` for centralized state management
- Custom `useShips` hook for ship-related logic
- `ProcessingManager` component for handling material processing
- Processing progress tracking for ship materials

### Changed
- Improved state management architecture
- Enhanced type safety across components
- Updated data persistence layer

### Fixed
- State management issues in quick view modal
- TypeScript type definitions
- Error handling for local storage operations

## [0.13.3] - 2025-12-10

### Fixed
- Fixed button styling inconsistencies across different components
- Improved mobile responsiveness of quantity controls

### Changed
- Updated QuickViewModal and HamburgerMenu to use Button component consistently
- Improved button styling and interactions

## [0.13.2] - 2025-12-10

### Added
- QuickViewModal component to replace QuickViewPopup
- IconButton component for icon-only buttons
- Comprehensive JSDoc documentation for all components
- TypeScript type safety improvements

### Changed
- Refactored QuickViewPopup to use Modal and Button atomic components
- Updated Button component to properly type onClick handlers
- Improved component architecture with atomic design principles
- Enhanced code documentation and comments

### Fixed
- TypeScript errors in Button component onClick handlers
- Import/export issues with ButtonProps interface
- Component type definitions and prop handling

## [0.13.1] - 2025-12-10

### Refactor
- Migrated ProcessingPopup to new ProcessingModal component using atomic design principles
- Integrated with base Modal component for consistent UI/UX
- Enhanced Button component with new variants (ghost, link, icon) and sizes (xs, sm, md, lg, xl)
- Updated all related imports to use relative paths for better portability

### UI/UX
- Improved modal styling and animations
- Added better visual feedback for quantity controls
- Enhanced responsive design for mobile devices
- Added processing notes to guide users about material quantities

### Code Quality
- Added comprehensive TypeScript types for all components
- Improved code organization and reusability
- Added proper error handling and input validation
- Updated documentation and comments

## [0.13.0] - 2025-12-10

### Version Update
- Bumped version to 0.13.0 across all configuration and source files
- Updated version references in package.json, VERSION file, and UI
- Synchronized version constants across the codebase

### Documentation
- Updated CHANGELOG.md with detailed version history
- Added version badge and architecture info to README.md
- Ensured consistent version display in the application title

### Maintenance
- Standardized version management approach
- Improved version-related constants organization
- Added version tracking in application configuration

## [0.12.11] - 2025-12-10

### Added
- Implemented atomic design architecture with components organized into atoms, molecules, and organisms
- Added React Context API with useReducer for centralized state management
- Created custom hooks (useShipTracking, useLocalStorage) for better logic separation
- Introduced service layer for API and storage operations
- Added comprehensive TypeScript types and interfaces
- Implemented error boundaries and loading states
- Added JSDoc comments and inline documentation

### Changed
- Refactored component structure for better reusability and maintainability
- Improved state management with Redux-like patterns using Context API
- Enhanced type safety throughout the application
- Updated build configuration for better performance
- Improved error handling and data validation
- Updated all version references to 0.12.11

## [0.12.10] - 2025-12-10

### Fixed
- Fixed hamburger menu dropdown styling and z-index issues
- Improved quick view progress bar and button layout
- Ensured proper visibility of menu items and action buttons

## [0.12.9] - 2025-12-10

### Added
- Added increment/decrement buttons for completed items in Quick View

### Changed
- Improved layout of progress bars and action buttons in Quick View
- Enhanced button visibility and positioning for better UX
- Updated version to 0.11.12


## [0.12.8] - 2025-12-10

### Added
- Added visual distinction for completed items in Quick View
- Added subtle separator between completed and incomplete items

### Changed
- Improved sorting of requirements (incomplete first, then alphabetically)
- Enhanced hover effects for better interactivity

## [0.12.7] - 2025-12-10

### Fixed
- Fixed issue where first ship (ID: 0) wasn't being selected in the dropdown

## [0.12.6] - 2025-12-10

### Fixed
- Fixed scrolling issues in the Quick View popup
- Resolved style conflicts between Quick View and main ship list
- Improved layout and spacing in the requirements list

### Changed
- Renamed 'Set Goal Ship' to 'Quick View' for better clarity
- Removed redundant action buttons (selection is now automatic)
- Updated percentage display to show one decimal place

## [0.12.5] - 2025-12-10

### Added
- Added progress tracking to Goal Ship popup requirements
- Display progress bars with collected/total counts and percentages
- Visual feedback for completed requirements with color coding

### Changed
- Improved UI/UX of requirement items in the Goal Ship popup
- Updated version to 0.11.8

## [0.12.4] - 2025-12-10

### Changed
- Replaced searchable list with a dropdown in the Goal Ship popup
- Improved mobile responsiveness of the Goal Ship popup
- Updated version to 0.11.7

## [0.12.3] - 2025-12-10

### Added
- Implemented ship selection in the Goal Ship popup
- Added search functionality to filter ships by name or requirements
- Added confirmation dialog when selecting a goal ship
- Persisted goal ship selection in local storage

### Changed
- Updated version to 0.11.6
- Improved UI/UX of the Goal Ship popup with better visual feedback
- Enhanced TypeScript types for better type safety

## [0.12.1] - 2025-12-10

### Added
- Implemented Goal Ship popup component with overlay and close functionality
- Added proper TypeScript types and interfaces for the Goal Ship feature
- Integrated Goal Ship popup with the main application state

### Changed
- Fixed TypeScript errors and improved code organization
- Updated version to 0.11.5
- Improved error handling in data import/export functions
- Enhanced UI/UX for the goal setting feature

## [0.12.0] - 2025-12-10

### Added
- Added a star icon button for setting a goal ship (UI only, functionality to be implemented)
- New header actions container to group UI controls
- Hover and active states for the new goal button

### Changed
- Updated version to 0.11.4
- Improved header layout to accommodate new controls
- Enhanced hamburger menu styling to match new design


## [0.11.2] - 2025-12-06

### Added
- Added base ship requirements to all ship upgrades
- Included detailed upgrade instructions for each ship
- Added BDO item IDs for base ship requirements

### Changed
- Updated version to 0.11.2


## [0.11.1] - 2025-12-06

### Fixed
- Fixed progress calculation in processing popup to use average of individual completion percentages
- Updated version to 0.11.1


## [0.11.0] - 2025-12-06

### Added
- Added support for 'crafting' key in ship data (works alongside 'processing')
- Added material-specific notes display in processing/crafting popup
- Improved material display with better styling and organization
- Added detailed material requirements for Epheria Caravel and Galleass components

### Changed
- Updated version to 0.11.0
- Enhanced README with new features and updated version information
- Improved processing/crafting UI to handle both types of materials

### Fixed
- Fixed item names and quantities in ship data
- Improved handling of material notes in the UI
- Fixed display of processing/crafting requirements for better clarity


## [0.9.9] - 2025-12-06

### Fixed
- Fixed close button alignment in processing popup
- Improved close button hover animation
- Updated version to 0.9.9

## [0.9.8] - 2025-12-04

### Improved
- Added scrollbar styling to prevent layout shifts
- Ensured consistent scrollbar appearance across browsers
- Improved scrollbar visibility and interaction
- Updated version to 0.9.8

## [0.9.7] - 2025-12-04

### Fixed
- Fixed issue with processing progress not being saved correctly
- Removed all references to the unused `requirementItem` prop
- Updated version to 0.9.7

## [0.9.6] - 2025-12-04

### Fixed
- Removed unused `requirementItem` prop from ProcessingPopup component
- Fixed TypeScript build error that was causing Netlify deployment to fail

## [0.9.5] - 2025-12-04

### Fixed
- Fixed issue where material names containing 'x' (like Flax) were being truncated in the processing popup
- Improved parsing logic to handle various material name formats
- Added better whitespace handling for material names and quantities
- Ensured consistent trimming of material names and processing types
- Updated type definitions for better type safety

## [0.9.4] - 2025-12-04

### Improved
- Redesigned processing popup with cleaner UI and better layout
- Fixed progress bar styling and calculations
- Improved responsive design for mobile devices
- Enhanced type safety with proper TypeScript interfaces for processing
- Fixed bdo_item_id type in ships data

## [0.9.3] - 2025-12-04

### Improved
- Enhanced processing popup note to clarify material quantity estimates
- Improved styling of the processing note for better visibility
- Made it clear that shown quantities guarantee parent requirement completion

## [0.9.2] - 2025-12-04

### Added
- Added a helpful note in the processing popup explaining that the material quantities shown are maximum estimates

### Improved
- Enhanced processing popup UI with cleaner material names
- Added processing type (e.g., "Heating") to the materials subtitle
- Improved type safety with proper TypeScript interfaces
- Better code organization for material processing logic

## [0.9.1] - 2025-12-04

### Fixed
- Fixed processing popup not showing material values
- Improved state management for material tracking
- Added proper initialization of collected quantities
- Fixed progress bar calculation and display

## [0.9.0] - 2025-12-04

### Added
- Processing popup that shows material requirements for craftable items
- Visual breakdown of materials needed for each processing step
- Support for multiple material requirements in processing recipes
- Responsive design for the processing popup on all device sizes

### Changed
- Updated version to 0.9.0 to reflect significant new feature addition
- Improved processing indicator to show detailed requirements on click
- Enhanced user experience with clear material quantity calculations

## [0.8.3] - 2025-12-04

### Changed
- Improved processing indicator logic to show only for items with quantity requirements (e.g., "x5")
- Fixed item name display in requirement cards
- Updated version to 0.8.3

## [0.8.2] - 2025-12-04

### Added
- Processing indicator icon for items that require processing
- Visual feedback for processing requirements with a hammer icon

### Changed
- Updated UI to show processing requirements more clearly
- Improved mobile responsiveness for requirement cards

## [0.8.1] - 2025-12-04

### Changed
- Improved ship data formatting and readability
- Standardized acquisition method descriptions
- Added Processing (L) indicators for craftable items
- Enhanced consistency in Crow Coin Shop entries
- Streamlined Panokseon blueprint and material descriptions
- Updated sea monster drop locations and quantities

## [0.8.0] - 2025-12-04

### Changed
- Improved progress calculation to handle varying item quantities more accurately
- Each requirement now contributes equally to the overall completion percentage
- Progress now reflects the completion status of each individual requirement
- Updated version to 0.8.0 to reflect the significant change in progress calculation logic

### Fixed
- Fixed issue where items with larger quantities had disproportionate impact on progress
- Ensured consistent progress calculation across all ship requirements

## [0.7.9] - 2025-12-04

### Added
- Added Panokseon ship with all required materials and acquisition methods
- Added centralized BDO Codex URL handling in App.tsx

### Changed
- Renamed data.json to ships.json for better clarity
- Updated data structure to remove redundant bdocodex_url in favor of dynamic URL generation
- Improved BDO Codex link generation to use item IDs

## [0.7.8] - 2025-12-04

### Fixed
- Improved progress percentage display to show 3 decimal places for more accurate tracking
- Fixed issue where progress bars showed 100% when items were not fully completed
- Ensured consistent decimal precision across all progress displays

## [0.7.7] - 2025-12-04

### Fixed
- Prevented mouse wheel from changing input field values to avoid accidental changes while scrolling
- Improved input field behavior to maintain focus after wheel events

## [0.7.6] - 2025-12-04

### Changed
- Removed default number input spinners from quantity input fields
- Improved input field styling for better consistency with custom controls
- Updated version to 0.7.6 across all relevant files

## [0.7.5] - 2025-12-04

### Changed
- Renamed `CURRENT_VERSION` to `DATA_SCHEMA_VERSION` for better clarity
- Simplified export/import functionality to use raw localStorage data
- Updated file naming convention for exports to include 'backup' for clarity

### Fixed
- Fixed potential issues with data import/export reliability
- Improved error handling during file operations

## [0.7.4] - 2025-12-04

### Changed
- Improved hamburger menu positioning in the top-right corner
- Enhanced header layout with centered title
- Removed background from hamburger button for cleaner look

### Fixed
- Fixed hamburger menu animation to show proper X when open
- Adjusted spacing between menu lines for better visual balance
- Ensured proper alignment of menu items in dropdown

## [0.7.3] - 2025-12-04

### Added
- Hamburger menu for better mobile navigation
- Smooth animations for menu toggle

### Changed
- Improved header layout and responsiveness
- Enhanced mobile experience with better menu handling

### Fixed
- Fixed hamburger menu animation to show proper X when open
- Improved menu positioning on different screen sizes

## [0.7.1] - 2025-12-04

### Fixed
- Restored progress bar styling with dark background
- Fixed quantity display position in input controls
- Added back divider before "How to obtain" section
- Improved styling of method list items
- Fixed spacing and alignment in requirement items

## [0.7.0] - 2025-12-04

### Added
- Optimized data storage to only save user-tracked progress
- New data structure for tracking user progress separately from static data
- Added input validation for quantity controls

### Changed
- Improved data handling to preserve user progress across updates
- Enhanced quantity input with increment/decrement buttons
- Updated progress bar styling for better visibility
- Refactored component structure for better maintainability

## [0.6.1] - 2025-12-04

### Changed
- Made ship cards more compact with reduced padding and margins
- Improved spacing between cards and tree nodes
- Optimized card layout for better space utilization
- Reduced visual weight of progress bars and badges
- Removed unnecessary animations and simplified hover effects

## [0.6.0] - 2025-12-04

### Added
- Implemented LeaderLine for dynamic SVG connections between ship cards
- Added responsive line drawing that updates on window resize
- New connection visualization with animated dashed lines

### Changed
- Updated ship card styling for better visual hierarchy
- Improved performance with memoization and optimized rendering
- Enhanced type safety with TypeScript interfaces for LeaderLine

## [0.5.0] - 2025-04-12

### Added
- Enhanced ship tree visualization with connecting lines and gradients
- New ShipNode component for better code organization and maintainability
- Improved type safety with TypeScript interfaces

### Changed
- Refactored component structure for better performance
- Improved tree rendering with proper spacing and alignment
- Enhanced visual feedback with smooth transitions and hover effects
- Updated progress calculation to be more efficient

## [0.4.0] - 2025-04-12

### Changed
- Simplified ship tree layout for better performance and maintainability
- Removed complex tree visualization in favor of a cleaner card-based design
- Improved card styling with better hover effects and transitions
- Enhanced responsive design for mobile devices
- Updated progress bar styling for better visibility

## [0.3.0] - 2025-04-12

### Added
- Complete tree visualization with connecting lines between ship nodes
- Visual hierarchy improvements for better ship progression tracking
- Enhanced sorting logic for ship types and names

### Changed
- Completely redesigned ship tree layout for better visual representation
- Improved responsive design for various screen sizes
- Updated card styling with better hover effects and transitions
- Fixed tree structure rendering for proper parent-child relationships

## [0.2.0] - 2025-04-12

### Added
- Hierarchical tree view for ship upgrade paths
- Visual indicators for ship progression and relationships
- Improved UI with better visual hierarchy
- Version tracking with VERSION file

### Changed
- Updated README with project information and setup instructions
- Improved code organization and type safety
- Enhanced responsive design for better mobile experience

## [0.1.0] - 2025-04-11

### Added
- Initial project setup with React and TypeScript
- Basic ship tracking functionality
- Local storage persistence
- Import/Export functionality
