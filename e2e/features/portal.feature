Feature: Portal pages
  The admin opens each portal page.

  @ui @REQ-10
  Scenario Outline: The admin opens the <name> page
    Given the admin is signed in
    When the admin opens the page "<path>"
    Then the heading "<heading>" is shown

    Examples:
      | name         | path                  | heading       |
      | members      | /portal/members       | Members       |
      | reservations | /portal/reservations  | Reservations  |
      | loans        | /portal/loans         | Active Loans  |
      | profile      | /portal/profile       | My Profile    |
      | inventory    | /portal/inventory     | Inventory     |
