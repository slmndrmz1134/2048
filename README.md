# 2048 — Huawei Watch Game
 
A classic 2048 puzzle game built natively for Huawei GT series smartwatches using HarmonyOS Lite Wearable SDK.
 
> Developed by **Mustafa Selman Durmaz** · [4pp Studios](https://www.linkedin.com/company/4pp-studios/)
 
---
 
## 📱 About
 
2048 is a sliding puzzle game where you combine matching tiles to reach the 2048 tile. This version is designed specifically for Huawei sports watches (GT4, GT5, GT6) running HarmonyOS.
 
To our knowledge, this is one of the first standalone games published on Huawei AppGallery for wearable devices outside of China.
 
---
 
## ✨ Features
 
- Smooth swipe controls optimized for round watch displays
- Score tracking with best score memory
- Game Over & Restart flow
- Vibration feedback on tile merge
- Menu navigation with swipe-to-exit support
- Lightweight — runs entirely on-device, no internet required
---
 
## 🛠 Tech Stack
 
- **Platform:** Huawei Lite Wearable (GT Series)
- **Language:** HML + CSS + JavaScript
- **IDE:** DevEco Studio
- **SDK:** HarmonyOS Lite Wearable SDK
---
 
## 📁 Project Structure
 
```
entry/src/main/js/MainAbility/
├── pages/
│   └── index/
│       ├── index.hml      # Main UI layout (HarmonyOS Markup Language)
│       ├── index.css      # Styles optimized for round watch display
│       └── index.js       # Game logic (2048 algorithm, swipe controls, score)
├── app.js                 # App lifecycle
 
entry/src/main/
├── config.json            # App manifest (device type, abilities)
└── resources/             # Icons and media assets
```
 
---
 
## 📦 Build & Run
 
1. Install [DevEco Studio](https://developer.huawei.com/consumer/en/deveco-studio)
2. Clone this repo and open the project
3. Select **Huawei Lite Wearable Simulator**
4. Click ▶ Run
To deploy on a real device, use DevEco Assistant on a Huawei phone connected to your GT watch.
 
---
 
## 📬 Contact
 
- **Studio:** [4pp Studios](https://www.linkedin.com/company/4pp-studios/)
- **Email:** 4ppstudioss@gmail.com
 
