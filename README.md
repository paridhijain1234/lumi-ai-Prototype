# Lumi Retail Insights

PROJECT: LUMI AI — SMART RETAIL INTELLIGENCE PLATFORM

1. PROJECT OVERVIEW

Build a fully functional, modern, responsive web application called Lumi AI.

Lumi is an AI-powered wearable device designed for retail store associates. It uses edge processing and audio-derived insights to help store managers and associates improve inventory monitoring, queue awareness, customer assistance, and operational decision-making.

The platform should connect a virtual Lumi wearable device with a retail intelligence dashboard.

This is a hackathon prototype for Smart India Hackathon 2026. The application must be visually polished, interactive, and functional, with real data connectivity, a working backend, and a database.

IMPORTANT:

Do not create a static landing page or a collection of non-functional UI screens.

Implement working navigation, database operations, interactive controls, simulated device events, and a functional dashboard.

Use realistic sample data initially, but structure the application so that it can be connected to real hardware and AI services later.

Clearly distinguish simulated data from real device data.

Do not claim that simulated sensor readings or forecasts are actual measurements.

2. BRAND IDENTITY & VISUAL DESIGN

Brand Name

Lumi AI

Brand Meaning

Lumi represents clarity, intelligent insights, and brighter decision-making for retail stores.

Suggested tagline:

"Smarter Insights. Better Decisions. Brighter Stores."

Logo Design

Create a custom, minimal, modern logo for Lumi AI.

The logo should be inspired by the physical Lumi Pin wearable device, which is a small, rounded rectangular wearable with a clean, compact appearance.

Logo concept:

A stylized letter "L" or abstract light/signal symbol.

Rounded geometric shape inspired by the Lumi wearable.

A small glowing dot or signal element representing AI, connectivity, or intelligence.

Subtle sun-ray or light-inspired detail can be used, but avoid excessive complexity.

The logo must look good in the sidebar, favicon, login page, and dashboard header.

Provide a clean icon and a wordmark that says "Lumi".

Do not use a generic robot logo, brain icon, or random AI symbol.

The logo should be simple enough to reproduce as an SVG.

Use the attached Lumi wearable design image as a visual reference for the product-inspired branding.

3. COLOR PALETTE

Use a bright, professional, modern color scheme based on the following colors:

Primary Colors

Dark Blue: #0F3B6D

Teal: #16A6A0

Light Orange: #FFE0C2

Yellow: #FFD166

Light Blue: #E8F4FF

Supporting Colors

Background: #F7FAFC

White Cards: #FFFFFF

Primary Text: #16324F

Secondary Text: #64748B

Border: #DCE7F2

Success: #16A34A

Warning: #F4B942

Critical Alert: #DC2626

Color Usage

Dark blue: Sidebar, logo text, headings, primary navigation.

Teal: Active navigation, primary buttons, active device states, positive highlights.

Light orange: Supporting cards, inventory highlights, informational sections.

Yellow: Attention indicators, selected highlights, forecast-related accents.

Light blue: Background accents, analytics sections, subtle containers.

White: Main dashboard cards and content panels.

Avoid excessive gradients, neon colors, heavy shadows, or too many colors competing for attention.

The overall appearance should feel like a professional SaaS product used by retail managers.

4. DESIGN STYLE

Create a polished desktop-first dashboard with responsive support for tablets and mobile.

Design characteristics:

Clean SaaS dashboard interface.

Rounded cards with approximately 12–16px border radius.

Soft shadows and subtle borders.

Consistent spacing and typography.

Modern sans-serif font such as Inter, Manrope, or Plus Jakarta Sans.

Clear hierarchy and readable charts.

Smooth hover states and subtle transitions.

Use icons from Lucide React or another consistent icon library.

Avoid overcrowding the dashboard.

The UI should feel similar in quality to a modern analytics platform, but have its own Lumi identity.

5. APPLICATION LAYOUT

Create a shared dashboard layout consisting of:

A. Left Sidebar

The sidebar should include:

Lumi logo and brand name.

Overview

Live Intelligence

Inventory & Demand

Devices & Staff

Insights & Reports

Settings

Sidebar behavior:

Active page highlighted using teal.

Dark blue background.

Icons with labels.

Collapsible on desktop.

