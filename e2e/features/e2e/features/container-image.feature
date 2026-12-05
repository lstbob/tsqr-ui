Feature: The web app image runs without root
  The runtime image of the web app sets a user that is not root, and the app still works.

  @unit @REQ-1
  Scenario: The runtime stage sets a user that is not root
    Given the Dockerfile of the web app
    When the runtime stage is read
    Then the last USER instruction before the ENTRYPOINT names a user other than root

  @ui @REQ-2
  Scenario: The landing page answers with status 200
    Given nobody is signed in
    When the visitor requests the page "/"
    Then the server answers with status 200

  @ui @REQ-3
  Scenario: The admin can still sign in on the image
    Given the visitor is on the sign-in page
    When the visitor signs in with the admin email and the admin password
    Then the portal dashboard is shown
