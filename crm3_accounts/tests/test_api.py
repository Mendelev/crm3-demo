import pytest
from httpx import AsyncClient
from fastapi import status
from datetime import date, timedelta
import uuid

from crm3_accounts.models import Account, Region, ContractCategory, Status


@pytest.mark.asyncio
async def test_create_account(async_client: AsyncClient):
    response = await async_client.post(
        "/api/accounts",
        json={
            "name": "Test Corp",
            "account_manager": "Test Manager",
            "region": "Sudeste",
            "renewal_date": (date.today() + timedelta(days=60)).isoformat(),
            "contract_category": "Corporate",
            "status": "Ativo",
        },
    )
    assert response.status_code == status.HTTP_201_CREATED
    data = response.json()
    assert data["name"] == "Test Corp"
    assert data["status"] == "Ativo"


@pytest.mark.asyncio
async def test_get_account(async_client: AsyncClient):
    # First create an account to fetch
    response = await async_client.post(
        "/api/accounts",
        json={
            "name": "Fetch Me",
            "account_manager": "Fetcher",
            "region": "Sul",
            "renewal_date": (date.today() + timedelta(days=10)).isoformat(),
            "contract_category": "SMB",
        },
    )
    account_id = response.json()["id"]

    response = await async_client.get(
        f"/api/accounts/{account_id}",
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["name"] == "Fetch Me"
    assert "days_to_renewal" in data
    assert "computed_status" in data


@pytest.mark.asyncio
async def test_list_accounts(async_client: AsyncClient):
    response = await async_client.get("/api/accounts")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "items" in data
    assert "total" in data


@pytest.mark.asyncio
async def test_kpi_endpoint(async_client: AsyncClient):
    # Create an account renewing in 20 days
    await async_client.post(
        "/api/accounts",
        json={
            "name": "KPI Test Account",
            "account_manager": "KPI Manager",
            "region": "Nordeste",
            "renewal_date": (date.today() + timedelta(days=20)).isoformat(),
            "contract_category": "MidMarket",
        },
    )

    response = await async_client.get(
        "/api/kpis/renewals_30d",
    )
    assert response.status_code == status.HTTP_200_OK
    assert response.json()["due_in_30_days"] >= 1


@pytest.mark.asyncio
async def test_derived_fields(async_client: AsyncClient):
    # Create an account with a renewal date in the past
    response = await async_client.post(
        "/api/accounts",
        json={
            "name": "Past Due Corp",
            "account_manager": "Past Due Manager",
            "region": "Centro-Oeste",
            "renewal_date": (date.today() - timedelta(days=10)).isoformat(),
            "contract_category": "Corporate",
            "status": "Ativo",
        },
    )
    account_id = response.json()["id"]

    response = await async_client.get(
        f"/api/accounts/{account_id}",
    )
    data = response.json()
    assert data["days_to_renewal"] < 0
    assert data["computed_status"] == "Risco"
    assert data["status"] == "Ativo"  # Original status is unchanged

@pytest.mark.asyncio
async def test_update_account(async_client: AsyncClient):
    # Create an account
    response = await async_client.post(
        "/api/accounts",
        json={
            "name": "Update Test",
            "account_manager": "Initial Manager",
            "region": "Norte",
            "renewal_date": (date.today() + timedelta(days=120)).isoformat(),
            "contract_category": "SMB",
        },
    )
    account_id = response.json()["id"]

    # Update the account
    update_data = {"account_manager": "Updated Manager", "status": "Risco"}
    response = await async_client.patch(
        f"/api/accounts/{account_id}",
        json=update_data,
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["account_manager"] == "Updated Manager"
    assert data["status"] == "Risco"

@pytest.mark.asyncio
async def test_delete_account(async_client: AsyncClient):
    # Create an account
    response = await async_client.post(
        "/api/accounts",
        json={
            "name": "To Be Deleted",
            "account_manager": "Deleter",
            "region": "Sudeste",
            "renewal_date": date.today().isoformat(),
            "contract_category": "Corporate",
        },
    )
    account_id = response.json()["id"]

    # Delete the account
    response = await async_client.delete(
        f"/api/accounts/{account_id}",
    )
    assert response.status_code == status.HTTP_204_NO_CONTENT

    # Verify it's gone
    response = await async_client.get(
        f"/api/accounts/{account_id}",
    )
    assert response.status_code == status.HTTP_404_NOT_FOUND