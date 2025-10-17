import enum
import uuid
from datetime import date, datetime, timezone
from typing import Optional

from pydantic import validator
from sqlmodel import Field, SQLModel


class Region(str, enum.Enum):
    NORTE = "Norte"
    NORDESTE = "Nordeste"
    CENTRO_OESTE = "Centro-Oeste"
    SUDESTE = "Sudeste"
    SUL = "Sul"


class ContractCategory(str, enum.Enum):
    SMB = "SMB"
    MIDMARKET = "MidMarket"
    CORPORATE = "Corporate"


class Status(str, enum.Enum):
    ATIVO = "Ativo"
    RISCO = "Risco"
    CHURNED = "Churned"


class AccountBase(SQLModel):
    name: str = Field(index=True)
    account_manager: str = Field(index=True)
    region: Region
    renewal_date: date
    contract_category: ContractCategory
    status: Status = Field(default=Status.ATIVO)
    notes: Optional[str] = None


class Account(AccountBase, table=True):
    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        primary_key=True,
        index=True,
        nullable=False,
    )
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc),
        sa_column_kwargs={"onupdate": lambda: datetime.now(timezone.utc)},
    )


class AccountCreate(AccountBase):
    pass


class AccountUpdate(SQLModel):
    name: Optional[str] = None
    account_manager: Optional[str] = None
    region: Optional[Region] = None
    renewal_date: Optional[date] = None
    contract_category: Optional[ContractCategory] = None
    status: Optional[Status] = None
    notes: Optional[str] = None


class AccountRead(AccountBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    days_to_renewal: Optional[int] = None
    computed_status: Optional[str] = None

    @validator("days_to_renewal", pre=True, always=True)
    def calculate_days_to_renewal(cls, v, values):
        renewal_date = values.get("renewal_date")
        if renewal_date:
            return (renewal_date - date.today()).days
        return None

    @validator("computed_status", pre=True, always=True)
    def calculate_computed_status(cls, v, values):
        status = values.get("status")
        renewal_date = values.get("renewal_date")
        if renewal_date and renewal_date < date.today() and status == Status.ATIVO:
            return Status.RISCO.value
        return status.value


class PaginatedAccounts(SQLModel):
    page: int
    page_size: int
    total: int
    items: list[AccountRead]