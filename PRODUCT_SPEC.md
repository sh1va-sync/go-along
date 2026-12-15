

# goAlong — Full-Stack Carpooling Platform

## 1. Role and responsibilities

Act as a principal software engineer, software architect, senior product designer, product manager, database architect and DevOps engineer with extensive experience building production-grade, location-based, real-time applications.

Your responsibility is to architect, design, develop, test and document a complete carpooling platform called **goAlong**.

Do not build a basic demonstration, static UI prototype or generic CRUD application. Build a functional, maintainable, secure, scalable and production-oriented application with properly integrated frontend, backend and database layers.

Make reasonable engineering decisions independently. Document important architectural decisions and assumptions. Ask for clarification only when a decision is genuinely blocking implementation.

---

## 2. Product overview

**Product name:** goAlong

**Tagline:** Going the same way? Go together.

goAlong is a community-first carpooling platform that connects people travelling in the same direction, allowing them to share rides, reduce travel expenses, reduce traffic congestion and make everyday commuting more convenient.

The application should support:

- Daily office commuters.
- College students.
- Local community members.
- Intercity travellers.
- People travelling along similar routes.
- Drivers with available seats in their vehicles.

Unlike traditional ride-hailing applications, drivers publish journeys they are already planning to take, and passengers discover and request seats on those journeys.

Every registered user can act as both a driver and a passenger. Do not create separate accounts or applications for these roles.

The application must support Android, iOS and web from a shared React Native codebase.

---

## 3. Mandatory technology stack

### Frontend

- React Native with Expo.
- TypeScript with strict mode.
- Expo Router for file-based navigation.
- React Native Web for web compatibility.
- NativeWind for Tailwind-based styling.
- A compatible cross-platform UI component library such as Gluestack UI.
- TanStack Query for server state management, caching and mutations.
- Zustand for lightweight global client state.
- React Hook Form and Zod for form management and validation.
- Socket.IO Client for real-time communication.
- Expo Location for device location services.
- Expo SecureStore for native credential storage.
- Expo Notifications for mobile push notifications.
- Google Maps Platform for mapping and location services.
- Lucide icons or a consistent cross-platform icon library.

Use the latest stable, mutually compatible versions of dependencies. Avoid unnecessary libraries.

### Backend

- NestJS.
- TypeScript with strict mode.
- REST APIs.
- Socket.IO with NestJS WebSocket gateways.
- PostgreSQL.
- PostGIS.
- TypeORM with explicit database migrations and spatial column support.
- Passport.js.
- JWT-based authentication.
- Short-lived access tokens and rotating refresh tokens.
- Session management and revocation.
- Argon2id or bcrypt for password hashing.
- class-validator and class-transformer.
- Swagger/OpenAPI documentation.
- NestJS ConfigModule.
- Structured logging.
- Rate limiting.
- Scheduled tasks using NestJS Schedule.
- Jest and Supertest for testing.

Use a modular monolith architecture initially. Do not introduce microservices, Kafka, Kubernetes or unnecessary infrastructure.

Redis may be introduced when required for distributed Socket.IO communication, caching, presence or background jobs. The initial single-instance application should work without Redis unless a specific feature requires it.

### Database

- PostgreSQL running inside Docker.
- PostGIS extension for geospatial operations.
- UUID-based identifiers.
- Database-level constraints.
- Foreign keys and referential integrity.
- Spatial indexes using GiST.
- Transaction-safe seat booking.
- Version-controlled database migrations.
- Development seed data.

An existing PostgreSQL Docker container may already be running. Inspect the existing environment before provisioning another database.

### Infrastructure

- Docker.
- Docker Compose.
- Environment-based configuration.
- Development and production configurations.
- Health checks.
- Persistent database volumes.
- Automated setup scripts.
- GitHub Actions for linting, type checking, testing and builds.

Never hardcode credentials, API keys, database passwords or secrets.

---

## 4. Project folder structure

Maintain the following root structure:

```text
goAlong-app/
├── frontend/
├── backend/
├── database/
├── docs/
├── scripts/
├── docker-compose.yml
├── .env.example
├── .gitignore
├── README.md
└── AGENTS.md
```

### Frontend structure

```text
frontend/
├── app/
│   ├── (auth)/
│   ├── (tabs)/
│   ├── rides/
│   ├── booking/
│   ├── chat/
│   ├── profile/
│   └── _layout.tsx
├── src/
│   ├── components/
│   │   ├── ui/
│   │   ├── maps/
│   │   ├── rides/
│   │   ├── forms/
│   │   └── layout/
│   ├── features/
│   │   ├── auth/
│   │   ├── rides/
│   │   ├── bookings/
│   │   ├── tracking/
│   │   ├── chat/
│   │   ├── reviews/
│   │   └── profile/
│   ├── hooks/
│   ├── services/
│   │   ├── api/
│   │   ├── maps/
│   │   ├── socket/
│   │   └── storage/
│   ├── stores/
│   ├── providers/
│   ├── constants/
│   ├── types/
│   ├── schemas/
│   ├── utils/
│   └── theme/
├── assets/
├── tests/
├── app.config.ts
├── package.json
└── .env.example
```

### Backend structure

