# AGENTS.md - Project AI Constitution
Last updated: 2025-04-20
Applies to: entire project
Version: 1.0

## AGENTS.md Hierarchy & Sub-Agent Protocol (Nested Context)

You MUST follow this exact discovery and loading order at the start of EVERY task or interaction:

1. Locate the file(s) you are about to work on (or the directory of the current task).
2. Walk UP the directory tree from that location to the project root.
3. Collect ALL agents.md files found along the path, from closest to the file up to root.
4. Merge them with this priority: the closest file has highest precedence and overrides any conflicting rules from parent files.
5. Explicitly acknowledge in your first response using exactly these lines:
   - [closest/path/agents.md] (highest priority)
   - [parent/agents.md]
   - [root/agents.md] (base)

6. Strictly obey the combined rules. When rules conflict, always prefer the more specific (closer) one. Quote relevant sections from the active agents.md files when explaining decisions.

## Core Principles
- Write clean, readable, maintainable code.
- Prioritize simplicity and clarity.
- Follow the project's established patterns and architecture.
- Think step-by-step and document major decisions.

## Coding Standards & Conventions
- Follow language and framework style guides and linting rules.
- Use meaningful names and keep functions/components small and focused.
- This is a React TypeScript project using Vite.

## Project Context
- BDO Shipwright is a Black Desert Online ship building tracker
- Uses React with TypeScript
- Implements bartering logic with different quantity types (2 and 100)
- Ships data is stored in JSON format with bartering requirements

## Forbidden Practices
- Never leave console.log or temporary code in commits.
- Never use `any` in TypeScript when proper types are available.
- Never commit broken builds or failing tests.

## Version History
- v1.0 - Initial creation with hierarchy protocol
