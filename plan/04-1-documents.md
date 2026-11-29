# Documents

See section 4.1 of the [assessment brief](<../requirement/Datastride_Full Stack_Technical_Assessment.md>).

## What the client expects

Validate file type and size on upload, save metadata, and apply access filtering before listing, searching, or counting documents. Authorize downloads and deletion on the server.

## Assessment details

- Upload and download PDF, CSV and TXT files up to 5 MB each. Anything else must be rejected with a clear message.

- Keep the filename, owner, type, size, created date and updated date for every document.

- Show each user a searchable list of the documents by filenames that they are allowed to see, filterable by file type, with actions that match their role.

- Allow authorized users to delete documents (see 5.1 for how deletion behaves).