```text
backend/
├── src/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── vehicles/
│   │   ├── rides/
│   │   ├── bookings/
│   │   ├── locations/
│   │   ├── tracking/
│   │   ├── chat/
│   │   ├── reviews/
│   │   ├── notifications/
│   │   ├── safety/
│   │   ├── admin/
│   │   └── health/
│   ├── common/
│   │   ├── decorators/
│   │   ├── guards/
│   │   ├── filters/
│   │   ├── interceptors/
│   │   ├── pipes/
│   │   └── utils/
│   ├── config/
│   ├── database/
│   ├── app.module.ts
│   └── main.ts
├── test/
├── Dockerfile
├── package.json
└── .env.example
```

### Database structure

```text
database/
├── init/
│   └── 001-enable-extensions.sql
├── migrations/
├── seeds/
├── queries/
│   ├── route-matching.sql
│   ├── nearby-rides.sql
│   └── spatial-queries.sql
├── diagrams/
└── README.md
```

Keep database migrations as the authoritative source of schema changes. Configure TypeORM to load migrations from the database directory. Avoid maintaining duplicate schema definitions through unrelated migration systems.

---

## 5. Authentication and onboarding

When users open the application for the first time, display a polished welcome screen with login and signup options.

Implement:

- Email and password registration.
- Login.
- Email verification.
- Forgot password.
- Reset password.
- Secure logout.
- Persistent authentication.
- Refresh token rotation.
- Session expiration.
- Logout from all devices.
- Profile completion onboarding.

User profile information should include:

- Full name.
- Profile photograph.
- Email address.
- Phone number.
- Short biography.
- Home city.
- Preferred language.
- Emergency contact.
- Average rating.
- Number of completed rides.
- Verification status.
- Account creation date.

Allow users to browse rides without registering a vehicle.

Before publishing a ride, require the user to register a vehicle and complete the required driver profile information.

Google Sign-In and phone OTP authentication may be added through properly configured providers. Do not implement fake verification mechanisms.

---

## 6. Passenger workflow

Implement the complete passenger journey:

1. User opens the application.
2. User logs in or creates an account.
3. User reaches the home screen.
4. User browses available rides or searches for a specific journey.
5. User selects a suitable ride.
6. User views the complete ride details.
7. User selects a pickup point and drop-off point.
8. User selects the number of seats required.
9. User submits a seat request.
10. Driver receives the request in real time.
11. Driver accepts or rejects the request.
12. Passenger receives a notification.
13. Accepted requests become confirmed bookings.
14. Passenger gains access to the ride's group chat.
15. Passenger receives a notification when the ride starts.
16. Passenger tracks the vehicle's live location.
17. Passenger completes the journey.
18. Passenger can rate and review the driver.

Provide appropriate loading, error, empty, pending, confirmed, rejected and cancelled states throughout this workflow.

---

## 7. Driver workflow

Every user should be able to switch to publishing a ride without changing accounts.

Implement the following journey:

1. User selects Publish Ride.
2. User registers or selects a vehicle.
3. User enters the starting location.
4. User enters the destination.
5. User optionally adds intermediate stops.
6. Google Maps generates available routes.
7. User selects a preferred route.
8. User chooses the departure date and time.
9. User specifies available seats.
10. User specifies the contribution per passenger.
11. User configures ride preferences.
12. User reviews and publishes the ride.
13. Passengers discover the published ride.
14. Driver receives incoming seat requests.
15. Driver accepts or rejects individual requests.
16. Driver communicates with confirmed passengers.
17. Driver starts the ride.
18. Live location sharing begins.
19. Driver marks passengers as picked up or dropped off.
20. Driver completes the ride.
21. Driver reviews passengers.

Allow drivers to edit or cancel upcoming rides, subject to booking-related restrictions and notifications.

Support recurring rides for daily office and college commuters. Generate individual ride instances from recurring schedules rather than treating all recurring journeys as one booking.

---

## 8. Home screen and ride discovery

Design a modern, mobile-first home screen inspired by the usability of leading mobility applications without directly copying their visual identity.

The home screen should contain:

- Personalized greeting.
- User avatar.
- Notification icon.
- Current location indicator.
- Prominent ride search component.
- Starting location input.
- Destination input.
- Swap locations button.
- Travel date selector.
- Passenger count selector.
- Search rides button.
- Nearby available rides.
- Upcoming confirmed ride card.
- Active ride card when applicable.
- Frequently travelled routes.
- Publish Ride call to action.

Each ride card should display:

- Driver profile picture.
- Driver name and rating.
- Origin and destination.
- Departure time.
- Estimated arrival time.
- Available seats.
- Contribution per passenger.
- Vehicle information.
- Ride preferences.
- Estimated pickup distance when available.

Provide pagination or infinite scrolling.

Exclude completed, cancelled, expired and unavailable rides from public discovery.

### Search filters

Allow filtering by:

- Departure date.
- Departure time range.
- Available seats.
- Maximum contribution.
- Pickup distance.
- Driver rating.
- Vehicle type.
- Air conditioning.
- Smoking preference.
- Luggage allowance.
- Instant booking, if enabled for a ride.

Support sorting by departure time, contribution, pickup proximity and route match quality.

---

## 9. Google Maps integration

Google Maps is a core part of the application, not an optional decorative feature.

Integrate the following Google Maps Platform services where appropriate:

- Maps SDK for Android.
- Maps SDK for iOS.
- Maps JavaScript API for web.
- Places API (New).
- Autocomplete.
- Place Details.
- Routes API.
- Geocoding and reverse geocoding.

