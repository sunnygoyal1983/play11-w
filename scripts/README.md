# Admin and Settings Management Scripts

This directory contains utility scripts for managing admin users and application settings.

## Admin User Scripts

### Update Admin Roles

Updates existing users with admin emails to have the ADMIN role:

```bash
# Run from project root
npx ts-node scripts/update-admin-users.ts
```

This script will:

1. Read `ADMIN_EMAIL` from the environment
2. Set that existing account's role to ADMIN
3. Display a list of all admin users in the system

### Create Default Admin User

Creates a default admin user if one doesn't exist:

```bash
# Run from project root
npx ts-node scripts/create-admin-user.ts
```

This script will:

1. Read `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the environment
2. Create that account when it does not exist
3. If the account exists without the admin role, set the role to ADMIN
4. Display a list of all admin users in the system

**Note:** Create the admin account with `ADMIN_EMAIL` and `ADMIN_PASSWORD` set in the environment. The script does not ship a default password.

## Troubleshooting Admin Access

If you're experiencing "Unauthorized: Admin access required" errors despite being logged in:

1. Run the update admin roles script:

   ```bash
   npx ts-node scripts/update-admin-users.ts
   ```

2. If that doesn't work, create/ensure an admin user exists:

   ```bash
   npx ts-node scripts/create-admin-user.ts
   ```

3. Log out and log back in with the admin credentials

## Understanding Admin Authorization

Admin status is determined by:

1. The user's role field in the database (set to ADMIN)
2. As a fallback, the user's email matching a predefined list of admin emails

This dual-checking system ensures that both new role-based admin users and legacy email-based admin users continue to work.
