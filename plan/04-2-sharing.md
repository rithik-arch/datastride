# Sharing

See section 4.2 of the [assessment brief](<../requirement/Datastride_Full Stack_Technical_Assessment.md>).

## What the client expects

Let owners and admins grant and revoke access. An Editor can grant view access to a document they own. A Viewer can never receive edit access. Apply visibility rules even when a request supplies a document ID directly.

## Assessment details

- Owners and admins can give specific users access to a document, and take it away again.

- Two access levels exist: Can view and Can edit. Viewers can never be given edit access.

- Editors can share but only give view access to someone else.

- A document someone is not allowed to see must be invisible to them in every way: in lists, search, counts, and direct requests.