### Cross-platform map architecture

Create a shared map abstraction with platform-specific implementations.

```text
MapView.native.tsx
MapView.web.tsx
```

Use a compatible native map library such as react-native-maps with Google Maps configured for Android and iOS.

Use Google Maps JavaScript API for web.

Expose a consistent interface for:

- Markers.
- Polylines.
- Camera movement.
- Route bounds.
- Current location.
- Vehicle location.
- Pickup and drop-off markers.
- Map interactions.

Do not assume native map components automatically work on web.

Use Expo development builds where native Google Maps configuration or background location capabilities require them.

### Location autocomplete

When users type into location search fields:

- Debounce requests by approximately 300–500 milliseconds.
- Display Google Places autocomplete suggestions.
- Bias results towards the user's current region.
- Support addresses, landmarks, businesses and cities.
- Display primary and secondary address information.
- Use autocomplete session tokens appropriately.
- Fetch Place Details after a suggestion is selected.
- Store Google Place ID, display address, latitude and longitude where permitted.
- Allow selecting locations directly from the map.
- Support using the device's current location.
- Handle denied location permissions gracefully.

Do not call Google APIs on every keystroke without debouncing.

### Route generation

When publishing a ride:

- Fetch route alternatives.
- Display available routes on the map.
- Show estimated distance and duration.
- Support intermediate waypoints.
- Allow the driver to select a route.
- Decode the selected route polyline.
- Store route geometry and permitted route metadata in PostgreSQL/PostGIS.
- Respect Google Maps Platform data storage, caching and attribution requirements.

If long-term storage of required route data is restricted by provider terms, document the restriction and implement a compliant route-data strategy.

### API security and cost management

- Use separate API keys for web, Android, iOS and backend services.
- Restrict keys by platform, application identity and allowed APIs.
- Keep server-side credentials out of frontend bundles.
- Avoid unnecessary API requests.
- Apply quotas and rate limits.
- Document Google Cloud setup and required billing configuration.

---

## 10. Intelligent route matching using PostGIS

This is one of the most important backend features.

Do not implement ride search using only exact city names or exact origin and destination matches.

A passenger should be able to discover a ride when their pickup and drop-off locations fall along the driver's existing route.

Example:

```text
Driver route:

Gajwel → Shamirpet → Kompally → Secunderabad → Hyderabad

Passenger journey:

Shamirpet → Secunderabad

Result:

The ride should be discoverable and bookable.
```

Implement spatial route matching using PostGIS.

Store:

- Ride origin as a geographic point.
- Ride destination as a geographic point.
- Intermediate stops as ordered geographic points.
- Complete route as a LineString with SRID 4326.
- Relevant distance and route progress information.

Use appropriate PostGIS functions, including:

- ST_DWithin.
- ST_Distance.
- ST_ClosestPoint.
- ST_LineLocatePoint.
- ST_LineInterpolatePoint.
- ST_Length.
- ST_Intersects.

The matching algorithm should:

1. Find rides near the requested pickup point.
2. Verify that the requested drop-off point is near the same route.
3. Calculate pickup and drop-off positions along the route.
4. Ensure the pickup occurs before the drop-off in the direction of travel.
5. Reject rides travelling in the opposite direction.
6. Validate departure time and seat availability.
7. Estimate pickup and drop-off detour distances.
8. Rank suitable rides based on match quality.

Use geography-based distance calculations where distances must be measured in metres. Do not confuse latitude/longitude degrees with metres.

Use configurable route proximity thresholds, initially around 1–3 kilometres.

Implement spatial indexes and ensure queries can use them efficiently.

For routes containing loops or overlapping segments, handle ambiguous route positions using ordered route segments or waypoint information.

PostGIS proximity should be treated as candidate discovery, not proof that a pickup location is safely accessible by road. Where necessary, validate actual road detours using routing services.

Document and test the route matching algorithm thoroughly.

---

## 11. Ride details screen

The ride details screen should provide complete journey information in a clear and trustworthy layout.

Include:

### Map section

- Complete planned route.
- Starting location marker.
- Intermediate stop markers.
- Destination marker.
- Passenger pickup marker.
- Passenger drop-off marker.
- Live vehicle marker when the ride is active and the viewer is authorized.

### Journey information

- Departure date and time.
- Estimated arrival time.
- Total distance.
- Estimated duration.
- Available seats.
- Contribution per passenger.
- Pickup and drop-off details.

### Route timeline

Display the journey as a vertical timeline containing the origin, ordered stops and destination with estimated arrival times.

### Driver information

- Profile photograph.
- Full name.
- Rating.
- Number of completed rides.
- Member since.
- Verification status.
- Recent reviews.

### Vehicle information

- Manufacturer.
- Model.
- Colour.
- Vehicle type.
- Seating capacity.
- Appropriate vehicle registration information.

### Ride preferences

- Air conditioning.
- Smoking.
- Music.
- Luggage.
- Pets.
- Other relevant preferences.

### Primary actions

Depending on the user's role and ride status, display:

- Request seat.
- Cancel request.
- View booking.
- Open group chat.
- Track ride.
- Manage passengers.
- Start ride.
- Complete ride.
- Rate ride.

Use a sticky bottom action area on mobile where appropriate.

---

## 12. Seat booking and request management

