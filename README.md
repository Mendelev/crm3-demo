# CRM3-Accounts API

This project is a FastAPI-based API for managing customer accounts, built with SQLModel and PostgreSQL. It provides a complete CRUD (Create, Read, Update, Delete) for accounts, with advanced filtering, pagination, and a KPI endpoint to track upcoming renewals.

## Features

-   **CRUD Operations**: Full support for creating, reading, updating, and deleting accounts.
-   **Filtering**: Filter accounts by region, contract category, status, and renewal date.
-   **Search**: Full-text search on account name and account manager.
-   **Pagination**: Paginated responses for listing accounts, with customizable page size.
-   **Sorting**: Sort accounts by creation date, name, or renewal date.
-   **Derived Fields**: `computed_status` suggests "Risco" for active accounts with past-due renewals, and `days_to_renewal` calculates the time until the next renewal.
-   **KPI Endpoint**: A dedicated endpoint (`/kpis/renewals_30d`) to count accounts with renewals due in the next 30 days.
-   **Authentication**: API key-based authentication to protect endpoints.
-   **Dockerized**: Comes with a `docker-compose.yml` for easy setup and deployment.
-   **Database Migrations**: Uses Alembic to manage database schema changes.

## Tech Stack

-   **FastAPI**: For building the high-performance API.
-   **SQLModel**: For data modeling and database interaction.
-   **PostgreSQL**: As the relational database.
-   **Alembic**: For database migrations.
-   **Docker**: For containerization.
-   **Pytest**: For testing.

## Getting Started

### Prerequisites

-   Docker and Docker Compose
-   `make` (optional, for convenience)

### Setup

1.  **Clone the repository:**

    ```bash
    git clone <repository-url>
    cd crm3-accounts
    ```

2.  **Create an environment file:**

    Copy the example `.env` file to create your own configuration:

    ```bash
    cp .env.example .env
    ```

    Update the `.env` file with your desired settings, especially the `API_KEY`.

3.  **Build and run the application:**

    Using `make`:

    ```bash
    make up
    ```

    Without `make`:

    ```bash
    docker-compose up -d --build
    ```

    The API will be available at `http://localhost:8000`.

### Database Migrations and Seeding

1.  **Apply database migrations:**

    ```bash
    make migrate
    ```

2.  **Seed the database with sample data:**

    ```bash
    make seed
    ```

### Running Tests

To run the test suite:

```bash
make test
```

## API Usage

All API endpoints are prefixed with `/api`. Remember to include your API key in the `X-API-KEY` header for all requests.

### Create an Account

-   **Endpoint**: `POST /accounts`
-   **Description**: Creates a new account.
-   **`curl` example**:

```bash
curl -X POST "http://localhost:8000/api/accounts" \
-H "X-API-KEY: your-secret-api-key" \
-H "Content-Type: application/json" \
-d '{
    "name": "New Client LLC",
    "account_manager": "John Doe",
    "region": "Sudeste",
    "renewal_date": "2025-12-01",
    "contract_category": "Corporate"
}'
```

### List Accounts

-   **Endpoint**: `GET /accounts`
-   **Description**: Retrieves a paginated list of accounts with filtering and sorting.
-   **`curl` example**:

```bash
# Get all accounts on page 1, with 10 items per page
curl -X GET "http://localhost:8000/api/accounts?page=1&page_size=10" \
-H "X-API-KEY: your-secret-api-key"

# Filter by region and status
curl -X GET "http://localhost:8000/api/accounts?region=Sul&status=Ativo" \
-H "X-API-KEY: your-secret-api-key"
```

### Get a Specific Account

-   **Endpoint**: `GET /accounts/{id}`
-   **Description**: Retrieves a single account by its ID.
-   **`curl` example**:

```bash
curl -X GET "http://localhost:8000/api/accounts/your-account-id" \
-H "X-API-KEY: your-secret-api-key"
```

### Update an Account

-   **Endpoint**: `PATCH /accounts/{id}`
-   **Description**: Updates an existing account's details.
-   **`curl` example**:

```bash
curl -X PATCH "http://localhost:8000/api/accounts/your-account-id" \
-H "X-API-KEY: your-secret-api-key" \
-H "Content-Type: application/json" \
-d '{
    "notes": "Updated notes for this client."
}'
```

### Delete an Account

-   **Endpoint**: `DELETE /accounts/{id}`
-   **Description**: Deletes an account by its ID.
-   **`curl` example**:

```bash
curl -X DELETE "http://localhost:8000/api/accounts/your-account-id" \
-H "X-API-KEY: your-secret-api-key"
```

### Get Renewals KPI

-   **Endpoint**: `GET /kpis/renewals_30d`
-   **Description**: Gets the count of accounts with renewals due in the next 30 days.
-   **`curl` example**:

```bash
curl -X GET "http://localhost:8000/api/kpis/renewals_30d" \
-H "X-API-KEY: your-secret-api-key"
```