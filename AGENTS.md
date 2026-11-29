# Repository Guidelines

## Project Structure & Module Organization

The repository currently contains only the assessment brief in `requirement/`. Read it before changing application behavior. Use TypeScript and MongoDB with either full-stack Next.js or React with an Express API. Once scaffolded, document where the UI, server code, automated tests, and static assets live. Store uploaded documents on the local server outside publicly served directories.

## Build, Test, and Development Commands

Add and verify scripts when scaffolding the application. Suggested npm entry points are `npm run dev` to start local development, `npm run build` to build the application, and `npm test` to run the automated suite. The README should list the actual commands, MongoDB setup, seed steps, and credentials for the four demo accounts. Provide an environment template with placeholders and keep real secrets out of version control.

## Coding Style & Naming Conventions

Use two-space indentation, `camelCase` for functions and variables, and `PascalCase` for components and types. Follow the formatter and linter configuration once established. Centralize authorization on the server, enforce role limits on direct and group grants, and use current roles and memberships on each request.

## Testing Guidelines

The brief leaves the test framework and numeric coverage target open. Use descriptive names such as `authorization.test.ts` and verify allowed and denied actions for every role. Include guessed document identifiers, trash and restore, temporary link expiry and revocation, group removal, immediate role changes, and simultaneous version uploads. Run the authorization suite with a single documented command.

## Commit & Pull Request Guidelines

Git history is unavailable in this checkout. Use short, imperative commit subjects such as `Enforce role limits on sharing`. Describe the change and how you verified it in each pull request. Link the relevant issue when one exists and attach screenshots or a short recording for visible workflow changes. Record assumptions and known limitations in the README.
