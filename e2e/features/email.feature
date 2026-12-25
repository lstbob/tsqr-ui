Feature: Links in emails
  A visitor sets a forgotten password and changes the email with a link from an email.

  @ui
  Scenario: A visitor sets a new password with the link in the email
    Given a registered visitor with the password "First-Passw0rd!"
    And the visitor is on the sign-in page
    When the visitor chooses "Forgot it?"
    And the visitor asks for a reset link
    And the visitor opens the reset link in the email
    And the visitor sets the password "Second-Passw0rd!"
    Then the page says "Your new password is set."
    When the visitor signs in with the password "Second-Passw0rd!"
    Then the portal dashboard is shown

  @ui
  Scenario: A visitor confirms a new email after signing in again
    Given a registered visitor with the password "First-Passw0rd!"
    When the visitor signs in with the password "First-Passw0rd!"
    Then the portal dashboard is shown
    When the visitor asks to change the email to a new address
    And the visitor signs out and opens the confirmation link in the email
    And the visitor signs in on this page with the password "First-Passw0rd!"
    And the visitor confirms the new email
    And the visitor signs in with the new email and the password "First-Passw0rd!"
    Then the portal dashboard is shown

  @ui
  Scenario: Sign-in does not send the visitor to another site
    Given a registered visitor with the password "First-Passw0rd!"
    When the visitor opens the page "/login?from=//example.com/portal"
    And the visitor signs in on this page with the password "First-Passw0rd!"
    Then the portal dashboard is shown