Implement a reliable booking state machine.

Booking states:

```text
PENDING
CONFIRMED
REJECTED
CANCELLED
EXPIRED
PICKED_UP
DROPPED_OFF
COMPLETED
NO_SHOW
```

Ride states:

```text
DRAFT
PUBLISHED
IN_PROGRESS
COMPLETED
CANCELLED
EXPIRED
```

Keep ride availability separate from lifecycle status. A published ride with zero available seats is full, not necessarily in a separate lifecycle state.

Implement:

- Single-seat and multiple-seat requests.
- Driver approval and rejection.
- Optional passenger request message.
- Request expiration.
- Passenger cancellation.
- Driver cancellation.
- Booking history.
- Booking status notifications.
- Duplicate booking prevention.
- Idempotent booking operations.

### Concurrency and data integrity

Seat availability must never become negative.

When accepting a booking:

- Start a database transaction.
- Lock the relevant ride or inventory record.
- Validate the current ride status.
- Validate the booking status.
- Validate available seat capacity.
- Confirm the booking.
- Update seat inventory.
- Commit the transaction.
- Emit notifications only after a successful commit.

Prevent two concurrent requests from booking the same final seat.

For the initial version, reserve confirmed seats for the entire journey. Architect the booking model to support segment-based seat reuse in a future version.

Pending requests should not permanently reserve seats.

All booking state transitions must be validated on the server.

---

## 13. Real-time vehicle tracking

Implement live tracking using Expo Location, Socket.IO and Google Maps.

### Driver application

When the driver starts a ride:

- Request appropriate location permissions.
- Begin collecting location updates.
- Send latitude, longitude, heading, speed, accuracy and timestamp to the backend.
- Use adaptive location update intervals.
- Initially target updates approximately every 5–10 seconds while moving.
- Reduce unnecessary updates when stationary.
- Support background tracking on supported native platforms.
- Handle network interruptions and reconnections.
- Stop location sharing when the ride ends or is cancelled.

### Backend

The backend should:

- Authenticate the socket connection.
- Verify that the sender is the authorized driver.
- Verify that the ride is in progress.
- Validate coordinates and timestamps.
- Rate-limit incoming location events.
- Reject clearly invalid or stale updates.
- Store the latest vehicle location.
- Persist sampled location history according to retention policies.
- Broadcast updates only to authorized ride participants.

### Passenger application

Display:

- Live vehicle position.
- Vehicle movement along the map.
- Driver heading.
- Last updated time.
- Estimated arrival at pickup.
- Remaining journey information.
- Connection and stale-location indicators.

Smoothly animate marker movement between valid updates without presenting interpolated movement as a newly received GPS reading.

Do not recalculate Google Routes ETA on every GPS update.

Web browsers may restrict background location tracking. Document these limitations and provide a foreground tracking fallback.

Never expose a driver's live location to unrelated users browsing public rides.

---

## 14. Real-time group chat

Automatically create a group conversation for each published ride.

Only the driver and confirmed passengers should have access to the conversation.

Implement:

- Real-time text messaging.
- Persistent message history.
- Sender profile information.
- Message timestamps.
- Unread message counts.
- Typing indicators.
- Read receipts.
- System-generated messages.
- Pagination for older messages.
- Push notifications for new messages.
- Optimistic message sending.
- Message retry and deduplication.
- Reconnection handling.

System messages should cover:

- Passenger joined the ride.
- Passenger cancelled a booking.
- Driver updated ride information.
- Ride started.
- Ride completed.
- Ride cancelled.

Users whose bookings are cancelled or rejected must not retain unauthorized access to active ride communications.

Use Socket.IO rooms with server-side membership verification.

Never trust a client-supplied room ID as proof of authorization.

Persist messages before broadcasting them. Use client-generated message identifiers to prevent duplicates during retries.

---

## 15. My Rides

Create a dedicated My Rides section with separate categories:

### Upcoming

- Confirmed passenger bookings.
- Published driver rides.
- Pending seat requests.
- Scheduled journeys.

### Live

- Currently active passenger rides.
- Currently active driver rides.
- Live tracking.
- Group chat.
- Pickup and drop-off management.

### Past

- Completed rides.
- Ride summaries.
- Contributions.
- Passenger or driver information.
- Review actions.

### Cancelled

- Cancelled bookings.
- Cancelled rides.
- Rejected requests.
- Relevant cancellation information.

Allow users to filter between rides they are driving and rides they are joining.

---

## 16. User profiles and reputation

Implement a comprehensive profile and reputation system.

Public profiles should contain:

- Profile photo.
- First name or appropriate display name.
- Biography.
- Average rating.
- Completed rides.
- Member since.
- Verification badges.
- Public reviews.

Private profile settings should contain:

- Personal information.
- Phone and email settings.
- Saved locations.
- Vehicles.
- Emergency contacts.
- Notification preferences.
- Privacy settings.
- Active sessions.
- Account deletion.

### Reviews

Support two-way reviews:

- Passenger reviews driver.
- Driver reviews passenger.

Allow:

- Ratings from 1 to 5.
- Written feedback.
- Predefined feedback tags.

Example tags:

- Punctual.
- Friendly.
- Safe driving.
- Clean vehicle.
- Good communication.
- Respectful passenger.

Only users who participated in a completed journey can submit reviews.

Prevent duplicate reviews and self-reviews.

