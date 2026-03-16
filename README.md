# Food Waste Management System (FoodShare)

A full-stack MERN application that connects restaurants with NGOs to reduce food waste through organized food donation and collection.

## 🌟 Features

### For Restaurants
- Secure registration and login
- Post leftover food with details (name, description, quantity, expiry, location)
- View food post status (Available/Requested/Collected/Expired)
- Manage pickup requests from NGOs
- Real-time expiry countdown

### For NGOs
- Secure registration and login
- Browse nearby available food donations
- Location-based filtering
- Request food pickup with confirmation
- Track request status
- View expiry countdown with visual indicators

### For Admins
- Comprehensive dashboard with analytics
- User management (approve/block restaurants and NGOs)
- Food post management
- Monitor pickup requests and system activity
- System-wide notifications

## 🛠️ Tech Stack

- **Frontend**: React.js with TypeScript, Tailwind CSS, Framer Motion
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Styling**: Tailwind CSS with custom animations
- **State Management**: React Context API

## 📦 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/food-waste-management
JWT_SECRET=your_jwt_secret_key_here_make_it_strong
NODE_ENV=development
```

4. Start the backend server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the frontend development server:
```bash
npm start
```

## 🚀 Usage

1. **Setup Database**: Make sure MongoDB is running
2. **Start Backend**: Run `npm run dev` in the backend directory
3. **Start Frontend**: Run `npm start` in the frontend directory
4. **Access Application**: Open http://localhost:3000 in your browser

### Default Admin Account
To create an admin account, you'll need to manually insert an admin user in MongoDB:

```javascript
db.users.insertOne({
  name: "Admin User",
  email: "admin@foodshare.com",
  password: "$2a$12$hashedPasswordHere", // Use bcrypt to hash "admin123"
  role: "admin",
  isApproved: true,
  isBlocked: false,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

## 📱 User Roles & Permissions

### Restaurant Users
- Create, edit, and delete food posts
- Approve/reject pickup requests
- Mark food as collected
- View their donation history

### NGO Users
- Browse available food donations
- Filter by location and search
- Request food pickup
- Track request status

### Admin Users
- View system analytics and statistics
- Manage all users (approve/block)
- Manage all food posts
- Monitor all pickup requests
- System administration

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Smooth Animations**: Framer Motion for page transitions and interactions
- **Real-time Updates**: Live countdown timers for food expiry
- **Interactive Elements**: Hover effects, loading states, and feedback
- **Modern Design**: Clean, professional interface with Tailwind CSS

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- Protected API routes
- CORS configuration

## 📊 Database Schema

### Users Collection
- Personal information (name, email, phone, address)
- Role-based access (restaurant/ngo/admin)
- Approval and blocking status
- Location coordinates for NGOs

### FoodPosts Collection
- Food details (name, description, quantity)
- Expiry date and time
- Location information
- Status tracking
- Restaurant reference

### PickupRequests Collection
- Food post reference
- NGO and restaurant references
- Request status and timeline
- Pickup notes and scheduling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Icons by Lucide React
- UI components inspired by modern design principles
- Animation library: Framer Motion
- Styling framework: Tailwind CSS

## 📞 Support

For support, email support@foodshare.com or create an issue in the repository.

---

**Made with ❤️ to reduce food waste and help communities**