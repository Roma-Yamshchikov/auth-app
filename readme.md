# Auth App

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Sequelize](https://img.shields.io/badge/Sequelize-52B0E7?style=for-the-badge&logo=sequelize&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

🔗 **Live demo:** https://auth-app-dzdy.onrender.com
> ⏳ The server runs on Render's free plan and sleeps after 15 min of inactivity, so the first request may take ~30–60 seconds.

## Introduction

Welcome to Auth App, a full-stack authentication app built with Node.js, Express, PostgreSQL and React. Users can sign up and activate their account by email, log in and log out, reset a forgotten password, and manage their profile: change their name, password and email. Passwords are hashed with bcrypt, and sessions use JWT access and refresh tokens.

## Preview

| Sign up | Log in |
|---|---|
| ![Sign up page](screenshots/register.webp) | ![Log in page](screenshots/login.webp) |
| **Check your email** | **Activation email** |
| ![Check your email page](screenshots/check-email.webp) | ![Activation email](screenshots/activation-email.webp) |

**Profile**

![Profile page](screenshots/profile.webp)

## Key Features

- **Sign up**: register with name, email and password. Password rules are shown and checked on the form.
- **Email activation**: the account becomes active only after the user clicks the link in the activation email, then they go straight to their profile.
- **Log in / Log out**: log in with email and password. Users who have not activated their email are asked to do it first.
- **Password reset**: request a reset link by email, set a new password with confirmation, and see a success page with a link to log in.
- **Profile**:
  - change your name
  - change your password: enter the old password, a new password and its confirmation
  - change your email: enter your password and confirm the new email; a notice is sent to the old email
- **Protected routes**: guest pages (sign up, log in, password reset) are only for logged-out users, and the profile is only for logged-in users.
- **404 page**: for every unknown route.

## Security

- **Password hashing**: passwords are hashed with bcrypt before they are saved, so the database never stores real passwords.
- **Access token**: a short-lived JWT (15 minutes) is sent with every request to protected routes.
- **Refresh token**: a JWT that lives 30 days. It is stored in an `httpOnly` cookie, so JavaScript on the page cannot read it, and it is also saved in the database. Each refresh creates a new token, and logging out deletes it.
- **Protected routes**: the server checks the access token in middleware before it lets a user change their profile.
- **Email confirmation**: an account works only after the email is confirmed, and changing the email sends a notice to the old address.
- **Secrets in `.env`**: keys and passwords are kept in environment variables. The repository only has `.env.example` with example values and no real secrets.

## Challenges

### Staying logged in with short-lived tokens
**Problem:** the access token lives only 15 minutes. Without anything else, the user would be logged out every 15 minutes and after every page reload.

**Solution:** I added a refresh token that lives 30 days and is stored in an `httpOnly` cookie. When the page loads, the client calls `/refresh` and gets a new pair of tokens, so the user stays logged in.

### Changing the email safely
**Problem:** if the email changed right away, a typo would lock the user out of their account, and someone who got into an open session could change it unnoticed.

**Solution:** to change the email, the user must enter their password. The new email is first saved as `newEmail`, and a confirmation link is sent to the new address. The email changes only after the user clicks that link, and the old address gets a notice about the change.

### Handling errors in one place
**Problem:** writing `try/catch` in every controller repeats the same code, and some errors were returned as a silent 500 with no explanation.

**Solution:** I wrapped controllers in a `catchError` helper and created a custom `ApiError` class. All errors go to one error middleware: expected errors (wrong password, user already exists) return a clear message and status, and unexpected ones are logged and return 500. Express recognizes an error handler only by its 4 arguments, so the unused `next` is kept as `_next`.

### Protecting pages on both sides
**Problem:** guests should not open the profile, and logged-in users do not need the login page.

**Solution:** on the server, middleware checks the access token before any profile change. On the client, guest-only pages redirect logged-in users to the profile, and the profile redirects guests to the login page.

### Sending emails after deployment
**Problem:** after I deployed the server to Render, emails stopped working. Render's free plan blocks outgoing SMTP ports (25, 465, 587) to fight spam, so Nodemailer could not reach Gmail.

**Solution:** I added a second way to send emails: a `POST` request to the Brevo API over HTTPS, which Render does not block. The choice depends on one environment variable: if `BREVO_API_KEY` is set (as on Render), emails go through Brevo; if not, they go through Gmail SMTP. This way the live demo works, and local development stays the same.

## Technologies Used

### Backend
- **Node.js + Express 5**: server and REST API
- **PostgreSQL + Sequelize**: database and ORM
- **bcrypt**: password hashing
- **jsonwebtoken**: access and refresh tokens
- **Nodemailer + Brevo API**: activation, password reset and email change letters. Locally emails go through Gmail SMTP (Nodemailer); if `BREVO_API_KEY` is set, they go through the Brevo API instead (used in the live demo, because Render's free plan blocks SMTP).
- **cookie-parser, cors, dotenv**: cookies, cross-origin requests and environment variables

### Frontend
- **React 19 + TypeScript**: UI and type safety
- **React Router 7**: routing and protected pages
- **Axios**: HTTP requests to the API
- **SCSS Modules**: component-scoped styles
- **Bulma**: CSS framework for base styles
- **Vite**: bundling and the local development server

### Tools
- **ESLint, Prettier**: code quality and formatting
- **Git & GitHub**: version control
- **Render + Neon**: hosting for the server and client, cloud PostgreSQL database

## How to run locally

You will need Node.js (LTS), npm and PostgreSQL.

1. Clone the repository and install dependencies (the root `postinstall` script installs both `server` and `client`):

   ```bash
   git clone https://github.com/Roma-Yamshchikov/auth-app.git
   cd auth-app
   npm install
   ```

2. Create the environment file and fill in your values:

   ```bash
   cp server/.env.example server/.env
   ```

   To send emails through Gmail, use an [App Password](https://support.google.com/accounts/answer/185833), not your regular password.

3. Create the database tables:

   ```bash
   cd server
   node setup.js
   ```

4. Start the server and the client in two terminals:

   ```bash
   # terminal 1 (you are already in the server folder)
   npm run dev
   ```

   ```bash
   # terminal 2 (from the project root)
   cd client
   npm run dev
   ```

5. Open http://localhost:5173