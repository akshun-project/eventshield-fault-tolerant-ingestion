# EventShield — Fault-Tolerant Event Ingestion

EventShield is a small event-ingestion system designed to handle unreliable client payloads while keeping processed data consistent.

The project demonstrates:

* Schema normalization for different client payload formats
* Validation of malformed and incomplete events
* Duplicate detection using deterministic fingerprints
* Safe handling of database failures
* Separate raw and processed event records
* Aggregation of successfully processed events
* Client and time-range filtering
* A simple monitoring dashboard for testing the complete flow

---

## How It Works

An incoming event follows this flow:

```text
Client Request
      ↓
Raw Event Capture
      ↓
Normalization + Validation
      ↓
Fingerprint Generation
      ↓
Duplicate Check
      ↓
Processed Event
      ↓
Aggregation
      ↓
Dashboard
```

The system keeps two types of records:

### RawEvent

Stores the original request exactly as received.

It is used as an audit trail and can have statuses such as:

* `pending`
* `processed`
* `duplicate`
* `rejected`
* `failed`

### ProcessedEvent

Stores only successfully normalized and accepted events.

This collection is the source used for aggregation.

Because duplicate events are prevented at the database level, aggregation does not count the same event multiple times.

---

## Key Features

### 1. Flexible Event Normalization

Different clients can use different field names.

For example:

```json
{
  "source": "client_A",
  "payload": {
    "metric": "revenue",
    "amount": "1,200",
    "timestamp": "2026-08-29T15:30:00Z"
  }
}
```

Another client can send:

```json
{
  "client": "client_A",
  "data": {
    "type": "revenue",
    "amt": 1200,
    "time": "2026-08-29T15:30:00Z"
  }
}
```

Both are normalized into the same structure:

```json
{
  "client_id": "client_A",
  "metric": "revenue",
  "amount": 1200,
  "timestamp": "2026-08-29T15:30:00.000Z"
}
```

Supported alternatives include:

| Normalized Field | Accepted Input Names      |
| ---------------- | ------------------------- |
| client_id        | `source`, `client`, `src` |
| payload          | `payload`, `data`         |
| metric           | `metric`, `type`          |
| amount           | `amount`, `amt`           |
| timestamp        | `timestamp`, `time`       |

Missing required fields are rejected instead of being silently replaced with placeholder values.

---

## 2. Duplicate Detection

A deterministic fingerprint is generated from the normalized event.

The fingerprint is stored with the `ProcessedEvent` and protected by a unique database constraint.

This means that if the same event is submitted multiple times:

```text
Request 1 → ProcessedEvent created
Request 2 → Duplicate detected
Request 3 → Duplicate detected
```

Only one processed event is stored.

Duplicate attempts are still preserved in `RawEvent` with:

```text
status = duplicate
```

---

## 3. Failure Handling

The dashboard includes a failure injection control that can be used to simulate a database failure.

When failure mode is enabled, the ingestion request is intentionally failed before the processed event is written.

The corresponding raw event is recorded as:

```text
status = failed
```

For real database errors during the processed-event write, the system also attempts to mark the raw event as failed.

If the database itself is unavailable, the status update may not be possible. In that case the request returns an error and the failure is logged.

---

## 4. Aggregation

The aggregation endpoint reads only from `ProcessedEvent`.

It provides:

* Total processed event count
* Total aggregated amount
* Breakdown by client

Example:

```http
GET /aggregate
```

Response:

```json
{
  "totalProcessed": 10,
  "totalAmount": 5000,
  "clientBreakdown": {
    "client_A": 2000,
    "client_B": 3000
  }
}
```

### Client Filter

```http
GET /aggregate?client=client_A
```

### Time Range Filter

```http
GET /aggregate?from=2026-01-01&to=2026-12-31
```

### Combined Filter

```http
GET /aggregate?client=client_A&from=2026-01-01&to=2026-12-31
```

Invalid date ranges are rejected with a `400` response.

---

## Dashboard

The frontend provides a simple interface for testing the complete ingestion pipeline.

It includes:

### Event Ingestion

