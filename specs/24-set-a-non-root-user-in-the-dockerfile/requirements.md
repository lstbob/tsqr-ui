# Requirements

- REQ-1 (event): When the tsqr-ui image starts with plain docker run and no --user option, the tsqr-ui image shall run its main process with a uid that is not 0.
- REQ-2 (event): When the tsqr-ui image starts alone without root, the tsqr-ui image shall answer GET / with HTTP status 200.
- REQ-3 (ubiquitous): The tsqr-ui image shall pass the own e2e suite of the tsqr-ui repository.
