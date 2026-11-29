Feature: Register an account
  A visitor creates an account on the registration page.

  @ui @REQ-5
  Scenario: A visitor registers with a new email
    Given the visitor is on the registration page
    When the visitor registers as "E2E Tester" with a new email and the password "Passw0rd!e2e"
    Then the portal dashboard is shown
    And the header shows the name "E2E Tester"

  @ui @REQ-6
  Scenario: A visitor cannot register with an email that has an account
    Given the visitor is on the registration page
    When the visitor registers as "Duplicate Admin" with the admin email and the password "Passw0rd!e2e"
    Then the registration page is still shown
