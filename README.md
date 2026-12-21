# Fakesheets

Fakesheets generates synthetic datasets for demos, UI prototypes, and import testing. Choose from 21 Faker.js column types and download up to 1,000,000 rows as CSV, Excel (XLSX), or JSON. Your browser generates the data and builds the download locally.

**[Open Fakesheets](https://fakesheets.vercel.app)**

![Desktop workspace with five selected columns, CSV export settings, and a five-row live preview](docs/screenshots/generator-desktop.png)

## Generate a dataset

1. **Choose columns.** Combine fields such as names, emails, and addresses with UUIDs, dates, prices, numbers, and booleans. On narrow screens, use **Show all column types** to reveal the full list.
2. **Set the export options.** Enter a row count from 1 to 1,000,000 or use the 1K, 10K, 100K, or 1M presets. Choose CSV, XLSX, or JSON and select English or Brazilian Portuguese for the generated data.
3. **Check the live preview.** The table shows up to five sample rows. Use **Expand preview** for a wider view or **Regenerate** to choose a new random seed.
4. **Download the file.** Click **Generate** to start the export. The app shows progress and offers a **Cancel** button during generation.

**Copy link** copies a URL with the selected columns, row count, format, data language, and seed. Open that link to restore the same setup.

<details>
<summary>Mobile workspace</summary>

<p><img src="docs/screenshots/generator-mobile.png" width="380" alt="Mobile workspace configured for a 1,000-row JSON export with Brazilian Portuguese sample data"></p>

</details>

## Export formats

| Format | Output |
| --- | --- |
| CSV | UTF-8 comma-separated file with a header row. Best for large datasets. |
| XLSX | Excel workbook with a single sheet named `Data`. |
| JSON | Array of objects keyed by the displayed column labels. Values are strings. |

XLSX assembly keeps the workbook in browser memory. Fakesheets shows a warning above 500,000 rows and recommends CSV for larger exports.

## How it works

Next.js and React render the interface. A Web Worker generates the preview with Faker.js, and exports use a pool of up to eight workers for row generation. The browser assembles the chunks in order and starts the download. XLSX assembly uses ExcelJS.

Generated rows and files stay in your browser. The hosted app uses Vercel Analytics for site usage metrics.

## Run locally

Use Node.js 24 and npm 10 or later.

```bash
git clone https://github.com/dougluz/fakesheets.git
cd fakesheets
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm run lint` for ESLint or `npm run build` to create a production build.

## License

MIT
