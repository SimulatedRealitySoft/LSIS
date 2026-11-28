# Long Shadow Image Studio

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![Status](https://img.shields.io/badge/status-active-success.svg)]() 
![HTML5 Badge](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=fff)
![JavaScript Badge](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=000)
[![GitHub Issues](https://img.shields.io/github/issues/SimulatedRealitySoft/LSIS.svg)](https://github.com/SimulatedRealitySoft/LSIS/issues)
[![GitHub Pull Requests](https://img.shields.io/github/issues-pr/SimulatedRealitySoft/LSIS.svg)](https://github.com/SimulatedRealitySoft/LSIS/pulls)

## 📋 Description

<p align="left">Pick an image, adjust the shadow, and export a PNG. Everything runs locally on the HTML5 Canvas, so your files are never uploaded anywhere.</p>

## 📝 Table of Contents
- [Features](#features)
- [Getting Started](#start)
- [Usage](#usage)
- [How it works](#how)
- [Technology](#technology)
- [Compatibility](#compatibility)
- [Contributing](#contributing)
- [Authors](#authors)
- [License](#license)
  
## 📲 Features <a name="features"></a>

- Long shadow and extrusion effect with direction from 0° to 359°
  
- Adjustable shadow length (up to 1000 px), opacity and color
  
- Configurable outer margin so the shadow is never clipped
  
- Transparent, white or black background
  
- Fast preview rendered at reduced resolution, with export at the original resolution
  
- Works best with transparent PNGs, but accepts any browser-supported image format

## 🏗 Getting Started <a name="start"></a>

The project is plain HTML, CSS and JavaScript. There is no build step and no package manager.

```bash
git clone https://github.com/SimulatedRealitySoft/LSIS
cd LSIS
```

Open `index.html` directly in a modern browser, or serve the folder locally:

```bash
# Python 3
python -m http.server 8000

# Node.js
npx serve .
```

Then visit `http://localhost:8000`.

## 🧭 Usage <a name="usage"></a>

1. Click **Select image** and choose a file.
2. Adjust direction, length, opacity, color, margin and background.
3. Click **Export** to download the result as `long-shadow.png`.

Reset restores all controls to their default values.

## ⚒️ How It Works <a name="how"></a>

The editor builds a flat-color mask from the image's alpha channel, then stamps that mask repeatedly along a vector defined by the chosen angle and length (one stamp per pixel of length). The stamped layer is composited with the selected opacity and the original image is drawn on top.

The preview is scaled so its longest side is at most 1050 px. Exporting rebuilds the result at scale 1. To avoid freezing the browser, results larger than 50 megapixels are rejected.

## ⚙️ Built With <a name="technology"></a>

- [Materialize](https://materializecss.com/) 1.0.0 for layout, modal and base components
- [Material Icons](https://fonts.google.com/icons)
- [Roboto](https://fonts.google.com/specimen/Roboto) via Google Fonts
- [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)

## 🌐 Browser Support <a name="compatibility"></a>

Any current version of Chrome, Edge, Firefox or Safari with HTML5 Canvas support.

## 🌱 Contributing <a name="contributing"></a>

Bug reports and pull requests are welcome. For larger changes, please open an issue first to discuss what you would like to change.

## 🌄 Authors <a name = "authors"></a>
- [@SimulatedRealitySoft](https://github.com/SimulatedRealitySoft) - Software Distribution - Idea.

- <strong>Diego Calveyra - Developer and programmer.</strong>

## ‼️ License <a name="license"></a>

> Copyright 2025 Simulated Reality Soft
>
>Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at
>
>    http://www.apache.org/licenses/LICENSE-2.0
>
>Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