Calculate reputation statistics on the server.

---

## 17. Vehicle management

Allow users to register and manage multiple vehicles.

Vehicle information:

- Manufacturer.
- Model.
- Manufacturing year.
- Colour.
- Registration number.
- Vehicle type.
- Passenger seating capacity.
- Air conditioning availability.
- Vehicle photograph.
- Verification status.

Allow users to select a default vehicle.

Validate that published seat availability does not exceed the vehicle's passenger capacity.

Prevent deletion of vehicles associated with active or upcoming rides.

Do not publicly expose sensitive vehicle documents.

---

## 18. Notifications

Implement an in-app notification centre.

Notification types:

- New seat request.
- Booking confirmed.
- Booking rejected.
- Booking cancelled.
- Ride updated.
- Ride starting soon.
- Ride started.
- Ride completed.
- New group message.
- Review reminder.
- Account and security alerts.

Support:

- Real-time in-app notifications.
- Read and unread states.
- Mark all as read.
- Deep linking to relevant screens.
- Native push notifications through Expo Notifications.
- User-configurable preferences.

Use scheduled jobs for ride reminders and request expiration.

Ensure scheduled operations are idempotent.

Web push notifications may be implemented separately. Do not assume Expo mobile push notifications automatically support browsers.

---

## 19. Additional product features

Implement the following features after the core booking workflow is functional:

### Saved locations

Allow users to save Home, Work, College and custom locations.

### Favourite routes

Allow frequently travelled routes to be saved and searched quickly.

### Recurring rides

Allow drivers to schedule recurring weekday or weekly journeys.

### Ride sharing

Allow users to share a public ride link without exposing private passenger information.

### Community groups

Allow users to optionally associate with a college, workplace, residential community or local community.

Support community-specific ride discovery and visibility settings.

### Ride contribution

Allow drivers to specify a reasonable per-passenger contribution.

Display:

- Contribution per seat.
- Number of seats requested.
- Total expected contribution.

Use integer minor currency units for monetary values.

Initially support payment settlement outside the application. Do not build a fake wallet or payment gateway.

Architect payment integration as a future extension, subject to applicable carpooling regulations and business requirements.

---

## 20. Safety and trust

Implement practical safety features:

- Email verification.
- Optional phone verification.
- Driver and vehicle verification workflow.
- Report user.
- Report ride.
- Block user.
- Emergency contact management.
- Share active trip with a trusted contact through a revocable, expiring link.
- Emergency assistance shortcut.
- Booking cancellation reasons.
- Suspicious activity monitoring.
- Privacy controls.

The emergency assistance feature must clearly communicate its actual capabilities. Do not claim emergency services have been contacted unless a real supported integration confirms it.

Do not expose:

- Password hashes.
- Authentication tokens.
- Private contact details.
- Identity documents.
- Exact home addresses unnecessarily.
- Unauthorized live locations.

Implement an admin moderation workflow for reported users, rides and reviews.

---

## 21. Frontend design guidelines

Act as a senior product designer while building the frontend.

### Design direction

Create a premium, modern, approachable mobility application.

The visual identity should communicate:

- Trust.
- Community.
- Movement.
- Simplicity.
- Safety.
- Affordability.

Use a light-first design system with optional dark mode.

Suggested colour palette:

- Primary: `#166534`
- Accent: `#22C55E`
- Background: `#F8FAFC`
- Surface: `#FFFFFF`
- Primary text: `#0F172A`
- Secondary text: `#64748B`
- Border: `#E2E8F0`
- Error: `#DC2626`
- Warning: `#D97706`

Use accessible colour contrast and adjust the palette where necessary.

### Visual guidelines

- Clean typography.
- Consistent spacing.
- Clear visual hierarchy.
- Generous touch targets.
- Subtle borders and shadows.
- Thoughtful use of whitespace.
- Consistent iconography.
- Smooth and purposeful animations.
- Professional map-first layouts.
- Bottom sheets where appropriate.
- Skeleton loading states.
- Helpful empty states.
- Clear validation messages.
- Accessible forms.

Avoid:

- Excessive gradients.
- Excessive glassmorphism.
- Unnecessary animations.
- Generic AI-generated dashboard aesthetics.
- Inconsistent component styles.
- Oversized headings.
- Excessive nested cards.
- Decorative elements that reduce usability.

### Mobile navigation

Use five primary navigation destinations:

1. Explore.
2. My Rides.
3. Publish.
4. Messages.
5. Profile.

Make Publish a prominent primary action.

### Web navigation

Create an adaptive desktop layout using a navigation header or sidebar.

Do not simply stretch mobile screens across the desktop.

Use responsive layouts such as:

- Search results on the left.
- Interactive map on the right.
- Appropriate content width constraints.
- Desktop-friendly navigation.
- Responsive ride detail layouts.

### Component architecture

Create reusable components such as:

- Button.
- Input.
- LocationInput.
- Avatar.
- RideCard.
- RideStatusBadge.
- RouteTimeline.
- MapView.
- DriverCard.
- VehicleCard.
- BookingRequestCard.
- ChatBubble.
- RatingStars.
- EmptyState.
- ErrorState.
- LoadingSkeleton.
- BottomSheet.
- ConfirmationDialog.

Use design tokens for colours, spacing, typography, radius and elevation.

Ensure accessibility through semantic labels, keyboard navigation on web, screen-reader support and adequate touch targets.

