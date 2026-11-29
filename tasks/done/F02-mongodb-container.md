# F02 · Run MongoDB in a local container

## Outcome

Provide a local MongoDB instance while React and Express run on the host.

## Requirements

- [02-technology](../../plan/02-technology.md)

## Dependencies

None.

## Implementation steps

- Once access and setup choices are confirmed, document the container startup, connection settings, and stop commands.
- Verify that the host can connect and that data survives a restart with the chosen persistence setup.

## Acceptance checks

- [x] The approved Docker invocation starts MongoDB and the host can connect.
- [x] Restart the container and confirm that the test data persists.

## Approved setup

- Use the existing `mongodb` container from the `mongo:8.0` image, with MongoDB published at `127.0.0.1:27017` on the host. The server reports MongoDB 8.0.38.
- Use `docker start mongodb`, `docker stop mongodb`, and `docker restart mongodb` to manage the existing container.

## Verification

- A host-side MongoDB driver wrote and read a disposable record in `datastride_f02_verification` before the restart.
- The user ran `docker restart` on the existing container. The host reconnected, confirmed that MongoDB reported a different process ID, read the same record, and removed the disposable collection.
- The data mount and persistence across container replacement are unverified.
