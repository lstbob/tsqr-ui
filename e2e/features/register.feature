Feature: Register an account
  A visitor creates an account with a name and an email, and sets the password with the link in the email.

  @ui @REQ-5
  Scenario: A visitor registers with a new email
    Given the visitor is on the registration page
    When the visitor registers as "E2E Tester" with a new email
    Then the page tells the visitor to check the email
    When the visitor opens the registration link in the email
    And the visitor sets the password "First-Passw0rd!"
    Then the page says "Your new password is set."
    When the visitor signs in with the password "First-Passw0rd!"
    Then the portal dashboard is shown
    And the header shows the name "E2E Tester"

  @ui @REQ-6
  Scenario: The page gives the same answer for an email that has an account
    Given the visitor is on the registration page
    When the visitor registers as "Duplicate Admin" with the admin email
    Then the page tells the visitor to check the email

  @ui
  Scenario: A visitor asks for the registration link again
    Given the visitor is on the registration page
    When the visitor registers as "E2E Tester" with a new email
    And the visitor asks for the registration email again
    Then the page says "We sent the email again."
