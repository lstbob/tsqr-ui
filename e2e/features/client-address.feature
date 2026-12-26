Feature: The gateway receives the address of the user
  The gateway and autheo limit requests per address. The web app passes the address of each user, so one user cannot use the limit of another user.

  @unit
  Scenario Outline: The web app passes the address of the user for <request>
    Given the web app runs with a stub gateway
    When a signed-in user with the address "203.0.113.7" sends "<method>" to "<path>"
    Then the stub gateway receives "<gateway path>" from "203.0.113.7"

    Examples:
      | request              | method | path                      | gateway path              |
      | a sign-in            | POST   | /api/auth/login           | /api/auth/login           |
      | a registration       | POST   | /api/auth/register        | /api/auth/register        |
      | a password link      | POST   | /api/auth/forgot-password | /api/auth/forgot-password |
      | a new password       | POST   | /api/auth/reset-password  | /api/auth/reset-password  |
      | a token refresh      | POST   | /api/auth/refresh         | /api/auth/refresh         |
      | the session data     | GET    | /api/auth/me              | /api/auth/me              |
      | a proxied call       | GET    | /api/proxy/tools          | /api/tools                |
      | a page of the server | GET    | /tools/1                  | /api/tools/1              |
