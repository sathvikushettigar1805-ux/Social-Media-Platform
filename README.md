SocialConnect

A full-stack social media platform where users can create profiles, share posts, interact with other users, and receive notifications.

📌 Project Overview

SocialConnect is a full-stack social media web application developed using HTML, CSS, JavaScript, Node.js, Express.js, and MongoDB.

The platform provides essential social networking features such as user registration and login, profile management, posts, likes, comments, following users, user search, and notifications.

This project was developed as part of a CodeAlpha internship project.

✨ Features
👤 User Authentication
User registration
User login
Session-based authentication
Logout functionality
Protected pages for authenticated users
🧑 Profile Management
View user profiles
Edit profile name
Edit bio
Upload profile picture
Display profile statistics
View followers and following
View user's posts
📝 Posts
Create posts
Display latest posts
Delete your own posts
View post author's profile picture
Posts sorted by newest first
❤️ Social Interaction
Like and unlike posts
Add comments
View comments
Follow users
Unfollow users
Search for users
🔔 Notifications
Follow notifications
Like notifications
Comment notifications
Unread notification count
Mark individual notifications as read
Mark all notifications as read
📱 Responsive Design
Responsive layout
Mobile-friendly interface
Clean and simple user interface
🛠️ Technologies Used
Frontend
HTML5
CSS3
JavaScript
Backend
Node.js
Express.js
Database
MongoDB
Mongoose
Other Tools
Git
GitHub
npm
📂 Project Structure
Social-Media-Platform/
│
├── middleware/
│
├── models/
│   ├── User.js
│   ├── Post.js
│   └── Notification.js
│
├── public/
│   ├── css/
│   │   └── style.css
│   │
│   ├── js/
│   │   ├── main.js
│   │   ├── profile.js
│   │   └── notifications.js
│   │
│   ├── images/
│   │
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── profile.html
│   └── notifications.html
│
├── routes/
│   ├── auth.js
│   ├── posts.js
│   ├── users.js
│   └── notifications.js
│
├── uploads/
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js

Note: .env and node_modules are excluded from GitHub using .gitignore.

⚙️ Installation
1. Clone the repository
git clone https://github.com/YOUR-USERNAME/Social-Media-Platform.git
2. Open the project
cd Social-Media-Platform
3. Install dependencies
npm install
4. Configure environment variables

Create a .env file in the project root:

PORT=3000
MONGODB_URI=your_mongodb_connection_string
SESSION_SECRET=your_session_secret

Replace the values with your own configuration.

Never upload your .env file to GitHub.

▶️ Running the Project

Start the server using:

node server.js

The application will run locally at:

http://localhost:3000

Open the URL in your browser to use SocialConnect.

🔐 Security

Sensitive configuration such as:

MongoDB connection strings
Session secrets
Environment variables

are stored in .env and excluded from the Git repository.

The project also uses password hashing for user authentication.

📸 Screenshots

Screenshots of the application can be added here to demonstrate:

Login/Register
Home feed
Profile page
Create post
Comments and likes
Notifications
Mobile responsive view

Example:

screenshots/
├── login.png
├── home.png
├── profile.png
└── notifications.png
🚀 Future Improvements

Possible future enhancements include:

Real-time notifications
Direct messaging
Image and video posts
Post editing
Advanced user search
Dark mode
Pagination/infinite scrolling
Improved authentication and authorization
Deployment to a cloud platform
🎯 Project Purpose

The main purpose of this project is to demonstrate practical full-stack web development skills, including:

Frontend development
Backend API development
Database integration
Authentication
CRUD operations
REST APIs
User interaction
Responsive web design
👨‍💻 Author

Sathvik U Shettigar

Computer Science Engineering Student

📄 License

This project is created for educational purpose.