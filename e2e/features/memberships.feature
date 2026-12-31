Feature: Community membership
  A signed-in user joins a community, leaves it and chooses the active community.

  Background:
    Given the web app runs with a stub gateway

  @ui @REQ-1 @REQ-2
  Scenario: The user sees the communities of the membership
    Given a signed-in user who is a member of "Sofia Community Center" and "Plovdiv Makers" and has "Sofia Community Center" as the active community
    When the user selects the link "My communities" in the communities navigation
    Then the list of memberships shows "Sofia Community Center" and "Plovdiv Makers"
    And "Sofia Community Center" is marked as the active community
    And "Plovdiv Makers" is not marked as the active community

  @ui @REQ-3
  Scenario: Join is offered for an active community that the user has not joined
    Given a signed-in user who is a member of no community
    And an active community "Varna Garden Club" exists
    When the user opens the detail page of "Varna Garden Club"
    Then the action "Join" is shown

  @ui @REQ-4
  Scenario Outline: Join is not offered when <reason>
    Given a signed-in user who is a member of "Sofia Community Center"
    And a community "Varna Garden Club" with the status "<status>" exists
    When the user opens the detail page of "<community>"
    Then the action "Join" is not shown

    Examples:
      | reason                       | community              | status              |
      | the user is already a member | Sofia Community Center | Active              |
      | the community is not active  | Varna Garden Club      | PendingConfirmation |

  @ui @REQ-5 @REQ-9 @REQ-15
  Scenario: The user joins a community and sees it as active
    Given a signed-in user who is a member of no community
    And an active community "Varna Garden Club" exists
    And the session token carries the new community after 2 refresh calls
    When the user opens the detail page of "Varna Garden Club"
    And the user selects "Join"
    Then a progress message is shown
    And the page is loaded again
    And the list of memberships shows "Varna Garden Club"
    And "Varna Garden Club" is marked as the active community

  @ui @REQ-6 @REQ-9 @REQ-15
  Scenario: The user switches the active community
    Given a signed-in user who is a member of "Sofia Community Center" and "Plovdiv Makers" and has "Sofia Community Center" as the active community
    And the session token carries the new community after 2 refresh calls
    When the user opens the page "/communities/memberships"
    And the user selects "Make active" for "Plovdiv Makers"
    Then a progress message is shown
    And "Plovdiv Makers" is marked as the active community
    And "Sofia Community Center" is not marked as the active community
    And the stub gateway received a call to "/api/auth/refresh"

  @ui @REQ-7 @REQ-14
  Scenario: Leave asks for a confirmation and Cancel changes nothing
    Given a signed-in user who is a member of "Sofia Community Center" and "Plovdiv Makers"
    When the user opens the page "/communities/memberships"
    And the user selects "Leave" for "Plovdiv Makers"
    Then a confirmation for "Plovdiv Makers" is shown
    And the stub gateway received no leave request
    When the user cancels the confirmation
    Then the stub gateway received no leave request
    And the list of memberships shows "Plovdiv Makers"

  @ui @REQ-8
  Scenario: The user leaves a community
    Given a signed-in user who is a member of "Sofia Community Center" and "Plovdiv Makers"
    When the user opens the page "/communities/memberships"
    And the user selects "Leave" for "Plovdiv Makers"
    And the user confirms the confirmation
    Then the list of memberships does not show "Plovdiv Makers"
    And the list of memberships shows "Sofia Community Center"

  @ui @REQ-10
  Scenario: The token does not change within 30 seconds
    Given a signed-in user who is a member of "Sofia Community Center" and "Plovdiv Makers" and has "Sofia Community Center" as the active community
    And the session token never carries the new community
    And the browser clock is controlled
    When the user opens the page "/communities/memberships"
    And the user selects "Make active" for "Plovdiv Makers"
    And 31 seconds pass
    Then the user is told to try again later
    And the stub gateway received no more than 16 calls to "/api/auth/refresh"

  @unit @REQ-11 @REQ-16
  Scenario: The refresh response holds no token
    Given the session token carries the community 7
    When a signed-in user sends a refresh request that expects the community 7
    Then the response body is "{\"ok\":true,\"communityMatches\":true}"
    And the response sets the token cookies as httpOnly

  @ui @REQ-12
  Scenario Outline: Community staff see a message when they try to <action>
    Given a signed-in user who is community staff
    And the API answers "<action call>" with 403 "StaffCannotChangeCommunity"
    When the user <steps>
    Then the message "Community staff cannot join, leave or switch communities." is shown

    Examples:
      | action                | action call                 | steps                                                                                      |
      | join a community     | join a community            | opens the detail page of "Varna Garden Club" and selects "Join"                             |
      | switch the active one | switch the active community | opens the page "/communities/memberships" and selects "Make active" for "Plovdiv Makers" |

  @ui @REQ-13
  Scenario Outline: The user sees the message for the error code <code>
    Given a signed-in user who is a member of "Sofia Community Center" and "Plovdiv Makers"
    And the API answers "<action call>" with <status> "<code>"
    When the user opens the page "/communities/memberships"
    And the user selects "<action>" for "Plovdiv Makers"
    Then the message "<message>" is shown

    Examples:
      | action      | action call                 | status | code               | message                                                          |
      | Make active | switch the active community | 400    | CommunityNotActive | This community is not active, so it cannot be joined or chosen. |
      | Leave       | leave a community           | 404    | MembershipNotFound | You are not a member of this community.                         |

  @ui @REQ-8 @REQ-9
  Scenario: Leaving the active community waits until the token no longer carries it
    Given a signed-in user who is a member of "Sofia Community Center" and "Plovdiv Makers" and has "Plovdiv Makers" as the active community
    And the session token carries the new community after 2 refresh calls
    When the user opens the page "/communities/memberships"
    And the user selects "Leave" for "Plovdiv Makers"
    And the user confirms the confirmation
    Then a progress message is shown
    And the list of memberships does not show "Plovdiv Makers"
    And the session token carried no community after 3 refresh calls

  @ui @REQ-8 @REQ-10
  Scenario: The user is told when the token still carries the community that they left
    Given a signed-in user who is a member of "Sofia Community Center" and "Plovdiv Makers" and has "Plovdiv Makers" as the active community
    And the session token never carries the new community
    And the browser clock is controlled
    When the user opens the page "/communities/memberships"
    And the user selects "Leave" for "Plovdiv Makers"
    And the user confirms the confirmation
    And 31 seconds pass
    Then the user is told to try again later

  @ui @REQ-9
  Scenario Outline: A <status> from the refresh keeps the user signed in
    Given a signed-in user who is a member of "Sofia Community Center" and "Plovdiv Makers" and has "Sofia Community Center" as the active community
    And the first refresh call answers <status>
    When the user opens the page "/communities/memberships"
    And the user selects "Make active" for "Plovdiv Makers"
    Then "Plovdiv Makers" is marked as the active community
    And the user is still signed in

    Examples:
      | status |
      | 429    |
      | 503    |

  @ui @REQ-10
  Scenario: The message stays when the token does not change after a join
    Given a signed-in user who is a member of no community
    And an active community "Varna Garden Club" exists
    And the session token never carries the new community
    And the browser clock is controlled
    When the user opens the detail page of "Varna Garden Club"
    And the user selects "Join"
    And 31 seconds pass
    Then the user is told to try again later
    And a link "My communities" is shown next to the message

  @ui @REQ-13
  Scenario Outline: The user sees the message for <code> when they join
    Given a signed-in user who is a member of no community
    And the API answers "join a community" with <status> "<code>"
    When the user opens the detail page of "Varna Garden Club" and selects "Join"
    Then the message "<message>" is shown

    Examples:
      | code               | status | message                                                        |
      | AlreadyMember      | 409    | You are already a member of this community.                    |
      | CommunityNotActive | 400    | This community is not active, so it cannot be joined or chosen. |
