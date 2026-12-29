class HomePage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Welcome to the-internet' });
    this.abTestingLink = page.getByRole('link', { name: 'A/B Testing', exact: true });
    this.addRemoveLink = page.getByRole('link', { name: 'Add/Remove Elements', exact: true });
  }

  async goto() {
    return this.page.goto('/');
  }

  async openAbTesting() {
    await this.abTestingLink.click();
  }

  async openAddRemoveElements() {
    await this.addRemoveLink.click();
  }
}

module.exports = { HomePage };