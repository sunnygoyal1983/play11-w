import { PrismaClient, UserRole } from '@prisma/client';

/**
 * This script updates admin users based on email addresses.
 * Run this to ensure all admin users have the ADMIN role in the database.
 */
async function main() {
  console.log('Starting admin role update script...');

  const prisma = new PrismaClient();

  try {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    if (!adminEmail) {
      throw new Error(
        'Set ADMIN_EMAIL to the existing account that should be promoted'
      );
    }

    const result = await prisma.user.updateMany({
      where: { email: adminEmail },
      data: { role: UserRole.ADMIN },
    });

    console.log(`Updated ${result.count} users to ADMIN role.`);

    // Display the current admin users
    const adminUsers = await prisma.user.findMany({
      where: { role: UserRole.ADMIN },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    console.log('Current admin users:');
    console.table(adminUsers);
  } catch (error) {
    console.error('Error updating admin roles:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);
