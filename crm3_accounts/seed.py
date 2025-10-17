import asyncio
from datetime import date, timedelta
import uuid

from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from crm3_accounts.db import AsyncSessionLocal, engine
from crm3_accounts.models import (
    Account,
    ContractCategory,
    Region,
    Status,
    SQLModel,
)


async def create_tables():
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)


async def seed_data():
    async with AsyncSessionLocal() as session:
        accounts_to_seed = [
            {
                "id": uuid.uuid4(),
                "name": "Tech Innovators Inc.",
                "account_manager": "Alice Johnson",
                "region": Region.SUDESTE,
                "renewal_date": date.today() + timedelta(days=25),
                "contract_category": ContractCategory.CORPORATE,
                "status": Status.ATIVO,
                "notes": "High-value client, exploring expansion.",
            },
            {
                "id": uuid.uuid4(),
                "name": "Green Solutions Ltda.",
                "account_manager": "Bob Williams",
                "region": Region.SUL,
                "renewal_date": date.today() + timedelta(days=90),
                "contract_category": ContractCategory.MIDMARKET,
                "status": Status.ATIVO,
                "notes": "Stable account, happy with the service.",
            },
            {
                "id": uuid.uuid4(),
                "name": "Norte Agro",
                "account_manager": "Charlie Brown",
                "region": Region.NORTE,
                "renewal_date": date.today() - timedelta(days=10),
                "contract_category": ContractCategory.SMB,
                "status": Status.ATIVO,
                "notes": "Renewal overdue, needs immediate attention.",
            },
        ]

        for acc_data in accounts_to_seed:
            result = await session.execute(select(Account).where(Account.name == acc_data["name"]))
            if not result.scalars().first():
                account = Account(**acc_data)
                session.add(account)

        await session.commit()
        print("Database seeded successfully!")


async def main():
    print("Initializing database...")
    await create_tables()
    print("Seeding data...")
    await seed_data()
    print("Done.")


if __name__ == "__main__":
    asyncio.run(main())