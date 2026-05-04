# EventShield - Fault Tolerant Event Ingestion Simulator

EventShield is a simple full stack monitoring dashboard built to simulate how a backend ingestion system handles different kinds of incoming client events.

The project focuses on:

- Normal event processing
- Duplicate event prevention
- Invalid payload rejection
- Simulated database failure handling
- Basic event aggregation monitoring

This assignment was built to demonstrate backend reliability, data safety, and visibility of request flow.

---

## Tech Stack Used

- MongoDB
- Express.js
- React.js
- Node.js
- Tailwind CSS
- Axios

---

## Core Features

### 1. Raw Event Submission
Manual JSON event submission panel to simulate incoming external client requests.

### 2. Event Normalization
Incoming raw payloads are checked and converted into a fixed internal structure.

### 3. Duplicate Detection
A unique fingerprint is generated for every normalized event.  
If the same event is received again, it is marked as duplicate and skipped.

### 4. Failure Simulation
A manual failure toggle is added to simulate database write failure conditions.

### 5. Raw and Processed Logs
Raw requests and successfully processed requests are stored separately for clear tracking.

### 6. Aggregation Stats
Dashboard shows total processed count and total processed amount.

---

## API Endpoints

### POST `/api/events/ingest`
Used to process incoming raw event JSON.

### POST `/api/events/toggle-failure`
Enable or disable simulated database failure mode.

### GET `/api/events/all`
Fetch all raw and processed logs.

### GET `/api/events/aggregate`
Fetch processed totals and amount summary.

### DELETE `/api/events/clear`
Clear demo data for fresh testing.

---

## How To Run Locally

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## Sample Test Cases

### Valid Event

```json
{
  "source": "client_A",
  "payload": {
    "metric": "sales",
    "amount": "1200",
    "timestamp": "2024/01/01"
  }
}
```

### Duplicate Event
Send the same payload again.

### Failure Event
Enable failure mode and send a fresh payload.

### Malformed Event

```json
{
  "src": "client_C",
  "payload": {
    "amount": "abc"
  }
}
```

---

## Purpose of This Project

This project was created as a backend engineering simulation to show how a system can safely:

- accept good requests,
- reject bad requests,
- prevent duplicate counting,
- and remain observable during failure situations.

---

## Author

Akshun Jindal
