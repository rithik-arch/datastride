# I03 · Build the login UI

## Outcome

Let seeded users sign in and sign out from the workspace.

## Requirements

- [03-users-and-roles](../../plan/03-users-and-roles.md)
- [04-4-interface](../../plan/04-4-interface.md)

## Dependencies

- `I01-login-api`

## Implementation steps

- Build the sign-in form and connect it to the session API.
- Handle submission, invalid credentials, and restoring the signed-in view on refresh.

## Acceptance checks

- [x] All four users can reach the workspace, remain signed in after refresh while the session is valid, and sign out.
- [x] The form provides usable loading and error states.

## Verification

Chrome verified all four demo identities, bad credentials, refresh, and sign-out.
