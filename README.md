# Mental Health Readmission within 28 Days (South Australia)

This project visualizes the 28-day readmission rates for mental health wards in South Australia from 2015–2017. The interactive chart allows users to:

- Highlight different wards with selectable buttons
- View an animated average readmission rate across selected wards
- See hover tooltips with actual percentages and year-to-year change (+/- %)
- Select or deselect all wards for comparison
- Understand trends for Child & Adolescent, Short Stay, and Older Persons wards, which are emphasised as focus wards

## Features

- **Interactive Lines:** Animated lines for each ward with thicker focus lines for priority wards.
- **Average Line:** Dark blue, animated, with dashed styling and tooltips showing average values and changes.
- **Tooltips:** Hover over lines or average to see exact values and yearly changes.
- **Select/Deselect All:** Quickly toggle all wards on or off.
- **Legend:** Includes each ward and the average line for clarity.

## Files

- `index.html` – Main HTML page for the visualization.
- `style.css` – Styling for buttons, chart, tooltips, and legend.
- `script.js` – D3.js script generating the interactive chart and tooltips.
- `data.csv` – Dataset with yearly readmission percentages for each ward.## Usage

## Usage

- Open https://yeylyahstiemho.github.io/mental-health-readmission/ to view the interactive chart in any modern browser.
- Alternatively, download the repository and open `index.html` in a browser with a local server if you want to run it locally.

## Notes

This visualization highlights trends and patterns for mental health readmission rates, making it easier to identify areas needing attention, such as high readmission rates for Child & Adolescent wards or improving trends in Older Persons wards.
