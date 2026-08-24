Build and complete the DELIVERY AGENT role UI for the existing Last-Mile Delivery Tracker application.

IMPORTANT:
- Do NOT remove or redesign the existing Admin UI.
- Do NOT remove or redesign the existing Customer UI.
- Do NOT break any existing navigation or functionality.
- Keep the existing Last-Mile Delivery Tracker visual design system.
- Keep the existing colors, typography, cards, buttons, status badges, sidebar/navigation style, and spacing.
- Use realistic mock/in-memory data for now.
- Do NOT connect to a backend yet.

DELIVERY AGENT LOGIN:

The existing login screen must allow the user to select:

- Customer
- Delivery Agent
- Admin

When Delivery Agent is selected and a valid non-empty email and password are entered, navigate to the Delivery Agent Dashboard.

Do not use a hardcoded email or password.

--------------------------------------------------
AGENT DASHBOARD
--------------------------------------------------

Create a professional Delivery Agent Dashboard.

Show:

- Agent name
- Agent ID
- Current zone
- Availability status
- Current workload
- Today's assigned deliveries
- Completed deliveries
- Failed deliveries
- On-time delivery rate

Add summary cards:

1. Assigned Today
2. In Progress
3. Delivered
4. Failed

Add a prominent availability control:

Available / Unavailable

When the agent changes availability, update the displayed state in the mock UI.

Show a "Today's Deliveries" section.

Each delivery card should contain:

- Order ID
- Customer name
- Pickup location
- Delivery location
- Zone
- Package weight
- Payment type
- Current status
- ETA
- View Details button

--------------------------------------------------
AGENT NAVIGATION
--------------------------------------------------

Create Agent navigation containing:

- Dashboard
- Assigned Orders
- Order Details
- Delivery History
- Failed Deliveries
- Profile
- Logout

Make every navigation item clickable.

--------------------------------------------------
ASSIGNED ORDERS
--------------------------------------------------

Create an Assigned Orders screen.

Display a list/table of orders assigned to the current agent.

Columns/cards should show:

- Order ID
- Customer
- Pickup
- Destination
- Zone
- Weight
- Payment Type
- ETA
- Status
- Action

Add filters:

- All
- Picked Up
- In Transit
- Out for Delivery
- Delivered
- Failed

Add a search field for Order ID/customer.

Clicking an order must open the Order Details screen.

--------------------------------------------------
ORDER DETAILS
--------------------------------------------------

Create a detailed Order Details screen.

Show:

ORDER INFORMATION:
- Order ID
- Order creation date
- Order type: B2B/B2C
- Payment type: Prepaid/COD

CUSTOMER:
- Customer name
- Customer phone
- Customer email

PICKUP:
- Pickup address
- Pickup pincode
- Pickup zone

DELIVERY:
- Delivery address
- Delivery pincode
- Delivery zone

PACKAGE:
- Length
- Breadth
- Height
- Actual weight
- Volumetric weight
- Billable weight

DELIVERY:
- Assigned agent
- Current status
- ETA
- Delivery attempt count

Show a visual tracking timeline.

--------------------------------------------------
STATUS UPDATE
--------------------------------------------------

Create a clear "Update Delivery Status" section.

The normal delivery lifecycle is:

Order Created
→ Picked Up
→ In Transit
→ Out for Delivery
→ Delivered

The agent should be able to move the order through the lifecycle using clickable buttons.

Example:

Current status:
Picked Up

Available next action:
"Mark In Transit"

After clicking:

Current status:
In Transit

Available next action:
"Mark Out for Delivery"

Then:

"Mark Delivered"

Every status update should immediately update the mock UI.

Show a timestamp for each status update.

--------------------------------------------------
DELIVERY CONFIRMATION
--------------------------------------------------

When the agent chooses "Delivered":

Show a confirmation modal:

"Confirm delivery?"

Display:

- Order ID
- Customer
- Delivery address
- Payment type
- Current status

Buttons:

Cancel
Confirm Delivery

After confirmation:

- Status becomes Delivered
- Timeline updates
- Delivery appears in Delivery History
- Show a success notification

--------------------------------------------------
COD DELIVERY
--------------------------------------------------

For COD orders, show:

- Order amount
- COD amount to collect

When marking a COD order as Delivered, show:

"Confirm COD collection"

with:

- Amount
- Payment collected toggle/checkbox

Require confirmation before completing the delivery.

For Prepaid orders, do not show COD collection.

--------------------------------------------------
FAILED DELIVERY
--------------------------------------------------

The agent must be able to mark a delivery as Failed.

Show:

"Mark Delivery Failed"

Require:

Failure reason dropdown:

- Customer unavailable
- Incorrect address
- Customer refused delivery
- Delivery location inaccessible
- Package issue
- Other

Also provide:

- Additional notes
- Attempt number
- Date/time

Buttons:

Cancel
Submit Failed Delivery

After submission:

- Status becomes Failed
- Failure reason appears in Order Details
- Attempt count increases
- Show "Reschedule Required" indication
- Show a notification that the customer can reschedule

--------------------------------------------------
FAILED DELIVERIES SCREEN
--------------------------------------------------

Create a Failed Deliveries screen.

Show:

- Order ID
- Customer
- Failure reason
- Attempt number
- Failed date/time
- Delivery address
- Current reschedule status

Possible reschedule states:

- Awaiting Customer
- Rescheduled
- Reassigned

Clicking an order opens its details.

--------------------------------------------------
DELIVERY HISTORY
--------------------------------------------------

Create Delivery History.

Show completed and failed deliveries.

Columns/cards:

- Order ID
- Customer
- Date
- Destination
- Final status
- Attempt count
- Delivery time

Add filters:

- Delivered
- Failed
- Rescheduled

Add search.

--------------------------------------------------
AGENT PROFILE
--------------------------------------------------

Create an Agent Profile screen.

Show:

- Profile photo/avatar
- Agent name
- Agent ID
- Email
- Phone
- Current zone
- Availability
- Total deliveries
- Successful deliveries
- Failed deliveries
- On-time delivery rate

Include:

Edit Profile
Change Availability
Logout

Use mock data.

--------------------------------------------------
AGENT MOBILE VIEW
--------------------------------------------------

Keep the existing Agent Mobile View if it already exists.

Improve it so it represents the same Agent functionality in a phone-sized layout.

The mobile view should show:

- Agent header
- Availability toggle
- Today's delivery count
- Next delivery
- Current delivery
- Quick status update button
- Bottom navigation

Bottom navigation:

Home
Orders
History
Profile

Make the mobile view clickable.

--------------------------------------------------
FINAL AGENT DEMO FLOW
--------------------------------------------------

Make sure this complete flow works:

Delivery Agent Login
→ Agent Dashboard
→ Assigned Orders
→ Open Order
→ Order Details
→ Mark Picked Up
→ Mark In Transit
→ Mark Out for Delivery
→ Mark Delivered
→ Delivery History

Also make this flow work:

Agent Dashboard
→ Assigned Orders
→ Open Order
→ Mark Failed
→ Select Failure Reason
→ Add Notes
→ Submit Failed Delivery
→ Failed Status
→ Reschedule Required

Also support:

COD Order
→ Order Details
→ Confirm COD Collection
→ Confirm Delivery
→ Delivered

All buttons, navigation items, modals, status changes, filters and forms must be clickable and functional using mock/in-memory state.

Do not connect to a backend yet.
Do not remove existing Customer or Admin functionality.