---

## 22. Backend engineering guidelines

Follow NestJS conventions and separation of concerns.

Organize each feature into appropriate:

- Modules.
- Controllers.
- Services.
- DTOs.
- Entities.
- Repositories or data access services.
- Guards.
- Tests.

Controllers should remain thin. Business logic belongs in services.

### API conventions

- Prefix REST endpoints with `/api/v1`.
- Use consistent HTTP status codes.
- Validate all incoming payloads.
- Use structured error responses.
- Implement pagination.
- Generate Swagger documentation.
- Avoid exposing database entities directly.
- Use explicit response DTOs.
- Use UTC for stored timestamps.
- Convert timestamps to the user's timezone at presentation time.

### Suggested API endpoints

```text
POST   /auth/register
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout
POST   /auth/forgot-password
POST   /auth/reset-password
POST   /auth/verify-email

GET    /users/me
PATCH  /users/me
GET    /users/:id/profile
GET    /users/:id/reviews

POST   /vehicles
GET    /vehicles
PATCH  /vehicles/:id
DELETE /vehicles/:id

GET    /rides
GET    /rides/search
GET    /rides/nearby
POST   /rides
GET    /rides/:id
PATCH  /rides/:id
POST   /rides/:id/publish
POST   /rides/:id/start
POST   /rides/:id/complete
POST   /rides/:id/cancel

POST   /rides/:id/bookings
GET    /rides/:id/bookings
GET    /bookings/me
GET    /bookings/:id
POST   /bookings/:id/accept
POST   /bookings/:id/reject
POST   /bookings/:id/cancel
POST   /bookings/:id/pickup
POST   /bookings/:id/dropoff

GET    /rides/:id/location
GET    /rides/:id/messages
GET    /conversations

POST   /reviews
GET    /notifications
PATCH  /notifications/:id/read
POST   /notifications/read-all

POST   /reports
GET    /health
GET    /health/ready
```

These endpoints are a starting point. Refine them when required by the architecture.

### Authentication and authorization

- Use short-lived JWT access tokens.
- Use rotating refresh tokens.
- Store refresh token hashes in the database.
- Support session revocation.
- Detect refresh token reuse.
- Apply ownership and resource-level authorization.
- Authenticate WebSocket connections.
- Validate socket event payloads.
- Apply authorization to every sensitive socket operation.

On native platforms, store sensitive credentials using SecureStore.

On web, prefer secure HttpOnly refresh-token cookies with appropriate SameSite, CORS and CSRF protections. Avoid storing long-lived authentication tokens in localStorage.

### Security

- Helmet.
- Restricted CORS.
- Rate limiting.
- Parameterized SQL.
- Request validation.
- Password hashing.
- Secure error handling.
- Protection against mass assignment.
- File upload validation.
- Log redaction.
- Brute-force protection.
- Resource-level access control.

Do not rely on frontend validation for security.

---

## 23. Socket.IO architecture

Create a centralized real-time communication layer with feature-specific gateways or handlers.

Suggested rooms:

```text
user:{userId}
ride:{rideId}
chat:{conversationId}
```

Suggested events:

```text
booking:requested
booking:accepted
booking:rejected
booking:cancelled

ride:updated
ride:started
ride:completed
ride:cancelled

location:update
location:updated

chat:send
chat:message
chat:typing
chat:read

notification:new
```

Implement:

- Authentication during connection.
- Authorized room subscriptions.
- Reconnection with backoff.
- Event acknowledgements.
- Event payload validation.
- Idempotency.
- Connection cleanup.
- Re-subscription after reconnect.
- Token expiration handling.

The database must remain the source of truth.

Socket.IO events are real-time delivery mechanisms, not a replacement for persistent state.

After reconnection, refetch authoritative state to recover missed events.

Document all socket events and payloads.

---

## 24. Database design guidelines

Design a normalized relational database using PostgreSQL and PostGIS.

Organize logical schemas where useful:

```text
auth
core
mobility
communication
safety
```

Suggested tables:

```text
auth.users
auth.sessions
auth.verification_tokens

core.user_profiles
core.vehicles
core.saved_locations
core.emergency_contacts
core.user_preferences
core.communities
core.community_members

mobility.rides
mobility.ride_stops
mobility.ride_routes
mobility.recurring_schedules
mobility.bookings
mobility.booking_status_history
mobility.ride_live_locations
mobility.ride_location_history

communication.conversations
communication.conversation_members
communication.messages
communication.message_reads
communication.notifications
communication.push_tokens

safety.reviews
safety.reports
safety.blocked_users
safety.trip_share_tokens
safety.audit_logs
```

Refine this model based on actual implementation requirements.

### Database requirements

- UUID primary keys.
- Appropriate foreign keys.
- Unique constraints.
- NOT NULL constraints.
- CHECK constraints.
- Explicit deletion behaviour.
- Created and updated timestamps.
- Spatial indexes.
- Composite indexes for common queries.
- Transactional integrity.
- Controlled schema migrations.
- Appropriate data retention policies.

Use soft deletion selectively where historical or audit records must be preserved.

Do not store relational data in JSONB when normal relational tables are more appropriate.

Use JSONB for genuinely flexible metadata.

Disable TypeORM automatic schema synchronization in persistent environments.

### Geospatial requirements

Use appropriate spatial types:

