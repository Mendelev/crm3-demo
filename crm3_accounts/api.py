import uuid
from datetime import date, timedelta
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from crm3_accounts.deps import get_db
from crm3_accounts.models import (
    Account,
    AccountCreate,
    AccountRead,
    AccountUpdate,
    ContractCategory,
    PaginatedAccounts,
    Region,
    Status,
)

router = APIRouter()


@router.post(
    "/accounts",
    response_model=AccountRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new account",
    response_description="The newly created account.",
)
async def create_account(
    account_in: AccountCreate, db: AsyncSession = Depends(get_db)
):
    """
    Create a new account with the given details.
    """
    db_account = Account.model_validate(account_in)
    db.add(db_account)
    await db.commit()
    await db.refresh(db_account)
    return db_account


@router.get(
    "/accounts",
    response_model=PaginatedAccounts,
    summary="List accounts with filtering and pagination",
    response_description="A paginated list of accounts.",
)
async def list_accounts(
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(
        20, ge=1, le=100, description="Page size"
    ),
    sort: str = Query(
        "-created_at",
        description="Sort order (e.g., 'name', '-renewal_date')",
    ),
    q: str = Query(None, description="Search term for name and account manager"),
    region: list[Region] = Query(None, description="Filter by region"),
    contract_category: list[ContractCategory] = Query(
        None, description="Filter by contract category"
    ),
    status_filter: list[Status] = Query(None, description="Filter by status", alias="status"),
    renewal_date_before: date = Query(None, description="Filter by renewal date before"),
    renewal_date_after: date = Query(None, description="Filter by renewal date after"),
):
    """
    Retrieve a paginated and filtered list of accounts.
    """
    query = select(Account)
    total_query = select(func.count()).select_from(Account)

    # Filtering
    if q:
        search_filter = or_(
            Account.name.ilike(f"%{q}%"), Account.account_manager.ilike(f"%{q}%")
        )
        query = query.where(search_filter)
        total_query = total_query.where(search_filter)
    if region:
        query = query.where(Account.region.in_(region))
        total_query = total_query.where(Account.region.in_(region))
    if contract_category:
        query = query.where(Account.contract_category.in_(contract_category))
        total_query = total_query.where(Account.contract_category.in_(contract_category))
    if status_filter:
        query = query.where(Account.status.in_(status_filter))
        total_query = total_query.where(Account.status.in_(status_filter))
    if renewal_date_before:
        query = query.where(Account.renewal_date < renewal_date_before)
        total_query = total_query.where(Account.renewal_date < renewal_date_before)
    if renewal_date_after:
        query = query.where(Account.renewal_date > renewal_date_after)
        total_query = total_query.where(Account.renewal_date > renewal_date_after)

    # Sorting
    if sort:
        order_by_field = sort[1:] if sort.startswith("-") else sort
        if hasattr(Account, order_by_field):
            column = getattr(Account, order_by_field)
            if sort.startswith("-"):
                query = query.order_by(column.desc())
            else:
                query = query.order_by(column.asc())

    # Pagination
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    total_result = await db.execute(total_query)
    total = total_result.scalar_one()

    result = await db.execute(query)
    items = result.scalars().all()

    return PaginatedAccounts(
        page=page, page_size=page_size, total=total, items=items
    )


@router.get(
    "/accounts/{account_id}",
    response_model=AccountRead,
    summary="Get a specific account by ID",
    response_description="The requested account.",
)
async def get_account(account_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    """
    Retrieve details for a specific account by its unique ID.
    """
    account = await db.get(Account, account_id)
    if not account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Account not found"
        )
    return account


@router.patch(
    "/accounts/{account_id}",
    response_model=AccountRead,
    summary="Update an account",
    response_description="The updated account.",
)
async def update_account(
    account_id: uuid.UUID,
    account_in: AccountUpdate,
    db: AsyncSession = Depends(get_db),
):
    """
    Update an account's details.
    """
    db_account = await db.get(Account, account_id)
    if not db_account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Account not found"
        )

    update_data = account_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_account, key, value)

    await db.commit()
    await db.refresh(db_account)
    return db_account


@router.delete(
    "/accounts/{account_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete an account",
)
async def delete_account(account_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    """
    Delete a specific account by its ID.
    """
    account = await db.get(Account, account_id)
    if not account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Account not found"
        )

    await db.delete(account)
    await db.commit()
    return None


@router.get(
    "/kpis/renewals_30d",
    response_model=dict,
    summary="Get KPI for renewals in the next 30 days",
    response_description="A count of accounts with renewals due in the next 30 days.",
)
async def get_renewals_kpi(db: AsyncSession = Depends(get_db)):
    """
    Get the number of accounts with a renewal date within the next 30 days.
    """
    today = date.today()
    thirty_days_from_now = today + timedelta(days=30)

    query = select(func.count()).where(
        Account.renewal_date.between(today, thirty_days_from_now)
    )
    result = await db.execute(query)
    count = result.scalar_one()

    return {"due_in_30_days": count}