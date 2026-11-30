Feature: Browse the Tool Library
  A signed-in user browses the tools and opens one tool.

  @ui @REQ-7
  Scenario: The tools list shows the tools of the catalog
    Given the admin is signed in
    When the admin opens the page "/tools"
    Then the heading "Tool Library" is shown
    And the list shows the tool "Claw Hammer 16oz"

  @ui @REQ-8
  Scenario: The admin opens one tool
    Given the admin is signed in
    And the admin opens the page "/tools"
    When the admin selects the tool "Claw Hammer 16oz"
    Then the heading "Claw Hammer 16oz" is shown
    And the link "Back to Tool Library" is shown
