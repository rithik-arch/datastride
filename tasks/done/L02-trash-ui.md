# L02 · Build the trash and restore UI

## Outcome

Show trashed records appropriately in the workspace and offer eligible recovery actions.

## Requirements

- [04-4-interface](../../plan/04-4-interface.md)
- [05-1-trash-and-restore](../../plan/05-1-trash-and-restore.md)

## Dependencies

- `L01-trash-api`
- `D05-list-ui`

## Implementation steps

- Add the trash area for owners and admins.
- Display metadata-only deleted rows in shared users’ lists and connect restore and permanent-delete controls for authorized users.

## Acceptance checks

- [x] Shared users see the required deletion details without content controls. Owners and admins can restore and purge.

## Verification

Chrome verified trash, restricted Viewer access, and restoration. The owner controls expose permanent deletion.
