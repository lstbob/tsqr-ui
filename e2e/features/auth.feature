Feature: Sign in and sign out
  The web app lets a user sign in with an email and a password and sign out again.

  @ui @REQ-1
  Scenario: The admin signs in with the correct credentials
    Given the visitor is on the sign-in page
    When the visitor signs in with the admin email and the admin password
    Then the portal dashboard is shown
    And the header shows the name "Platform Administrator"

  @ui @REQ-2
  Scenario: A wrong password keeps the visitor on the sign-in page
    Given the visitor is on the sign-in page
    When the visitor signs in with the admin email and the password "not-the-password"
    Then the sign-in page is still shown

  @ui @REQ-3
  Scenario: The admin signs out
    Given the admin is signed in
    When the admin chooses "Sign Out" in the user menu
    Then the landing page is shown
    When the visitor opens the page "/portal"
    Then the sign-in page is shown

  @ui @REQ-4
  Scenario: A visitor who is not signed in cannot open the portal
    Given nobody is signed in
    When the visitor opens the page "/portal"
    Then the sign-in page is shown
