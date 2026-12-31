@e2e
Feature: Member pages without age and address
  Staff register and view members by name, email and phone number only.

  @ui @REQ-1
  Scenario: The register form asks for no age and no address
    Given the admin is signed in
    When the admin opens the page "/portal/members/register"
    Then the member form has the fields "First Name, Middle Name, Last Name, Email, Phone Number"
    And the member form has no field "Age"
    And the member form has no field "Address"

  @ui @REQ-2
  Scenario: Registering a member sends no age and no address
    Given the admin is signed in
    And the member registration is accepted
    When the admin opens the page "/portal/members/register"
    And the admin registers the member "Ada Lovelace" with the email "ada@example.com" and the phone number "0123456789"
    Then the registration request has the property "firstName"
    And the registration request has the property "phoneNumber"
    And the registration request has no property "age"
    And the registration request has no property "address"

  @ui @REQ-3
  Scenario: The member page shows no age and no address
    Given the admin is signed in
    And the member 7 "Ada Lovelace" exists with the email "ada@example.com" and the phone number "0123456789"
    When the admin opens the page "/portal/members/7"
    Then the member page shows the email "ada@example.com"
    And the member page shows the phone number "0123456789"
    And the member page has no label "Age"
    And the member page has no label "Address"
