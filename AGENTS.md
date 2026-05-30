# Agent Instructions for Clever Adventure

This file contains persistent instructions and rules for AI models working on this codebase.

## Automated Release Workflow

Every time you make changes to the codebase, you **must** follow these steps:

1. **Check for UI language translations**: If new text was added to the UI, ensure this text exists in all language files supported by the application, including Hindi, French, Bengali, Portuguese, German, and Japanese, and any others in the locales directory.
English, Spanish, Turkish, Hindi, and Arabic

2. **Check for Schema Changes**: Determine if your changes affect the project's JSON schema definition (how projects are saved/exported).
   - Compare your changes against the latest schema in `/public/schemas/`.
   - If the schema has changed:
     - **Export New Schema**: Generate a new schema file in `/public/schemas/` named with the current CalVer (YY.MM.DD.HH.mm).
     - **Expand Sample Project**: Update the primary sample dataset in `/public/sample-data.json` to fully incorporate and showcase the new schema features. Avoid using empty, placeholder, or simplified arrays.
     - **Create Snapshot**: Create a matching `.sample-data.json` copy in `/public/schemas/` containing the fully expanded sample project matching the new schema requirements (copy the updated `/public/sample-data.json`).
     - **Add Migration Path**: Update the migration logic in `src/lib/schemaUtils.ts` by appending the new version to `SchemaVersion` and writing a robust sequential migration/upgrade pathway from the old version to the new version. Always increment `CURRENT_SCHEMA_VERSION`.
     - **Document on Microsite**: Update `/help/schemas.md` to include a summary of the schema changes and ensure the metadata pointing to the latest JSON schema definitions and data examples is updated correctly.

3. **Increment App Version**:
   - Always increment the `version` field in `package.json` (Minor version increment, e.g., 1.53.0 -> 1.54.0).

4. **Update Release Notes**:
   - Add a summary of your changes to the top of `/help/release-notes.md`.
   - Never delete old release notes.

5. **Verify Microsite**:
   - Ensure the help microsite reflects the latest version and the new schema (if applicable).
   - The microsite dynamically fetches schemas and sample data from `/public/schemas/`.

## Reference Materials
- Latest Schema: [Refer to /public/schemas/](path:public/schemas/)
- Latest Sample Data: [/public/sample-data.json](path:public/sample-data.json)
- Help Site Layout: [/help/_includes/layout.njk](path:help/_includes/layout.njk)