Mobile-friendly navigation drawer.

Sidebar should remain consistent across all dashboard pages.

B. Top Navigation Bar

Include:

Current store selector.

Store online/offline indicator.

Notification icon.

User profile menu.

Page title and short description.

C. Main Content Area

Use a responsive grid layout with:

KPI cards.

Charts.

Tables.

Event feeds.

AI recommendation panels.

Device status cards.

6. PAGE 1 — OVERVIEW DASHBOARD

This is the primary landing page after login.

Page heading:

Good morning, Manager 👋

Subtitle:

"Here's what's happening across your store today."

KPI Cards

Create functional KPI cards for:

Active Lumi Devices

Online device count.

Total registered devices.

Example: 12 / 15.

Low Stock Items

Count of products below their configured threshold.

Data should be derived from the inventory database.

Queue Status

Normal / Attention Needed.

Based on available simulated queue events or configured thresholds.

If there is no validated queue data, label it as simulated.

Active Alerts

Count of unresolved alerts.

Update dynamically when alerts are acknowledged or resolved.

Main Sections

A. Live Store Activity

Create a chart showing event activity over time.

Categories:

Inventory Events

Queue Events

Staff Assistance

Other Operational Events

Requirements:

Use a chart library such as Recharts.

Load data from the backend/database.

Support time filters such as Today, 7 Days, and 30 Days.

Display an empty state if no data is available.

B. AI Priority Insights

Show the most important current recommendations.

Each insight should include:

Category

Short description

Priority

Timestamp

Suggested action

Status

Example:

Restock Product A.

Review queue activity.

Check customer assistance request.

These examples must be treated as sample data unless actual events are connected.

C. Store Health

Show:

Device connectivity summary.

Last synchronization time.

Unresolved operational alerts.

Data freshness indicator.

7. PAGE 2 — LIVE INTELLIGENCE

Purpose:

Show live or simulated operational events detected by Lumi devices and processed by the application.

Features

A. Live Event Feed

Display events in a chronological feed.

Each event should contain:

Event ID

Event category

Device ID

Timestamp

Priority

Status

Event description

Suggested action

Categories:

Inventory

Queue

Customer Assistance

Staff

Other

B. Event Filters

Implement working filters:

All

Inventory

Queue

Staff

Other

Additional filters:

New

Acknowledged

Resolved

C. Event Detail Panel

When the user clicks an event, open a side panel or modal showing:

Full event information.

Associated device.

Time of occurrence.

AI-generated recommendation.

Status history.

D. Working Actions

Implement functional buttons:

Acknowledge

Resolve

Reopen

Mark as priority

When a user changes an event status:

Update the database.

Update the UI immediately.

Record the update timestamp.

Display a success or error message.

E. Simulated Event Generator

Add a clearly labeled "Demo Mode" control for generating test events.

Allow users to create:

Low stock event.

Queue attention event.

Customer assistance event.

Device connectivity event.

Generated events should be stored in the database and appear in the Live Intelligence feed and Overview KPI cards.

Do not present generated events as real-world sensor observations.

8. PAGE 3 — INVENTORY & DEMAND FORECASTING

Purpose:

Help store managers monitor stock levels and review demand-related recommendations.

A. Inventory KPI Cards

Include:

Total Products.

Low Stock Items.

Out of Stock Items.

Items Requiring Replenishment.

These values should be calculated from database records rather than hardcoded.

B. Inventory Table

Columns:

Product Name

SKU

Category

Current Stock

Reorder Threshold

Daily Average Demand

Stock Status

Suggested Action

Implement:

Search.

Category filter.

Stock status filter.

Sorting.

Pagination if needed.

Add product.

Edit product.

Delete product, with confirmation.

C. Demand Forecasting

Create a visual chart comparing:

Historical sales or demand.

Forecast demand.

Actual demand, if available.

Use a sample dataset for the initial prototype.

Include a clear label such as:
"Demo Forecast — Sample Data"

Do not present a basic rule-based estimate as a validated AI prediction.

D. Replenishment Recommendations

Create a recommendation table with:

Product.

Current stock.

Demand estimate.

Suggested reorder quantity.

Recommendation status.

Reason for recommendation.

Include actions:

Review.

Acknowledge.

Mark as completed.

