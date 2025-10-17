import time
from playwright.sync_api import sync_playwright, expect

def run_verification():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        page.goto("http://localhost:3000/accounts")

        # Wait for the page to load, specifically for the KPI card to be visible
        kpi_card_header = page.get_by_text("Renovações nos Próximos 30 Dias")
        expect(kpi_card_header).to_be_visible(timeout=10000)

        # Wait for the table to load
        accounts_table_header = page.get_by_role("heading", name="Filtros")
        expect(accounts_table_header).to_be_visible(timeout=10000)

        # Give a little extra time for data to potentially render
        time.sleep(2)

        page.screenshot(path="jules-scratch/verification/verification.png")

        browser.close()

if __name__ == "__main__":
    run_verification()