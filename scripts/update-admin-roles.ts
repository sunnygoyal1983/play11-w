import { PrismaClient } from '@prisma/client';

/**
 * This script updates existing admin users with the ADMIN role
 * It should be run after applying the add_user_role migration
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
      data: { role: 'ADMIN' },
    });

    console.log(`Updated ${result.count} users to ADMIN role.`);

    // Display the current admin users
    const adminUsers = await prisma.user.findMany({
      where: {
        role: 'ADMIN',
      },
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
