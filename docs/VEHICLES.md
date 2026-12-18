# Vehicle management

Open **Profile → Manage vehicles**. A signed-in owner can add and edit vehicles during onboarding. Explore remains available to guests. The first vehicle becomes the default. If the default is removed, the oldest remaining vehicle becomes the default.

## Owner API

Use a bearer access token and prefix the paths below with `/api/v1`. Foreign and removed vehicle IDs return 404. Vehicle details, registration numbers and photos are private. Successful private reads use `Cache-Control: no-store`.

| Method and path | Result |
| --- | --- |
| `GET /vehicles?limit=20&offset=0` | 200 with `items` and an optional `nextOffset`. The limit is 1–50. |
| `POST /vehicles` | 201 with the created vehicle. |
| `GET /vehicles/:id` | 200 with the vehicle. |
| `PATCH /vehicles/:id` | 200 with the updated vehicle. Send at least one editable field. |
| `PUT /vehicles/:id/default` | 200 with the new default vehicle. |
| `DELETE /vehicles/:id` | 204 on removal. An active or upcoming ride commitment yields 409. |
| `PUT /vehicles/:id/photo` | 204. Send multipart form data with one file named `photo`. |
| `GET /vehicles/:id/photo` | 200 JPEG when the owner has uploaded one. |
| `DELETE /vehicles/:id/photo` | 204. |

### Example create body

```json
{
  "manufacturer": "Tata",
  "model": "Nexon",
  "manufacturingYear": 2022,
  "colour": "Blue",
  "registrationNumber": "TS09 AB 1234",
  "vehicleType": "suv",
  "passengerCapacity": 4,
  "airConditioning": true
}
```

Vehicle types are `hatchback`, `sedan`, `suv`, `mpv`, `van` and `other`. Passenger capacity is 1–8 seats excluding the driver. Registration is stored as uppercase letters or digits, with spaces and hyphens removed. A duplicate active registration within one owner's list returns 409. The response adds `id`, `isDefault`, `verificationStatus` and nullable `photoUpdatedAt`. New vehicles start `unverified`. The status is read-only and identity edits reset it to `unverified`. The review workflow belongs to the later trust phase.

Photo uploads accept JPEG, PNG and WebP up to 5 MiB and 16 megapixels. The backend checks the structure and format before storing a single normalized JPEG up to 512 KiB. The image is resized and metadata is stripped. Photo replacement and removal are independent of editing the vehicle details. [Expo ImagePicker](https://docs.expo.dev/versions/v58.0.0/sdk/imagepicker/)

## Ride integration in P3

Phase 3 must create or update `mobility.vehicle_ride_commitments` in the same transaction that publishes or changes an active or upcoming ride. Store the ride's UUID, owned vehicle ID, driver ID and total offered seats. Keep the commitment while the published ride is upcoming or active, including when all seats are taken. Remove it atomically on a terminal transition. Add the foreign key to the ride table as part of that migration, and retain the ride's own composite vehicle/driver foreign key for history. Recheck the repository's P2-T5 contract through the actual publishing API in P3.

The database serializes a commitment write against an owner-initiated capacity edit or vehicle removal. It rejects a removed vehicle, a driver mismatch, and an offer above the passenger capacity. A commitment also prevents soft deletion and capacity reductions below the offered seats. Vehicle removal preserves the referenced row for history. It clears the photo and hides the vehicle from owner APIs.

## Manual acceptance

1. From `backend/`, run `npm.cmd run migrate -- --command up --env-file ../database/.env --database goalong_test_<name>` against a prepared isolated test database. Start the backend against that same database and confirm the frontend points to it.
2. On iPhone, Android, and web, sign in with a test account. From Profile, add two vehicles. Change the default, edit the capacity, reload, and confirm the state persists.
3. Upload a valid photo, reopen the vehicle, and confirm the preview renders. Replace it and remove it. Try an unsupported or oversized photo, and cancel a selection. Confirm cancellation preserves the existing photo.
4. Sign in as a second test account. Confirm its list is separate and requests for the first account's vehicle and photo return 404.
5. Remove the default vehicle and confirm the remaining vehicle becomes default. Check the flow with a browser keyboard and a screen reader. The automated PostgreSQL fixture exercises commitment-backed removal. Repeat through actual ride publishing in P3.
