Feature: Community membership
  A signed-in user joins a community, leaves it and chooses the active community.

  Background:
    Given the web app runs with a stub gateway

  @unit @REQ-11 @REQ-16
  Scenario: The refresh response holds no token
    Given the session token carries the community 7
    When a signed-in user sends a refresh request that expects the community 7
    Then the response body is "{\"ok\":true,\"communityMatches\":true}"
    And the response sets the token cookies as httpOnly
