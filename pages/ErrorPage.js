class ErrorPage {
  constructor(page) {
    this.page = page;
    this.message = page.getByText('Not Found');
  }

  async gotoInvalidUrl() {
    return this.page.goto('/this-page-does-not-exist');
  }
}

module.exports = { ErrorPage };