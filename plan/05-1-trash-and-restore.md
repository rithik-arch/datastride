# Soft delete and restore

See section 5.1 of the [assessment brief](<../requirement/Datastride_Full Stack_Technical_Assessment.md>).

## What the client expects

Preserve versions and sharing in trash. Shared users see the name and deletion details. Owners and admins can also access content, restore, or purge it. Automatically purge after seven days.

## Assessment details

- Deleting a document moves it to a trash area instead of erasing it. 

- The people with account who had only view/edit access to the document can see the name of the document in their doc list, and who deleted that and when.

- The owner and admins can see content of trashed documents, restore them, or remove them permanently.

- Trashed documents are permanently removed automatically after 7 days.

- Restoring a document brings back its versions and its sharing exactly as they were.
