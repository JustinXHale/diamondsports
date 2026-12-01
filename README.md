# Diamond Sports Training Center

The [owner hub](https://justinxhale.github.io/diamondsports/) has a quick overview, milestones, the full business plan, and vendor quotes. To preview it locally, open [docs/index.html](docs/index.html) or run `python3 -m http.server 8080 --directory docs` and visit `http://localhost:8080`.

## GitHub Pages

GitHub Pages publishes the public site from `main:/docs`. To update a quote or plan detail, edit the corresponding Markdown below. Then run `npm ci` to install the renderer and `npm run build` to refresh the site. Commit the updated Markdown and generated site files together.

In the quote tracker, use a level-three heading (`###`) for each item or package. Everything under that heading appears inside its expandable row. Add vendor links, prices, and quote details there.

- [Business plan](business-plan/Diamond_Sports_Training_Center_Business_Plan_Working_Draft.md)
- [Vendor quote tracker](vendor-quotes/Diamond_Sports_Vendor_Quote_Tracker.md)
- [Property materials](property/)
- [Archived original draft](archive/)
