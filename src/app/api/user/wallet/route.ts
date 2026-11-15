import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized: Please sign in to view your wallet' },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    // Fetch user's wallet data
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        walletBalance: true,
        kycVerified: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch user's transaction history
    const transactions = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate total wallet components
    let totalDeposits = 0;
    let totalWithdrawals = 0;
    let totalContestJoins = 0;
    let totalContestWins = 0;
    let totalBonus = 0;

    // Track unique contest win references to prevent duplicate counting
    const processedContestWins = new Set();

    // Keep track of which transactions to filter out as duplicates
    const duplicateTransactionIds = new Set<string>();

    for (const transaction of transactions) {
      if (transaction.status !== 'completed') continue;

      // Use actual transaction amount (positive or negative)
      const amount = transaction.amount;

      switch (transaction.type) {
        case 'deposit':
          totalDeposits += amount;
          break;
        case 'withdrawal':
          totalWithdrawals += Math.abs(amount); // Make positive for calculations
          break;
        case 'contest_join':
          totalContestJoins += Math.abs(amount); // Contest join fees are stored as negative
          break;
        case 'contest_win': {
          const contestId = transaction.reference?.match(
            /Contest Win: .+ - Rank \d+/
          )?.[0];
          if (contestId) {
            if (!processedContestWins.has(contestId)) {
              processedContestWins.add(contestId);
              totalContestWins += amount;
            } else {
              duplicateTransactionIds.add(transaction.id);
            }
          } else {
            totalContestWins += amount;
          }
          break;
        }
        case 'bonus':
          totalBonus += amount;
          break;
      }
    }

    const uniqueTransactions = transactions.filter(
      (transaction) =>
        !(
          transaction.type === 'contest_win' &&
          duplicateTransactionIds.has(transaction.id)
        )
    );

    // Calculate the wallet components
    // Deposited amount is just the sum of deposits
    const depositedAmount = totalDeposits;

    // Winning amount is the sum of contest wins minus withdrawals
    // This is what's available to withdraw
    const winnings = Math.max(0, totalContestWins - totalWithdrawals);

    // Bonus amount is just the sum of bonuses
    const bonus = totalBonus;

    return NextResponse.json({
      totalBalance: user.walletBalance,
      depositedAmount,
      winnings,
      bonus,
      kycVerified: user.kycVerified,
      transactions: uniqueTransactions,
    });
  } catch (error) {
    console.error('Error fetching wallet data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch wallet data' },
      { status: 500 }
    );
  }
}