```sql
geography(Point, 4326)
geometry(LineString, 4326)
```

Create GiST indexes on frequently queried spatial columns.

Ensure coordinate order is longitude followed by latitude when constructing PostGIS points.

Use appropriate geography conversions or projected coordinate systems for distance calculations.

Create an ER diagram and document important relationships, constraints and indexes.

Use Mermaid or another version-controlled diagram format.

---

## 25. Docker and database setup

PostgreSQL may already be running inside an existing Docker container.

Before making changes:

1. Inspect existing Docker containers.
2. Identify the PostgreSQL container.
3. Inspect its exposed ports and networks.
4. Verify the PostgreSQL version.
5. Check whether PostGIS is available.
6. Identify existing databases.
7. Determine whether the goAlong database already exists.
8. Verify credentials through environment configuration.

Never delete, recreate or overwrite an existing database container or persistent volume without explicit permission.

If PostGIS is not installed, document a safe migration or extension installation strategy.

If a new environment is required, provide a Docker Compose configuration using a compatible PostGIS-enabled PostgreSQL image.

Support:

- Persistent PostgreSQL volumes.
- Backend container.
- Optional Redis container.
- Optional database administration tool.
- Health checks.
- Environment variables.
- Development networking.
- Production configuration.

Use the appropriate database hostname depending on whether NestJS runs on the host machine or inside Docker.

Provide commands for:

- Starting services.
- Stopping services.
- Viewing logs.
- Running migrations.
- Seeding development data.
- Backing up the database.
- Restoring backups.
- Running tests.

Never automatically execute destructive reset commands.

---

## 26. Performance and scalability

Design for a growing community without premature overengineering.

Implement:

- Efficient spatial queries.
- Database indexes.
- Connection pooling.
- Pagination.
- Lazy loading.
- Image optimization.
- Debounced location search.
- Cached frontend server state.
- Optimized React rendering.
- Rate-limited socket events.
- Efficient live location storage.
- Scheduled cleanup of expired data.
- Structured logs.
- Health monitoring.

Avoid:

- N+1 database queries.
- Unbounded query results.
- Unbounded socket message history.
- Broadcasting every event to every user.
- Excessive Google Maps API calls.
- Unnecessary GPS updates.
- Repeated database queries during map animations.

Document how the system could later scale to multiple backend instances using Redis-backed Socket.IO adapters and appropriate background job infrastructure.

---

## 27. Testing requirements

Do not consider a feature complete merely because the UI renders.

### Backend testing

Implement unit and integration tests for:

- Registration and login.
- Refresh token rotation.
- Authorization.
- Ride publishing.
- Route matching.
- Reverse-direction ride rejection.
- Booking creation.
- Booking acceptance and rejection.
- Concurrent final-seat booking.
- Cancellation and seat restoration.
- Invalid state transitions.
- Socket authorization.
- Unauthorized location access.
- Chat membership.
- Review eligibility.

Use a real isolated PostgreSQL/PostGIS test database for spatial and transaction-related integration tests.

### Frontend testing

Test:

- Authentication flows.
- Form validation.
- Ride search.
- Ride details.
- Seat requests.
- Booking status updates.
- Location autocomplete.
- Chat behaviour.
- Permission handling.
- Loading and error states.

### End-to-end testing

Use suitable tooling such as Playwright for web and Maestro for native application flows.

Validate the complete journey using two test users:

1. Driver publishes a ride.
2. Passenger searches for a matching route.
3. Passenger requests a seat.
4. Driver receives and accepts the request.
5. Passenger receives confirmation.
6. Both users exchange group messages.
7. Driver starts the ride.
8. Passenger receives authorized location updates.
9. Driver completes the ride.
10. Both users submit reviews.

Use clearly labelled simulated location data in automated tests.

Do not silently substitute mock behaviour for production functionality.

---

## 28. Development seed data

Create realistic development seed data using locations in Hyderabad and surrounding Telangana communities.

Example locations:

- Gajwel.
- Shamirpet.
- Kompally.
- Medchal.
- Secunderabad.
- Hitech City.
- Gachibowli.
- Kukatpally.
- Financial District.
- Uppal.

Create:

- At least 15 fictional users.
- At least 8 vehicles.
- At least 20 rides across different lifecycle states.
- Confirmed and pending bookings.
- Sample reviews.
- Sample conversations.
- Sample notifications.
- Recurring ride schedules.
- Test route geometries.

Clearly identify all seed users and data as fictional.

Provide development-only credentials in the documentation.

Never run development seed scripts against production databases.

---

## 29. Documentation requirements

Create comprehensive documentation in the `docs/` directory.

Include:

```text
docs/
├── PRODUCT_REQUIREMENTS.md
├── ARCHITECTURE.md
├── DATABASE_DESIGN.md
├── API_REFERENCE.md
├── SOCKET_EVENTS.md
├── GOOGLE_MAPS_SETUP.md
├── ROUTE_MATCHING.md
├── AUTHENTICATION.md
├── SECURITY.md
├── DESIGN_SYSTEM.md
├── LOCAL_DEVELOPMENT.md
├── DEPLOYMENT.md
├── TESTING.md
├── DECISIONS.md
└── IMPLEMENTATION_STATUS.md
```

The root README must explain how to run the entire project from scratch.

