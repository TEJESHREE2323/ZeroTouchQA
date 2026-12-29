class AbTestPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: /A\/B Test/i });
  }
}

module.exports = { AbTestPage };