* Load a valid sample payload
* Replay an existing payload
* Load a malformed payload
* Edit JSON manually
* Submit events

### Failure Testing

A failure toggle allows controlled backend failure simulation.

### Aggregation

The dashboard displays:

* Total processed events
* Total aggregated amount
* Client-level aggregation

Aggregation can also be filtered by:

* Client ID
* From date
* To date

### Event Logs

The dashboard separates:

**Failed / Rejected / Duplicate Event Logs**

from:

**Successfully Normalized Events**

This makes it easy to verify how each request was handled.

---

## API Endpoints

### Ingest Event

```http
POST /events
```

Accepts an incoming client event.

Possible responses include:

```text
201 Created  → Successfully processed
200 OK       → Duplicate event
400 Bad Request → Invalid event
500 Server Error → Database/failure condition
```

### Get Events

```http
GET /all
```

Returns raw and processed event records used by the dashboard.

### Aggregation

```http
GET /aggregate
```

Returns aggregated statistics.

Optional query parameters:

```text
client
from
to
startTime
endTime
```

### Clear Demo Data

```http
DELETE /clear
```

Removes existing demo records so the dashboard can be tested from a clean state.

---

## Project Structure

```text
EventShield/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   └── eventController.js
│   │
│   ├── models/
│   │   ├── RawEvent.js
│   │   └── ProcessedEvent.js
│   │
│   ├── routes/
│   │   └── eventRoutes.js
│   │
│   ├── services/
│   │   ├── normalizeEvent.js
│   │   └── fingerprint.js
│   │
│   ├── .env
│   └── server.js
│
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── AggregationFilter.jsx
│       │   ├── EventForm.jsx
│       │   ├── EventTable.jsx
│       │   ├── FailureToggle.jsx
│       │   ├── PipelineInfo.jsx
│       │   └── StatsCards.jsx
│       │
│       ├── services/
│       │   └── api.js
│       │
│       └── App.jsx
│
└── .gitignore
```

---

## Running the Project

### Backend

Move into the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

Start the backend:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

---

### Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL shown by Vite in the terminal.

---

## Environment Variables

The real `.env` file should never be committed to Git.

The repository uses:

```text
backend/.env
```

for local database credentials.

A safe example can be provided as:

```text
backend/.env.example
```

with placeholder values:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

---

## Testing the Main Scenarios

A quick way to test the application is:

### 1. Valid Event

Load the valid payload and click **Process Event**.

Expected:

```text
201
RawEvent → processed
ProcessedEvent → created
```

### 2. Duplicate Event

Submit the same event again.

Expected:

```text
200
RawEvent → duplicate
No second ProcessedEvent
```

### 3. Malformed Event

Load the malformed payload.

Expected:

```text
400
RawEvent → rejected
No ProcessedEvent
```

### 4. Failure Injection

Enable the failure toggle and submit an event.

Expected:

```text
500
RawEvent → failed
No ProcessedEvent
```

### 5. Aggregation

After successful events are created, check the statistics cards.

The totals should include only successfully processed events.

### 6. Aggregation Filtering

Use the **Filter Aggregation** section to filter statistics by:

```text
Client ID
From Date
To Date
```

Click **Apply Filters** to update the totals.

Click **Clear Filters** to return to the complete dataset.

---

## Data Consistency

The system intentionally separates ingestion attempts from successfully processed events.

```text
RawEvent
├── processed
├── duplicate
├── rejected
├── failed
└── pending

ProcessedEvent
└── successfully processed unique events
```

Aggregation uses only `ProcessedEvent`.

Therefore:

* Rejected events are not counted.
* Failed events are not counted.
* Duplicate events are not counted twice.
* Retrying the same event does not create another processed record.

---

## Tech Stack

### Backend

* Node.js
* Express
* MongoDB
* Mongoose

### Frontend

* React
* Vite
* Axios
* Tailwind CSS
* Lucide React
* React Hot Toast

---

## Purpose

EventShield is primarily a demonstration project focused on **reliable event ingestion and data consistency**.

The main design goal is to make unreliable client input safe to process while ensuring that retries, malformed requests, duplicates, and controlled failures do not incorrectly affect the final aggregated results.
