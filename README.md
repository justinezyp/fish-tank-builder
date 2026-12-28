# Fish tank builder

A website where you design your own fish tank: an iPhone Home Screen widget that tracks how much water you drink. The more you drink, the bigger the fish and its tank get.

![The builder, with the widget on the left and the choices on the right](preview.png)

## What you can choose

- The name on the widget and your daily goal, from 1.5 L to 4 L. All 10 tanks move along with the goal.
- 8 ready-made colour sets, or your own 7 colours. The letters turn dark or white by themselves.
- Who lives in each of the 10 tanks: 18 animals, each in 8 colours.
- A button that saves each day to a Google Sheet, if you want one. Your Claude makes that sheet in your own Google Drive, so connect Google Drive and Google Sheets to Claude first.

The widget in the preview works: tap **Add** to see the tanks change.

## From the website to your iPhone

The website makes a message with your design in it. Paste it into Claude, and Claude makes the widget in your own account. You need an iPhone with iOS 26.4 or later and a paid Claude plan (Pro, Max or Ultra). The widget runs in the Claude app. It is not a separate app.

You can use the website without any of that. **Copy link to this design** shares a design, and **Download picture** saves all 10 tanks as an image.

## What's in this repository

- `index.html`, `style.css`, `app.js`: the website. There is nothing to install or build
- `widget/widget.js`: the widget. The line `const CONFIG` holds all the choices, and the website runs this same file for its preview
- `widget/widget.json`: the widget's settings. `widget-google-sheets.json` is for the version with the save button
- `fonts/`: Nunito, under the SIL Open Font License (`fonts/OFL.txt`)

To try it on your own computer, run `python3 -m http.server` in this folder and open `http://localhost:8000`.

## Privacy

There is no server and no tracking. Your design stays in your browser, unless you copy the message or the link.

## Where it comes from

It started as [one coral widget](https://github.com/justinezyp/fish-tank-water-widget).
