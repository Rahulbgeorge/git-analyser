Git Issue Tracker System:

please refer to .antigravity/ANTIGRAVITY.md for more details

Problem statement:
    - Login Page(email|username|phone + password), assume signup happens from backend
    - Give users the functionality to add their project to our platform,
    - Accept the Git Token from customers, there could be multiple git tokens, from systems like github, gitlab...
    - fetch All issues and comments
    - If Required synchronize in background in crons, if too many issues are there, such that the tokens wont come under heavy load
    - Ability to add issues
    - Track all commits and changes that occur in the issues
    - Verify if the token has required permission, if it doesnt exists, give specific instruction on what to enable on the token and what not to
    - synchronize new update for the issues every 1 hour, using background cron.


-----------------------
Phase 2, (keep in mind while designing and coding, execute only after first phase is working and smooth)

- Use AI Agents to summarize, the issues and to automatically assign a priority and rough deadline to it
- Use AI agents to efficiently reshape the title to appropriate ones
- Use AI Agent to decide priority , by looking at the list of available items.
- Map skills of employees by looking at track record of what they have worked on before