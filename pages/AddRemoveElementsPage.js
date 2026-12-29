class AddRemoveElementsPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Add/Remove Elements' });
    this.addButton = page.getByRole('button', { name: 'Add Element' });
    this.deleteButtons = page.getByRole('button', { name: 'Delete' });
  }

  async goto() {
    await this.page.goto('/add_remove_elements/');
  }

  async addElement() {
    await this.addButton.click();
  }

  async deleteFirstElement() {
    await this.deleteButtons.first().click();
  }
}

module.exports = { AddRemoveElementsPage };