# ANTIGRAVITY RULES

## ARCHITECTURE RULES

- External packages should be accessed only via interfaces, and if possiblity of multiple such external packages exist, then follow a strategy pattern with combination of Factory pattern class

### FOLLOW LAYERED ARCHITECTURE ONLY

### Controller
- django_views goes here
- Handles HTTP only
- Validation + response formatting
- No DB queries

### Service
- Business logic
- Transaction handling

### Repository
- ORM queries only
- No business rules


## CODING RULES
- in python consume a new line only to reduce complexity of readability, for instance there is too many chained for loops and if statements
- if its not too complex, feel free to use max of 79chars per line
- follow pep8 standards,
- ensure that the code is logically grouped
- ensure that comments are added around logical groups and wherever the logic is little complex, simple stuff can be avoided
- use good naming so that its easy to understand
- Handle only known exceptions, unknown exceptions let it crash, such that it will get handled by the exception handling middleware
- while defining constants, always create a class and the variables add under it, so that its easy to read, and accidentaly wrong variables is not used
- Always use a standardized API response format for success and failure (e.g., wrap data in a `data` field and errors in an `errors` field).
- When defining Django model fields (especially ForeignKeys), avoid multi-line definitions. Keep them on a single line, prioritizing field type and `related_name`. Leave one line space between choices (defined as tuples) and actual fields.

## Constraints

- Never modify existing public interfaces
- Prefer composition over inheritance
- Add tests for every service
- All DB access via repository only


## Naming convention

OrderService
OrderRepository
OrderController

Method names:
create_order()
get_order_by_id()



# BASIC CODING RULES

- follow 79 chars per line
- Leave 2 line space between each class
- Interclass communication should always happen via pydantic classes, do not use dictionary to direct communication between two classes
- 



# Logging System:

- Ensure there is a global 500 exception catching model, no need to catch for unknown exceptions and return a standard exception as output, Log the exception to .err.log
- All general logs should be of below format
  `<datetime> <method_type> <url_path_with_params> <status_code> <response_time_in_ms>`


# How to plan


## plan the UI-UX flow
- Assume and confirm a rought UI-flow, how the frontend will roughly look like, 
- what buttons and interactions will be there in each page
- this will help us understand what apis, and what data might be required and what apis to build

## plan the DB schema
- Based on the UI-UX flow, plan the DB schema
- Ensure that the DB schema is normalized and follows the best practices
- Use ER diagrams to visualize the DB schema
- Use ER diagrams to visualize the DB schema


## plan the API
- Based on the UI-UX flow, plan the API
- Ensure that the API is normalized and follows the best practices
- Use ER diagrams to visualize the API
- Use ER diagrams to visualize the API
- Break down to reusable components, and design patterns while implementing logic and external packages, like payment gateways, sms client, git client etc...


## DOCUMENATION, YOUR LAST STEP OF CODING

- After implementing the code, always generate the documentation for the code
- try to split the code based on user_flows, such that its easy to understand, feel free to put refrence of the code/class/function for understanding/linking to the code directly
- at the bottom of each flow, Neat curl of each api hit, such that i can just copy paste it and get the response in a postman. Use `<details>` and `<summary>` to make technical details like curls and responses expandable.
- Use ER diagrams to visualize the DB schema
- Use ER diagrams to visualize the API
- Use ER diagrams to visualize the API
- Use ER diagrams to visualize the API