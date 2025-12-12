
# stock-dashboard
# Stock Dashboard

A real-time stock price tracking dashboard built with Next.js, React, and Socket.IO.

## Features

- Real-time stock price updates
- Interactive price charts with trend visualization
- Customizable watchlists
- User authentication (Gmail-only login)
- Responsive design

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Backend**: Node.js, Express, Socket.IO
- **Styling**: Tailwind CSS v4
- **Real-time Communication**: WebSocket

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd stock-dashboard
   ```

2. Install dependencies for both client and server:
   ```bash
   # Install client dependencies
   cd client
   npm install
   
   # Install server dependencies
   cd ../server
   npm install
   ```

### Running the Application

1. Start the server:
   ```bash
   cd server
   npm start
   ```
   The server will run on port 4000.

2. Start the client:
   ```bash
   cd client
   npm run dev
   ```
   The client will run on port 3000.

3. Open your browser and navigate to `http://localhost:3000`

### Usage

1. Login with any Gmail address (e.g., user@gmail.com)
2. Subscribe to stocks from the left panel
3. View real-time price updates in the dashboard
4. Track price trends with interactive charts

## Project Structure

```
stock-dashboard/
├── client/           # Next.js frontend
│   ├── app/          # Pages and layouts
│   ├── components/   # React components
│   └── lib/          # Utility functions
└── server/           # Node.js backend
    └── utils/        # Helper functions
```

## Key Components

- **LivePrices**: Displays real-time stock prices with interactive charts
- **SubscriptionPanel**: Manage stock subscriptions
- **Navbar**: User authentication and navigation
- **useSocket**: Custom hook for Socket.IO connection management

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Real-time data simulation using random price generation
- WebSocket communication for instant updates
- Modern UI with Tailwind CSS

