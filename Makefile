.PHONY: up down test seed

# Docker-compose commands
up:
	docker-compose up -d

down:
	docker-compose down

# Run tests
test:
	docker-compose exec api pytest

# Seed the database
seed:
	docker-compose exec api python -m crm3_accounts.seed

# Apply migrations
migrate:
	docker-compose exec api alembic upgrade head

# Create a new migration
migration:
	docker-compose exec api alembic revision --autogenerate -m "$(m)"