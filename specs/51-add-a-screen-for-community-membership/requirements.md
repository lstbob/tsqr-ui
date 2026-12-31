# Requirements

- REQ-1 (event): When a signed-in user opens the page "/communities/memberships", the web app shall list each membership of the user with the community name and the joined date, and mark the active community.
- REQ-2 (ubiquitous): The web app shall show a link "My communities" to "/communities/memberships" in the navigation of the communities pages.
- REQ-3 (complex): While the community is active and the user is not a member of it, when the user opens the detail page of the community, the web app shall show the action "Join".
- REQ-4 (unwanted): If the user is already a member of the community or the community is not active, then the web app shall not show the action "Join" on the detail page of the community.
- REQ-5 (event): When the user joins a community, the web app shall wait until the session token carries the community as the active one and then show the community as active.
- REQ-6 (event): When the user selects "Make active" for a community, the web app shall wait until the session token carries the community as the active one and then mark the community as active in the list.
- REQ-7 (event): When the user selects "Leave" for a community, the web app shall ask for a confirmation.
- REQ-8 (event): When the user confirms "Leave", the web app shall remove the community from the list of memberships.
- REQ-9 (event): When a join or a switch of the active community succeeded, the web app shall call "/api/auth/refresh" repeatedly, for at most 30 seconds, until the community_id claim of the token equals the chosen community.
- REQ-10 (unwanted): If the community_id claim of the token is not the chosen community after 30 seconds, then the web app shall tell the user to try again later.
- REQ-11 (ubiquitous): The web app shall read the community_id claim of the token on the server.
- REQ-12 (unwanted): If the API answers with the error code StaffCannotChangeCommunity, then the web app shall show a message that community staff cannot join, leave or switch communities.
- REQ-13 (unwanted): If the API answers with the error code AlreadyMember, MembershipNotFound or CommunityNotActive, then the web app shall show the message that belongs to that code.
- REQ-14 (state): While the user has not confirmed "Leave", the web app shall send no leave request.
- REQ-15 (state): While the session token does not yet carry the chosen community, the web app shall show a progress message.
- REQ-16 (ubiquitous): The web app shall not send the access token or the refresh token to the browser in the response of "/api/auth/refresh".
