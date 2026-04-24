# Student Attendance System Backend

REST API backend built with Node.js, Express.js, MongoDB, Mongoose, dotenv, and CORS.

## Project Structure

```text
project/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── .env
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Update the MongoDB connection string in `.env`.

3. Start the server:

```bash
npm run dev
```

Or run without nodemon:

```bash
npm start
```

## API Endpoints

### Student APIs

- `POST /api/students`
- `GET /api/students`
- `GET /api/students/:id`
- `PUT /api/students/:id`
- `DELETE /api/students/:id`

### Attendance APIs

- `POST /api/attendance`
- `GET /api/attendance`
- `GET /api/attendance/:id`
- `PUT /api/attendance/:id`
- `DELETE /api/attendance/:id`

## Example Request Bodies

### Create Student

```json
{
  "name": "Aarav Sharma",
  "rollNo": 101,
  "class": "10-A"
}
```

### Update Student

```json
{
  "name": "Aarav Sharma",
  "rollNo": 101,
  "class": "10-B"
}
```

### Mark Attendance

```json
{
  "studentId": "680743e4a4a7618f3fb1d234",
  "date": "2026-04-22",
  "status": "Present"
}
```

### Update Attendance

```json
{
  "studentId": "680743e4a4a7618f3fb1d234",
  "date": "2026-04-22",
  "status": "Absent"
}
```

## Notes

- `rollNo` must be unique.
- `status` only accepts `Present` or `Absent`.
- Attendance is limited to one record per student per date.
- Deleting a student also removes that student's attendance records.
