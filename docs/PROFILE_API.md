# Profile API

Apply migration 5 to the intended database with the existing migration runner. Then use a disposable account and sign in. Owner endpoints require Authorization: Bearer with an active access token. Privacy applies to both a public profile and its photo.

| Method and path under /api/v1 | Request and response |
| --- | --- |
| GET /users/me | Owner profile with full name, display name, nullable customDisplayName, email, phone, biography, home city, preferred language, verification, member-since date, photo URL, preferences and profileComplete |
| PATCH /users/me | Partial JSON update to fullName, displayName, phone, biography, homeCity, preferredLanguage. Supply null to clear optional values. |
| GET /users/me/preferences | Current publicProfile, emailNotifications and pushNotifications settings |
| PATCH /users/me/preferences | Partial JSON update of those booleans |
| GET /users/me/emergency-contacts | Owner contact list |
| POST /users/me/emergency-contacts | JSON name, phone and relationship. Returns 201 with a contact ID. |
| PUT /users/me/emergency-contacts/:id | Replace the owner's contact fields using the same JSON |
| DELETE /users/me/emergency-contacts/:id | Remove the owner's contact. Returns 204. |
| PUT /users/me/photo | One multipart file named photo. Returns 204. |
| GET /users/me/photo | Owner JPEG image |
| DELETE /users/me/photo | Remove the photo. Returns 204. |
| GET /users/:id/profile | Public display name, biography, photo URL, member-since date, email verification indicator and user ID |
| GET /users/:id/photo | Public JPEG image while the profile is visible |

Completion requires a full name, phone, home city, and preferred language. Email verification is its own state. Phone numbers use international format, for example +919876543210. A missing public display name falls back to the first part of the full name. Profiles default to public and email/push preferences default to off. Hiding a profile returns 404 from both public endpoints. Photos and profile responses use no-store. Emergency contacts are limited to three per account and are available through the owner routes only. Ratings, reviews and vehicle information belong to later tasks. Notification settings are stored for future feature delivery.

Upload static JPEG, PNG, or WebP files up to 5 MiB and 16 million pixels. A multipart upload over the byte limit returns 413. The API checks the declared format, signature, and decoded content, strips metadata through re-encoding, and scales the image to at most 512 pixels on either side. The storage interface currently uses one bounded PostgreSQL JPEG row per user. Replacing a photo updates that row atomically. A separate provider can implement the same storage interface later.

## Manual API check

Use Postman with a bearer token from login. PATCH the required fields and confirm profileComplete is true. PUT a photo using Body → form-data, field photo of type File. GET the public profile and its JPEG without authentication. PATCH publicProfile to false and confirm both public URLs return 404 while the owner JPEG still loads with authorization. Add a contact and confirm it appears only in the owner's list. Use a second account to verify that editing or deleting the owner's contact ID returns 404. Use synthetic contacts and a disposable image.
