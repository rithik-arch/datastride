# Simultaneous uploads

See section 5.5 of the [assessment brief](<../requirement/Datastride_Full Stack_Technical_Assessment.md>).

## What the client expects

Verify that two overlapping uploads create distinct history entries, preserve both files, and leave no file without a corresponding version record.

## Assessment details

- If two people upload a new version of the same document that start before either completes, both uploads must be handled correctly. The history must stay consistent and no uploaded file may be lost or left unreferenced.
