# Architecture design (written)

See section 6 of the [assessment brief](<../requirement/Datastride_Full Stack_Technical_Assessment.md>).

## What the client expects

Write the architecture during implementation. Include a diagram and answer all ten questions below, including partial failures, AWS hosting, and running multiple application instances.

## Assessment details

Add a document named ARCHITECTURE (README section or separate file). Aim for two to three pages, with at least one diagram. It should be written before or while you build, not after. Answer the following in your own words:

| **#** | **Question** |
| --- | --- |
| 1 | Draw the main parts of your system and how a request flows from the browser to the stored file and back. |
| 2 | Describe your data model. What do you store, where, and why did you shape it this way? How do you find the documents a given person may see, and how does that stay fast as the number of documents grows? |
| 3 | Explain how you decide, for every request, whether someone is allowed to do something. Where does this logic live, and how do you make sure no route can forget it? |
| 4 | Describe the full life of a temporary link: creation, use, expiry, early ending, and what the recipient can and cannot do. What could go wrong, and what did you decide to accept? |
| 5 | Describe the full life of a deleted document, including what happens to its files, versions, sharing, and links. |
| 6 | Explain how role and group changes are felt by people who are already signed in. |
| 7 | Describe what can go wrong when something fails halfway through an operation such as an upload, a new version or a permanent delete, and how your design copes. |
| 8 | Describe how you would run this on AWS for real use: where files and data live, how downloads are kept private, how secrets are handled, and how it is deployed. |
| 9 | What would stop working if the application ran as several copies behind a load balancer, and how would you fix each problem? |
| 10 | What did you deliberately leave out, and what would you build next? |
