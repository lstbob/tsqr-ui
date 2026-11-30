Feature: Browse communities
  A signed-in user browses the communities of the registry.

  @ui @REQ-9
  Scenario: The admin browses the communities
    Given the admin is signed in
    And the admin opens the page "/communities"
    When the admin selects the card "Browse Communities"
    Then the heading "Browse Communities" is shown
    And the list shows the community "Sofia Community Center"
