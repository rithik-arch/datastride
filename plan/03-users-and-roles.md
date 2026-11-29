# Users and roles

See section 3 of the [assessment brief](<../requirement/Datastride_Full Stack_Technical_Assessment.md>).

## What the client expects

Seed the four demo accounts and document their credentials. Use Bob and Charlie to verify that Editors cannot manage each other’s documents without the required grant. Every grant is capped by the recipient’s role.

## Assessment details

Provide a simple login with four seeded accounts and list the demo credentials in your README.

| **User** | **Role** | **Intent** |
| --- | --- | --- |
| Alice | Admin | Full oversight of all documents and users. |
| Bob | Editor | Can add and manage their own documents. |
| Charlie | Editor | Same as Bob; used to test separation between users. |
| David | Viewer | Can only see what others make available to them. |
Admins can manage everything. Editors can upload and manage documents they own. Viewers can never create, change or remove anything, regardless of what is shared with them. A document-level permission can never give a person more power than their role allows. Where this brief is silent, make a reasonable decision and record it under Assumptions in your README.
