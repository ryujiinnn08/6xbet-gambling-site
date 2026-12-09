# 6xBet Gambling Site

## Overview

**6xBet** is a responsive casino and sportsbook web demo built with HTML, CSS, JavaScript, and Bootstrap 5. The platform combines casino-style games, simulated sports betting, rewards, and player account tools in a clean, easy-to-use interface.

> **Demo notice:** 6xBet uses virtual demo credits only. It does not accept deposits, process withdrawals, or involve real-money gambling.

## Problem It Solves

Many betting platforms feel cluttered and make it difficult for users to find games, monitor spending, or manage their activity. 6xBet provides a centralized experience with clear navigation, visible balances, betting controls, wagering progress, and responsible gambling information.

## Target Users

The project is designed for:

- Adults interested in casino and sports-betting experiences
- Users who want to explore betting mechanics without real money
- Students and developers learning responsive web application development
- Testers evaluating casino and sportsbook interfaces

## Complete Features

### Casino Games

- **Blackjack** - Deal cards, hit, stand, and resolve dealer outcomes
- **Baccarat** - Bet on Player, Banker, or Tie
- **Roulette** - Bet on colors, number ranges, odd/even selections, or a single number
- **Plinko** - Drop animated balls and earn multiplier-based payouts
- **Airplane Crash** - Cash out before the plane reaches its crash point
- **Chicken Crossing** - Select a difficulty and cross lanes for increasing rewards
- **Mines** - Reveal gems while avoiding hidden mines
- **Higher or Lower** - Predict whether the next card will rank higher or lower

### Sports Betting

- Live and upcoming match listings
- Basketball, football, and esports categories
- Category-based sports filtering
- Interactive bet slips with multiple betting choices
- Real-time displayed potential payouts
- Simulated bet settlement with win or loss notifications
- Support for PBA, NBA, UEFA, EPL, MPL, VCT, and other demo match markets

### Wallet and Credits

- Virtual Philippine peso (₱) balance
- ₱1,000 starting balance
- Adjustable stake controls
- Half, double, and maximum bet buttons
- Daily ₱500 bonus claim
- Wallet balance reset
- Persistent balance, wagering, bonus, and history data through browser local storage

### Rewards and Progress

- VIP progress bar that tracks total wagered credits
- Bronze rank goal at ₱10,000 wagered
- Wagering challenges for ₱1,000, ₱5,000, and ₱10,000
- Daily lucky spin with multiple credit prizes
- One lucky spin per day
- Promotions and reward notifications

### Bet Tracking

- Complete bet history for casino and sports activity
- Recorded stake, payout, net result, game, and timestamp
- Wins, losses, and overall net summary
- Clear-history option
- Up to 500 most recent records retained locally

### Search and Navigation

- Search for casino games by name
- Press `Ctrl + K` or `Cmd + K` to focus the game search field
- Quick navigation for Home, About, Contact, Casino, Sports, Rewards, and Responsible Gambling
- Dedicated sections for Promotions, Challenges, VIP Club, Affiliate, Sponsorships, Blog, and Forum
- History and daily lucky spin links

### User Experience

- Responsive Bootstrap 5 interface for desktop, tablet, and mobile screens
- Animated game cards, result messages, balance updates, and toast notifications
- Modal-based game and account panels
- Dynamic player counts and sport match data
- Accessible navigation and form labels

### Responsible Gambling

- Responsible gambling information and guidance
- Deposit-limit, session-timer, and self-exclusion concepts
- Clear separation between demo credits and real money
- A simple, transparent interface for exploring player controls

> Affiliate, Sponsorship, Blog, and Forum sections are included as interface placeholders and display a coming-soon message.

## Technology Stack

- **HTML5** - Page structure and application content
- **CSS3** - Layout, animations, themes, and responsive styling
- **Bootstrap 5.3.8** - Responsive grid, components, and modal dialogs
- **JavaScript (ES6)** - Game logic, sports betting, rewards, and persistence
- **Browser Local Storage** - Saves balance, wager total, daily bonuses, and bet history
- **Canvas API** - Powers the Plinko and animated game interfaces

## Project Structure

```text
.
├── index.html       # Main application page
├── css/
│   └── style.css    # Theme, layout, components, and animations
├── js/
│   ├── app.js       # Wallet, navigation, rewards, history, and shared logic
│   ├── games.js     # Casino game implementations
│   └── sports.js    # Match listings, filters, and sports bet slips
└── README.md
```

## Getting Started

No package installation or build step is required.

### Run with a local server

1. Clone or download this repository.
2. Open a terminal in the project directory.
3. Start a local server:

   ```powershell
   python -m http.server 5500
   ```

4. Visit `http://localhost:5500` in a browser.

### Run directly

Open `index.html` in a modern browser. A local server is recommended for the most consistent browser behavior.

## Data Storage

All player data is stored locally in the browser under the `6x_` key prefix. This includes:

- Demo balance
- Wagered amount
- Bet history
- Daily bonus claim date
- Lucky-spin claim date

Clearing browser local storage removes the saved demo progress. The wallet also provides a reset option.

## Responsible Gambling Notice

This project is an educational interface demonstration and does not offer real-money gambling. The games use simulated outcomes and virtual credits only. Real gambling can involve financial loss and addiction; set limits and take breaks if you choose to participate in real-world betting activities.

## Team Members

- One Khyle V. Siochi
- Justin Jeremy C. Tania
- Francis Aaron R. Ruzgal
- Alfred Su Pangit
- Mark Daniel Asilo
- Angellana Crisologo
