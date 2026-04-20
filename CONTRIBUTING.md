# Contributing to BDO Ship Building Tracker

Thank you for your interest in contributing to the BDO Ship Building Tracker! This document provides guidelines for contributors.

## Getting Started

1. Fork the repository on GitLab
2. Clone your fork locally:
   ```bash
   git clone https://gitlab.com/[your-username]/coding/react-js/bdo-shipwright.git
   cd bdo-shipwright
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create a new branch for your feature:
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Guidelines

### Code Style

- Use TypeScript for all new code
- Follow existing code formatting and naming conventions
- Use descriptive variable and function names
- Add comments for complex logic
- Ensure all components are properly typed

### Component Structure

- Keep components focused on single responsibilities
- Use React hooks for state management
- Follow the existing folder structure
- Use CSS Modules for component-specific styling

### Data Updates

When updating ship data or requirements:
1. Verify accuracy with current BDO game version
2. Test the changes thoroughly
3. Update version number if necessary
4. Document changes in CHANGELOG.md

## Submitting Changes

1. Test your changes thoroughly:
   ```bash
   npm run dev    # Test in development
   npm run build  # Ensure production build works
   npm run lint   # Check for linting issues
   ```

2. Commit your changes with clear, descriptive messages:
   ```bash
   git commit -m "feat: add new ship tracking feature"
   ```

3. Push to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```

4. Create a merge request on GitLab

## Reporting Issues

For bug reports or feature requests, please open an issue on GitLab: https://gitlab.com/user4302_Projects/coding/react-js/bdo-shipwright/-/issues

Include:
- Clear description of the issue or feature
- Steps to reproduce (for bugs)
- Expected vs actual behavior
- Browser and environment information

## Code Review Process

All submissions require review before merging. Maintainers will:
- Review code quality and adherence to guidelines
- Test functionality
- Provide feedback for any necessary changes
- Merge approved changes

## Questions

For any questions about contributing, please open an issue on GitLab: https://gitlab.com/user4302_Projects/coding/react-js/bdo-shipwright/-/issues