Recommendations should be generated from a transparent rule-based demo system or an explicitly connected forecasting service.

9. PAGE 4 — DEVICES & STAFF

Purpose:

Manage Lumi Pin devices, their connectivity, and staff assignments.

A. Device Overview

Display device cards for registered Lumi Pins.

Each device card should include:

Lumi Pin ID.

Assigned associate.

Online / Offline status.

Battery percentage.

Wi-Fi connectivity status.

Last synchronization time.

Firmware version.

Demo / Real device label.

Example:

Lumi Pin #001
Assigned to: Associate A
Status: Online
Battery: 82%
Connection: Connected
Firmware: Demo v0.1

Use simulated device values for the prototype and label them appropriately.

B. Device Details

Clicking a device should open a detailed view with:

Device ID.

Assigned user.

Battery level.

Connectivity.

Last sync.

Firmware.

Recent events.

Simulated sensor status.

C. Demo Device Controls

Provide a demo-only control panel to simulate:

Device online.

Device offline.

Low battery.

Charging.

Recording state.

Processing state.

Wi-Fi disconnected.

When the simulated state changes:

Update the database.

Update the device card.

Show the new status on the Overview page.

D. Staff Management

Include:

Staff list.

Device assignment.

Staff role.

Active/inactive status.

Implement basic role permissions:

Store Manager.

Store Associate.

Do not create invasive employee monitoring features. Use minimum necessary staff data and avoid exposing private audio or unnecessary personal information.

10. PAGE 5 — INSIGHTS & REPORTS

Purpose:

Show historical trends and summarized operational information.

Sections

A. Store Trends

Charts for:

Events over time.

Inventory-related alerts.

Queue-related events.

Device connectivity events.

B. Daily Summary

Show:

Total events.

Acknowledged alerts.

Resolved alerts.

Low stock alerts.

Device uptime summary, if measured or simulated.

C. Export Reports

Implement a working CSV export function for:

Event history.

Inventory.

Device status.

The exported data must come from the application's database.

Optional:

Add a printable report view.

Add a PDF export only if it can be implemented reliably.

11. PAGE 6 — SETTINGS & PRIVACY

Create a settings page with:

Store Settings

Store name.

Store ID.

Operating hours.

Store preferences.

Device Settings

Device registration.

Assignment configuration.

Demo mode controls.

User & Access Control

User profile.

Role-based permissions.

Manager and associate access.

Privacy & Data Controls

Data retention settings.

Event data visibility.

Privacy notices.

Consent-related configuration where applicable.

Clear distinction between derived event metadata and raw audio.

Lumi's intended production architecture should not assume that raw audio leaves the device if the product specification says otherwise. Any browser microphone or cloud AI demonstration must be labeled as a separate testing workflow.

12. VIRTUAL LUMI PIN SIMULATION

Create an interactive virtual Lumi Pin component that visually resembles the physical wearable.

The device should have:

Rounded rectangular body.

Minimal design.

Status LED.

Programmable button.

Microphone indicator.

Battery indicator.

Wi-Fi status.

Compact product-inspired logo.

Interactive States

Implement:

Idle

Recording simulation

Processing

Synced

Offline

Charging

Interactions

When the user clicks the virtual button:

Change device state.

Create a simulated event.

Send the event to the backend.

Update the dashboard.

Display a status notification.

Provide a clear visual indicator that this is a simulation, not a physical device connection.

13. BACKEND & DATABASE

The website must have actual data connectivity.

Recommended Stack

Use:

Frontend: React + TypeScript.

Styling: Tailwind CSS.

Charts: Recharts.

Backend/database: Supabase.

Authentication: Supabase Auth.

Database: PostgreSQL through Supabase.

Server-side operations: Supabase Edge Functions or a suitable backend API.

Use environment variables for API keys and credentials.

If the platform has a built-in backend/database integration, use that instead of creating unnecessary infrastructure.

Required Database Tables

users

id

name

email

role

created_at

stores

id

name

location

created_at

devices

id

device_code

store_id

assigned_user_id

status

battery_level

connectivity_status

firmware_version

is_demo

last_sync_at

created_at

inventory

id

store_id

product_name

sku

category

current_stock

reorder_threshold

average_daily_demand

created_at

