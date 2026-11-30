# Requirements

- REQ-1 (event): When a user submits a correct email and password on the sign-in page, the web app shall open the portal dashboard and show the user's name in the header.
- REQ-2 (unwanted): If a user submits a wrong password on the sign-in page, then the web app shall keep the user on the sign-in page.
- REQ-3 (event): When a signed-in user chooses Sign Out in the user menu, the web app shall end the session and show the landing page.
- REQ-4 (state): While no user is signed in, the web app shall redirect a request for a portal page to the sign-in page.
- REQ-5 (event): When a visitor submits the registration form with a full name, a new email and a valid password, the web app shall create the account and open the portal dashboard.
- REQ-6 (unwanted): If a visitor submits the registration form with an email that already has an account, then the web app shall keep the visitor on the registration page.
- REQ-7 (event): When a signed-in user opens the Tool Library, the web app shall list the tools of the catalog.
- REQ-8 (event): When a signed-in user selects a tool in the Tool Library, the web app shall show the detail page of that tool with the tool model as heading.
- REQ-9 (event): When a signed-in user opens Browse Communities, the web app shall list the communities of the registry.
- REQ-10 (event): When the admin opens a portal page (members, reservations, loans, profile or inventory), the web app shall show the heading of that page.
