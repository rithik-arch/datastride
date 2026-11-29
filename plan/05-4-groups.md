# Groups

See section 5.4 of the [assessment brief](<../requirement/Datastride_Full Stack_Technical_Assessment.md>).

## What the client expects

Combine individual and group grants by taking the most permissive grant within the user’s role. After group removal, only the grants still available to the user should apply.

## Assessment details

- Admins can create groups of users, and documents can be shared with a group as well as with individuals.

- A person’s access is the combination of everything granted to them directly and through their groups. Where two grants differ, the person gets the more generous one, still within their role limits.

- Removing someone from a group removes the access that came from it straight away.
