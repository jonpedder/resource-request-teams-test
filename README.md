# Resource Request System — Teams sign-in test copy

> **Test copy.** This repository is a copy of
> [resource-asset-management](https://github.com/jonpedder/resource-asset-management)
> used to test Teams sign-in and session renewal before changing production.
> It is published at https://jonpedder.github.io/resource-request-teams-test/,
> uses the ArcGIS **test** OAuth client, and reads live ArcGIS data. Edits,
> Workflow Manager changes and workflow notifications are blocked by
> `src/test-read-only.js`. Do not run the inherited `deployment/` scripts; they
> target the production ArcGIS items and OAuth registration. See
> [TEAMS_DEPLOYMENT.md](TEAMS_DEPLOYMENT.md) for setup and the Teams test plan.

Clean rebuild of an ArcGIS EOC Resource Request System solution with Workflow Manager integration.

## Status

Initial repository scaffold only. ArcGIS items have not been provisioned.

## Components

- Operations Map and resource-request intake
- Resource approval and lifecycle queue
- Hosted Resources, Facilities, and ResourceRequests data
- ArcGIS Workflow Manager request lifecycle
- Transactional request/job linkage and reconciliation
- NERIS public apparatus discovery from an incident origin, with configurable distance rings and portal-helper driving-time ranking

## Start

1. Copy `app-config.example.json` to `app-config.json` after provisioning new ArcGIS items.
2. Follow `docs/REBUILD_PROMPT.md` for the complete build specification.
3. Run `npm test` before deployment.

## Local development

Serve the repository through a local HTTP server. Do not open HTML files directly from disk because ArcGIS OAuth redirect handling requires an HTTP origin.

## Security

Never commit tokens, client secrets, generated credentials, or `app-config.json` containing environment-specific private settings.