updated_at

events

id

store_id

device_id

event_type

priority

description

suggested_action

status

is_simulated

occurred_at

created_at

recommendations

id

store_id

event_id

recommendation_type

description

status

created_at

demand_forecasts

id

store_id

product_id

forecast_date

forecast_quantity

model_type

is_demo

created_at

Use appropriate foreign keys, validation, and access control.

Do not expose database service-role credentials in frontend code.

14. FUNCTIONAL DATA FLOW

Implement the following end-to-end workflow:

Demo Event Workflow

User opens Devices & Staff.

User selects a virtual Lumi Pin.

User clicks "Simulate Event."

User selects "Low Stock."

The frontend sends the event to the backend.

The backend validates and stores the event.

The event appears in Live Intelligence.

Overview Active Alerts updates.

An AI/rule-based recommendation is generated.

The user acknowledges the recommendation.

The database stores the updated status.

The UI reflects the updated event and recommendation.

This entire flow must work without manually editing the database.

Device Status Workflow

User selects a device.

User clicks "Simulate Offline."

Backend updates the device connectivity status.

Overview device count updates.

Device card changes to Offline.

A connectivity event is optionally recorded.

User can simulate reconnecting the device.

15. API & REAL HARDWARE READINESS

Design the application so real hardware can be integrated later.

Create a clean device event interface such as:

POST /api/devices/:deviceId/events

The exact API implementation may use the chosen backend platform's conventions.

The event structure should support:

Device ID.

Event type.

Timestamp.

Payload.

Source: demo or hardware.

Firmware version, when available.

Do not pretend that the web application is connected to a physical Lumi Pin unless a real connection has been implemented and verified.

For the current hackathon prototype:

Use a demo event generator.

Use simulated battery and connectivity values.

Use sample or approved test data.

Keep the integration boundary clear.

16. AI FUNCTIONALITY

Implement a basic working AI/recommendation layer for the prototype.

Initial MVP

Use a transparent demo recommendation engine:

Low stock + threshold comparison → replenishment recommendation.

Simulated queue event → queue review recommendation.

Device offline event → connectivity review recommendation.

If an AI API is added:

Store API keys securely on the server.

Validate responses.

Handle API failures and rate limits.

Clearly label AI-generated output.

Avoid sending sensitive audio or personal data unnecessarily.

The application should not claim that AI predictions are accurate or validated without appropriate testing.

17. USER EXPERIENCE REQUIREMENTS

Make the website feel production-ready.

Implement:

Loading states.

Skeleton loaders.

Empty states.

Error messages.

Toast notifications.

Confirmation dialogs for destructive actions.

Form validation.

Responsive layouts.

Keyboard-accessible interactive elements.

Accessible color contrast.

Consistent button and input styles.

Avoid:

Non-functional buttons.

Dummy links that lead nowhere.

Hardcoded dashboard values where database-derived values are expected.

Excessive animations.

Overcrowded charts.

Generic placeholder content throughout the final demo.

18. DEMO MODE

Create a clearly visible Demo Mode in the application.

Include:

Sample store data.

Sample inventory.

Sample device records.

Sample operational events.

Sample demand data.

Allow the user to reset demo data.

Add a clear indicator:
"Demo Mode — Simulated Device & Sample Data"

The demo should be easy to present to SIH judges without needing physical hardware.

19. FINAL DELIVERABLE

Build a complete, navigable, functional Lumi AI web application.

The final result should include:

Custom Lumi branding and logo.

Consistent color palette.

Responsive dashboard.

Working sidebar navigation.

Overview page.

Live Intelligence page.

Inventory & Demand page.

Devices & Staff page.

Insights & Reports page.

Settings & Privacy page.

Virtual Lumi Pin simulation.

Working database connectivity.

CRUD operations where specified.

Functional demo event generation.

Functional event acknowledgment and resolution.

Loading and error states.

Seed/demo data.

Clear simulated vs real data indicators.

Prioritize a polished and reliable MVP over unnecessary features.

The main objective:
Demonstrate how a Lumi wearable can connect store-level operational insights with a retail intelligence dashboard, helping managers identify issues, review AI-generated recommendations, and take action through a connected platform.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ceb018a5-ed01-4735-97a5-c4cddf219132).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
