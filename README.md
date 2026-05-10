# Cloud Resource Request and Cost Governance Mini System

## Overview

A full-stack web application for simulating enterprise cloud resource management with governance and FinOps features.

## Tech Stack

- **Frontend**: Vite.js + React.js + React Router DOM + Axios + Bootstrap + Chart.js
- **Backend**: Node.js + Express.js + MongoDB Atlas + Mongoose

## Features

- Cloud Resource Request Form with validation and cost estimation
- Request Lifecycle Workflow (Submitted → Under Review → Approved → Active → Expired → Closed, Rejected)
- Admin/Reviewer Workflow (approve, reject requests)
- Cost Governance with pricing table and estimation
- Governance Dashboard with charts and metrics
- Search and Filtering functionality (basic table display)
- REST APIs for requests, reviews, reports
- Professional responsive UI with status badges, modals, tables
- MongoDB schema with Mongoose

## Installation

### Prerequisites

- Node.js
- MongoDB (local or Atlas)

### Backend Setup

1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create a `.env` file in the backend directory:
   ```
   MONGO_URI=your_mongodb_connection_string
   PORT=5000
   ```

4. Start the backend server:
   ```
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm run dev
   ```

4. Open your browser and go to `http://localhost:5173`

## API Endpoints

- `GET /api/requests` - Get all requests (admin)
- `GET /api/requests/my?email=<email>` - Get user's requests
- `POST /api/requests` - Create a new request
- `PUT /api/requests/:id` - Update request status

## Deployment

- **Frontend**: Deploy to Vercel by connecting your GitHub repo
- **Backend**: Deploy to Render or Heroku
- **Database**: MongoDB Atlas

## Sample Data

The application includes sample pricing for cloud resources:
- EC2: $50/month
- S3: $20/month
- RDS: $100/month
- Lambda: $10/month

## Usage

1. Submit a new resource request via the form
2. View your requests in "My Requests"
3. Admin can approve/reject requests in the Admin Dashboard
4. Monitor governance metrics on the Dashboard

## Future Enhancements

- User authentication and authorization
- Advanced search and filtering
- Email notifications
- Cost alerts and thresholds
- Integration with real cloud providers