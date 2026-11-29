# Temporary view-only share link

See section 5.2 of the [assessment brief](<../requirement/Datastride_Full Stack_Technical_Assessment.md>).

## What the client expects

Let owners and admins create and revoke anonymous links scoped to one document. Check access on the server and show an expiry message when a link expires during viewing. Document what viewers can retain after viewing.

## Assessment details

An owner or admin can create a link that lets a person without an account look at a document for a limited time.

- The creator chooses how long the link works (for example 15 minutes, 1 hour, 24 hours).

- Whoever opens the link can view the document and nothing else: no editing, no sharing, no browsing of other documents.

- When the time is up, access ends. A person who is already looking at the document when time runs out loses access too, and sees a clear “link expired” message.

- The creator can end a link early and can see which links are active for a document.

- Decide for yourself how strictly “view only” can be enforced (for example, whether viewing also allows saving a copy, etc) and state what you chose and why.