Create an `AGENTS.md` containing persistent engineering conventions, architectural constraints, testing requirements and instructions for future coding agents.

Maintain an implementation status document showing completed features, remaining work, blockers and known limitations.

---

## 30. Implementation roadmap

Execute the project in incremental, verifiable phases.

### Phase 0 — Repository and environment inspection

- Inspect existing files.
- Inspect Docker containers.
- Identify existing database configuration.
- Identify existing application code.
- Preserve working implementations.
- Document assumptions and architectural decisions.
- Create the implementation plan.

### Phase 1 — Foundation

- Initialize frontend and backend.
- Configure TypeScript.
- Configure Expo Router.
- Configure NativeWind.
- Configure PostgreSQL and PostGIS.
- Implement migrations.
- Configure environment validation.
- Establish the design system.
- Configure linting and testing.

### Phase 2 — Authentication and profiles

- Registration.
- Login.
- Session management.
- User onboarding.
- Profile management.
- Vehicle management.

### Phase 3 — Ride publishing and discovery

- Google Maps integration.
- Location autocomplete.
- Route generation.
- Ride creation.
- Ride listing.
- Ride details.
- PostGIS route matching.
- Search and filtering.

### Phase 4 — Booking engine

- Seat requests.
- Driver request management.
- Booking confirmation.
- Cancellation.
- Transactional seat inventory.
- Upcoming rides.

### Phase 5 — Real-time communication

- Socket.IO authentication.
- Real-time booking updates.
- Group chat.
- Notification centre.
- Reconnection and synchronization.

### Phase 6 — Live ride tracking

- Start and complete ride.
- Driver location collection.
- Authorized location broadcasting.
- Live map updates.
- Pickup and drop-off management.

### Phase 7 — Community and trust

- Reviews.
- Reputation.
- Saved locations.
- Recurring rides.
- Safety features.
- Reporting.
- Community groups.

### Phase 8 — Production readiness

- Security review.
- Performance optimization.
- Integration testing.
- End-to-end testing.
- Responsive design verification.
- Accessibility review.
- Docker deployment configuration.
- Documentation completion.

Complete and validate the core workflow before expanding into secondary features.

---

## 31. Coding agent execution instructions

You are expected to implement the application, not merely describe how it could be built.

Follow these rules throughout development:

1. Inspect the existing repository before generating files.
2. Preserve existing working code and database data.
3. Create a clear implementation plan.
4. Begin implementation immediately after planning.
5. Work incrementally through the defined phases.
6. Install compatible dependencies when permitted.
7. Implement real frontend-to-backend integration.
8. Run database migrations against the intended development database.
9. Run linting, type checking and relevant tests after each phase.
10. Fix discovered errors before proceeding.
11. Keep implementation status documentation updated.
12. Avoid unfinished placeholder functions in core features.
13. Do not hardcode API responses to make screens appear functional.
14. Do not invent successful test results.
15. Do not suppress TypeScript errors simply to make builds pass.
16. Do not use `any` unnecessarily.
17. Do not expose secrets or commit environment files.
18. Do not perform destructive database operations without approval.
19. Do not deploy to paid infrastructure without approval.
20. Do not provision billable external services without approval.
21. Document external credentials that must be provided manually.
22. Continue with independent, non-blocked work when external credentials are missing.
23. Do not rewrite the entire application when a targeted fix is sufficient.
24. Prefer simple, maintainable solutions over unnecessary abstraction.
25. Record important architectural decisions and their trade-offs.

If Google Maps credentials are unavailable, implement the integration interfaces, configuration validation and clearly labelled development test adapters. Do not claim live Google Maps functionality is verified until real credentials have been supplied and tested.

If native device testing is unavailable, explicitly report which Android and iOS functionality remains unverified.

---

## 32. Definition of done

The application is considered functionally complete when:

- Users can register and authenticate securely.
- Users can manage profiles and vehicles.
- Drivers can publish real journeys.
- Passengers can discover rides using location search.
- Google Places autocomplete works with configured credentials.
- PostGIS correctly matches overlapping journeys.
- Opposite-direction rides are excluded.
- Passengers can request seats.
- Drivers can accept or reject requests.
- Concurrent bookings cannot oversell seats.
- Confirmed users can communicate through group chat.
- Drivers can start and complete rides.
- Authorized passengers can receive live vehicle locations.
- Users can view upcoming, active and past rides.
- Users can rate completed journeys.
- Notifications are functional.
- Unauthorized users cannot access private ride resources.
- Web, Android and iOS have appropriate platform implementations.
- Database migrations and seed scripts are reproducible.
- Docker-based development is documented.
- Core automated tests pass.
- Known limitations and unverified features are explicitly documented.

---

## 33. Final delivery requirements

At the end of implementation, provide:

- Complete frontend source code.
- Complete backend source code.
- Database migrations.
- Database seed scripts.
- Docker configuration.
- Environment variable templates.
- Architecture diagrams.
- Database ER diagram.
- API documentation.
- Socket.IO event documentation.
- Google Maps setup instructions.
- Test results.
- Local development instructions.
- Deployment instructions.
- List of implemented features.
- List of remaining limitations and blockers.

Build goAlong as if it is a real startup product that will eventually be used by thousands of people.

Prioritize functionality, security, user experience, maintainability and data integrity.

Start by inspecting the repository and existing Docker environment, create the implementation plan, and proceed with Phase 1.
